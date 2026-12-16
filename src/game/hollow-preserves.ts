import {candleState} from './hive-candle.ts';
import type {Stop} from './world.ts';

export const patches=[
 {id:'west-bramble',name:'West brambles',point:{x:2.8,y:10.7},doorArea:[2.35,9.5,1.9,1.95],text:'A blackberry hedge on the west walk. The thorns are on commission.'},
 {id:'east-plum',name:'East plum tree',point:{x:22.35,y:10.6},doorArea:[21.9,9,1.9,2.4],text:'Gold plums along the east walk. Pick one before the Bailiff declares it evidence.'},
] as const satisfies readonly Stop[];
export type Patch=typeof patches[number];
export type Fruit='berry'|'plum';
export type Batch=Fruit|'both';
export const fruitAt=(patch:Patch):Fruit=>patch.id==='west-bramble'?'berry':'plum';
export const preservesKey='ih2:solo:preserves:v1:';
export const batches={
 berry:{name:'Blackberry jam',color:'#9e3960',steps:['crush','stir','seal']},
 plum:{name:'Golden plum butter',color:'#e68526',steps:['slice','fold','seal']},
 both:{name:'Contempt of tart',color:'#ac4731',steps:['slice','crush','fold','stir','seal']},
} as const;
export type Step=typeof batches[Batch]['steps'][number];
export const ranks=['New cook','Jam apprentice','Preserver','Keeper of the Lid'] as const;
type Store=Pick<Storage,'getItem'|'setItem'>;
const orders=['berry','plum','both'] as const;
const picked=(id:Fruit)=>preservesKey+'picked:'+id;
const cooked=(id:Batch)=>preservesKey+'made:'+id;

function has(s:Store,k:string){
 try{return s.getItem(k)==='1';}catch{return false;}
}
// The crop is a permanent discovery, not a currency. Each recipe has one
// independent mark. A stale tab cannot replace a later, better jar.
function mark(s:Store,k:string){
 try{
  if(s.getItem(k)!==null)return false;
  s.setItem(k,'1');
  return has(s,k);
 }catch{return false;}
}
export function pantry(s:Store){
 const berry=has(s,picked('berry')),plum=has(s,picked('plum'));
 const jam=berry&&has(s,cooked('berry')),butter=plum&&has(s,cooked('plum'));
 const blend=jam&&butter&&has(s,cooked('both'));
 const rank=Number(jam)+Number(butter)+Number(blend);
 const ready=orders.filter(id=>id==='berry'?berry&&!jam:id==='plum'?plum&&!butter:jam&&butter&&!blend);
 return {candle:candleState(s),berry,plum,jam,butter,blend,ready,rank,title:ranks[rank]!,healing:blend?4:rank?3:2};
}
export function gatherFruit(s:Store,id:Fruit){
 return (id==='berry'||id==='plum')&&mark(s,picked(id));
}
export function makePreserve(s:Store,id:Batch,steps:readonly Step[]){
 if(!pantry(s).ready.includes(id))return false;
 const recipe=batches[id].steps;
 if(steps.length!==recipe.length||!recipe.every((step,i)=>step===steps[i]))return false;
 return mark(s,cooked(id));
}
