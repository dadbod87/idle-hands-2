import {nightPost,POST_ACTIONS,type PostBook,type PostAction} from './night-post.ts';
import {advanceCrossing,launchDive,shadeLantern,DIRECTIONS,type Crossing,type Direction} from './drowned-path.ts';
import {COMMONS_STOPS} from './town-expansion.ts';

export type WickGarden={revision:number;post?:PostBook;warmSoil?:boolean;plantedAt?:number;readyAt:number|null;flowers:number;lantern:boolean;memories:number;crossing?:Crossing;tideSeed?:boolean;tideGrowing?:boolean;tideHarvests?:number;dives?:number;songs?:number;songBest?:Record<string,number>;diving?:boolean;glass?:number;best?:Record<number,number>};
export const emptyWickGarden=():WickGarden=>({revision:0,readyAt:null,flowers:0,lantern:false,memories:0});
export const WICK_GROWTH=45*60_000;
export type WickAction=PostAction|Direction|'dive'|'song'|'glass0'|'glass1'|'glass2'|'glass3'|'plant-lily'|'sow'|'cut'|'make'|'kindle';
export type WickPlace={room:string;position:{x:number;y:number}};
export const WICK_ROUTES=[
 {id:'commons-pond',text:'The drowned path',memory:'A mason walks across the dry pond bed. His footprints form the first span of an invisible bridge.'},
 {id:'commons-orchard',text:'The orchard bell',memory:'The oldest pear tree rings like brass. A child has hidden a ferry token beneath its roots.'},
 {id:'commons-riverwalk',text:'The lost passenger',memory:'A woman in a blue coat thanks you for keeping the crossing lit. Her name fades from the passenger book.'}
] as const;
export function wickTarget(g:WickGarden,now:number){
 if(g.flowers>0){
  if(!g.lantern)return {action:'make',id:'bench',name:'Work bench',point:{x:5,y:5},room:'workshop',label:'Bind a lantern · 1 bloom'} as const;
  const route=WICK_ROUTES[g.memories%WICK_ROUTES.length];
  const stop=COMMONS_STOPS.find(s=>s.id===route.id)!;
  return {action:'kindle',...route,name:stop.name,point:stop.point,room:'square',label:'Light the crossing · 1 bloom'} as const;
 }
 const willow=COMMONS_STOPS.find(s=>s.id==='commons-west')!;
 return {id:willow.id,point:willow.point,name:willow.name,room:'square',
  action:g.readyAt===null?'sow':now>=g.readyAt?'cut':'wait',
  label:g.readyAt===null?'Plant a grave bloom':now>=g.readyAt?'Gather the bloom':'Growing'} as const;
}
export function closeToWick(g:WickGarden,now:number,p:WickPlace){
 const target=wickTarget(g,now);
 return p.room===target.room&&Math.hypot(target.point.x-p.position.x,target.point.y-p.position.y)<=2;
}
export function plantingMinutes(open:boolean,level:number,warm:boolean,lily=false){
 const improved=open&&level>=(lily?2:3);
 const base=improved?30:open?35:45;
 return (base-(warm?5:0))*(lily?2:1);
}
export function tendWick(g:WickGarden,now:number,p:WickPlace,action:WickAction,revision:number,millOpen=false,level=0):WickGarden|null{
 const growth=plantingMinutes(millOpen,level,!!g.warmSoil,action==='plant-lily')*60_000;
 if(revision!==g.revision)return null;
 if(POST_ACTIONS.some(a=>a===action))return nightPost(g,p,action as PostAction,millOpen?level:0);
 if(action==='dive'||action==='song')return launchDive(g,p,action==='song');
 if(/^glass[0-3]$/.test(action))return shadeLantern(g,Number(action.at(-1)));
 if(Object.hasOwn(DIRECTIONS,action))return advanceCrossing(g,p,action as Direction);
 if(action==='plant-lily'){
  if(!g.tideSeed||wickTarget(g,now).action!=='sow'||!closeToWick(g,now,p))return null;
  return {...g,revision:revision+1,warmSoil:false,plantedAt:now,readyAt:now+growth,tideGrowing:true};
 }
 if(action!==wickTarget(g,now).action||!closeToWick(g,now,p))return null;
 const updated={...g,revision:revision+1};
 switch(action){
  case 'sow':return {...updated,warmSoil:false,plantedAt:now,readyAt:now+growth};
  case 'cut':delete updated.plantedAt;
   if(g.tideGrowing)return {...updated,readyAt:null,flowers:2,tideGrowing:false,tideHarvests:(g.tideHarvests??0)+1};
   return {...updated,readyAt:null,flowers:1};
  case 'make':return {...updated,flowers:0,lantern:true};
  case 'kindle':return {...updated,flowers:g.flowers-1,memories:g.memories+1};
 }
}

export function wickPhase(g:WickGarden,now:number){
 if(g.readyAt===null)return 'empty';
 if(now>=g.readyAt)return 'bloom';
 const start=g.plantedAt??g.readyAt-WICK_GROWTH*(g.tideGrowing?2:1);
 const fraction=(now-start)/(g.readyAt-start);
 return fraction<.25?'sprout':fraction<.75?'leaf':'bud';
}
