import {COMMONS_STOPS} from './town-expansion.ts';

export type WickGarden={revision:number;readyAt:number|null;flowers:number;lantern:boolean;memories:number};
export const emptyWickGarden=():WickGarden=>({revision:0,readyAt:null,flowers:0,lantern:false,memories:0});
export const WICK_GROWTH=45*60_000;
export type WickAction='sow'|'cut'|'make'|'kindle';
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
export function tendWick(g:WickGarden,now:number,p:WickPlace,action:WickAction,revision:number):WickGarden|null{
 if(revision!==g.revision||action!==wickTarget(g,now).action||!closeToWick(g,now,p))return null;
 const updated={...g,revision:revision+1};
 switch(action){
  case 'sow':return {...updated,readyAt:now+WICK_GROWTH};
  case 'cut':return {...updated,readyAt:null,flowers:1};
  case 'make':return {...updated,flowers:0,lantern:true};
  case 'kindle':return {...updated,flowers:0,memories:g.memories+1};
 }
}
