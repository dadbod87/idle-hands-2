import {candleState} from './hive-candle.ts';
import {threadQuality,type ThreadStore} from './loom.ts';
import {BOW_DRAW_SECONDS,BOW_STILL_RADIUS} from './field-weapons.ts';

// Two faces of one cuff. The candle is proof of working wax. The offcut
// comes from Nell's first weave and improves when the player reweaves it.
export const cuffKey='ih2:solo:loom:v1:waxed-cuff';
export type Face='swift'|'stride';
export type Cuff={face:Face;quality:1|2;state:'worn'|'stored'};
export function cuffGrade(store:ThreadStore){
 const wax=candleState(store);
 return wax==='lit'||wax==='cool'?threadQuality(store,'shuttle'):0;
}
export function readCuff(store:ThreadStore):Cuff|null{
 try{
  const raw=store.getItem(cuffKey);
  if(!raw)return null;
  const quality=cuffGrade(store);
  if(!quality)return null;
  const [face,state]=raw.split('/');
  if((face==='swift'||face==='stride')&&(state==='worn'||state==='stored')&&raw===face+'/'+state)return {face,state,quality};
 }catch{/* A missing mark or inaccessible storage gives no bonus. */}
 return null;
}
export function drawFit(cuff?:Cuff|null){
 const active=cuff?.state==='worn'?cuff:null;
 return {
  seconds:active?.face==='swift'?(active.quality===2?.25:.30):BOW_DRAW_SECONDS,
  radius:active?.face==='stride'?(active.quality===2?2.2:1.25):BOW_STILL_RADIUS,
 };
}
export const cuffPattern=['amber','teal','teal','amber'] as const;
export type Thread=typeof cuffPattern[number];
const value=(s:Cuff)=>s.face+'/'+s.state;
function replace(store:ThreadStore,expected:Cuff|null,next:Cuff){
 try{
  if(!next.quality||cuffGrade(store)!==next.quality||
     store.getItem(cuffKey)!==(expected?value(expected):null))return false;
  store.setItem(cuffKey,value(next));
  const saved=readCuff(store);
  return !!saved&&value(saved)===value(next);
 }catch{return false;}
}
export function sewCuff(store:ThreadStore,grade:1|2,stitches:readonly Thread[],face:Face){
 if(!['swift','stride'].includes(face)||stitches.length!==cuffPattern.length||!cuffPattern.every((t,i)=>t===stitches[i]))return false;
 return replace(store,null,{face,quality:grade,state:'worn'});
}
export function changeCuff(store:ThreadStore,expected:Cuff,change:'turn'|'wear'){
 const next={...expected};
 if(change==='turn')next.face=next.face==='swift'?'stride':'swift';
 else next.state=next.state==='worn'?'stored':'worn';
 return replace(store,expected,next);
}
