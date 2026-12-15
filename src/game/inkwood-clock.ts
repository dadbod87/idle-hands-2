import {animals,readSketches,type Animal} from './inkwood-wildlife.ts';
import {skillLevel} from './workshop.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const clockKey='ih2:solo:inkwood-clock:v1';
export type Clock={carving:Animal;inlaid:boolean};
export const wheels=[2,3,4,6] as const;

// The first wheel drives the second. Two different reductions yield one hour
// hand revolution per twelve turns of the minute hand.
export function meshed(first:number,second:number){
 return wheels.some(n=>n===first)&&wheels.some(n=>n===second)&&first*second===12;
}
function decode(value:string|null):Clock|null{
 if(!value)return null;
 const [id,edge,...extra]=value.split('/');
 const carving=animals.find(a=>a===id);
 return carving&&!extra.length&&(edge==='pine'||edge==='inlay')?{carving,inlaid:edge==='inlay'}:null;
}
export function readClock(store:Store){
 try{
  const clock=decode(store.getItem(clockKey));
  return clock&&readSketches(store)?.pages.includes(clock.carving)?clock:null;
 }catch{return null;}
}
export function fitClock(store:Store,prior:string|null,model:Clock|null,making:number,first:number,second:number){
 try{
  const pages=readSketches(store)?.pages;
  if(!pages?.length||store.getItem(clockKey)!==prior)return false;
  if(prior!==null&&prior!=='stored'&&!decode(prior))return false;
  if(!model&&!readClock(store))return false;
  if(model){
   if(!pages.includes(model.carving)||!meshed(first,second))return false;
   if(model.inlaid&&!(skillLevel(making)>=2||pages.length===animals.length))return false;
  }
  const raw=model?model.carving+'/'+(model.inlaid?'inlay':'pine'):'stored';
  store.setItem(clockKey,raw);
  return store.getItem(clockKey)===raw;
 }catch{return false;}
}
