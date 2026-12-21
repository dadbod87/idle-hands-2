import {worlds,routeTo,type Point} from './world.ts';
import {COMMONS_STOPS} from './town-expansion.ts';

const town=['scrap','timber','supplies','cafe','plot','residential-gate','bridge'];
const stops=worlds.square.stops.filter(s=>town.includes(s.id)||s.id==='workshop'||COMMONS_STOPS.some(c=>c.id===s.id));
export function destinations(seen:ReadonlySet<string>){
 return stops.filter(s=>{
  if(s.id==='workshop')return seen.has('workshop')||seen.has('bench');
  if(!town.includes(s.id))return seen.has(s.id);
  return seen.has(String(Math.floor(s.point.y/8)*16+Math.floor(s.point.x/8)));
 }).sort((a,b)=>a.name.localeCompare(b.name));
}
export function chartRoute(seen:ReadonlySet<string>,point:Point|undefined,id:string){
 const stop=destinations(seen).find(s=>s.id===id);
 if(!stop||!point)return;
 const path=routeTo('square',point,stop.point);
 if(!path.length)return;
 return {stop,path};
}
export function markedStop(seen:ReadonlySet<string>,point:Point,tolerance:number){
 let distance=tolerance,id='';
 for(const stop of destinations(seen)){
  const d=Math.hypot(stop.point.x-point.x,stop.point.y-point.y);
  if(d<distance){distance=d;id=stop.id;}
 }
 return id;
}
