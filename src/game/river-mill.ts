import {COMMONS_STOPS} from './town-expansion.ts';

export const MILL_SHIFT=6*60*60*1000;
export const MILL_BUILD=24*60*60*1000;
export const MILL_STAGES=['Stone footings','Timber frame','Waterwheel','River mill'] as const;
export const MILL_ROUTES=[
 {cargo:'Stone sled',steps:['commons-pond','commons-green'],tasks:['Collect river stone','Borrow a mason’s sled']},
 {cargo:'Oak beams',steps:['commons-orchard','commons-market'],tasks:['Select fallen oak','Bind the beams']},
 {cargo:'Wheel fittings',steps:['commons-meadow','commons-west'],tasks:['Gather flax','Wrap the iron fittings']}
] as const;
// Keep route indices stable for residents carrying construction loads across opening.
const SUPPLY_ROUTES=[
 ...MILL_ROUTES,
 {cargo:'Rag paper',steps:['commons-market','commons-pond'],tasks:['Collect old sailcloth','Soak the linen pulp']},
 {cargo:'Lily baskets',steps:['commons-west','commons-orchard'],tasks:['Cut willow canes','Weave the nursery baskets']},
 {cargo:'Beacon oil',steps:['commons-green','commons-meadow'],tasks:['Fetch empty flasks','Press meadow seeds']}
] as const;
export const MILL_EXTENSIONS=[
 {at:12,name:'Letterpress',reward:'Adds one seal to each family album.'},
 {at:36,name:'Lily nursery',reward:'New tide lilies grow in 60 minutes.'},
 {at:72,name:'Ferry beacon',reward:'New grave blooms grow in 30 minutes. Adds another seal per album.'}
] as const;
export function millSupply(s:MillState){
 // Count past work too. The original ledger kept all shifts even after construction.
 const loads=Math.max(0,Object.values(s.workers).reduce((n,w)=>n+w.count,0)-18);
 return {loads,level:MILL_EXTENSIONS.filter(e=>loads>=e.at).length};
}
export const MILL_DOCK='commons-riverwalk';
export const millStop=(id:string)=>COMMONS_STOPS.find(s=>s.id===id)!;
export type MillPlace={room:string;position:{x:number;y:number}};
export type MillWorker={count:number;nextAt:number;leg:number;route:number};
export type MillState={version:number;deliveries:number;deadline:number;workers:Record<string,MillWorker>};
export const newMill=():MillState=>({version:0,deliveries:0,deadline:0,workers:{}});
export function millPhase(s:MillState,now:number){
 const curing=s.deadline>now;
 const stage=Math.floor(s.deliveries/6)-(curing?1:0);
 return {...millSupply(s),stage,curing,open:stage===3,total:s.deliveries,deadline:s.deadline,version:s.version};
}
export function millOrder(s:MillState,id:string,now:number){
 const phase=millPhase(s,now);
 const w=s.workers[id]??{count:0,nextAt:0,leg:0,route:0};
 const seat=Number(id.split("-").at(-1))||1;
 const index=(seat-1+phase.stage+w.count)%MILL_ROUTES.length;
 const route=w.leg?w.route:index+(phase.open?MILL_ROUTES.length:0);
 const batch=SUPPLY_ROUTES[route];
 const destination=w.leg===2?MILL_DOCK:batch.steps[w.leg];
 const task=w.leg===2?'Deliver '+batch.cargo.toLowerCase():batch.tasks[w.leg];
 return {...phase,...w,ticket:w.count*3+w.leg,route,cargo:batch.cargo,destination,task,available:!phase.curing&&now>=w.nextAt};
}
export type MillOrder=ReturnType<typeof millOrder>;
export function nearMillTask(order:MillOrder,p:MillPlace){
 const {point}=millStop(order.destination);
 return p.room==='square'&&Math.hypot(p.position.x-point.x,p.position.y-point.y)<=2;
}
export function workMill(s:MillState,id:string,p:MillPlace,now:number,expected:number):MillState|null{
 const o=millOrder(s,id,now);
 if(o.ticket!==expected||!o.available||!nearMillTask(o,p))return null;
 const done=o.leg===2;
 const deliveries=s.deliveries+(done&&!o.open?1:0);
 const deadline=deliveries>s.deliveries&&deliveries%6===0?now+MILL_BUILD:s.deadline;
 const worker={count:o.count+Number(done),nextAt:done?now+MILL_SHIFT:o.nextAt,leg:done?0:o.leg+1,route:o.route};
 return {version:s.version+1,deliveries,deadline,workers:{...s.workers,[id]:worker}};
}

export const MILL_PINS=[
 {at:0,title:'New volunteer',name:''},
 {at:1,title:'Crew hand',name:'Copper rivet'},
 {at:3,title:'River porter',name:'Silver pennant'},
 {at:6,title:'Millwright',name:'Gilded wheel'}
] as const;
export function millRank(count:number){
 return count>=MILL_PINS[3].at?3:count>=MILL_PINS[2].at?2:count>=MILL_PINS[1].at?1:0;
}
export function millSignal(s:MillState,now:number){
 const pins:Record<string,number>={};
 for(const [id,w] of Object.entries(s.workers))if(w.count)pins[id]=millRank(w.count);
 return {...millPhase(s,now),pins};
}
