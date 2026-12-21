import type {Stop,World} from './world.ts';
import {ECHO_CLEFT} from './unclaimed-parcel.ts';

export const MOONPOOL='moonpool' as const;
export const CAVE_START={x:13,y:15};
export const CAVE_EXIT={id:'moonpool-exit',name:'Echo Cleft',point:{x:13,y:16},text:'Back to the trail.',transition:'trail',arrival:ECHO_CLEFT.point} as const satisfies Stop;
export const WEST_MIRROR={id:'west-mirror',name:'West mirror',point:{x:6,y:9},text:'A shaft of moonlight catches in the glass.'};
export const EAST_MIRROR={id:'east-mirror',name:'East mirror',point:{x:20,y:9},text:'A hinge squeaks in the dark.'};
export const LOST_POST={id:'lost-post',name:'Dead letter office',point:{x:20,y:4},text:'Somewhere under the stone, a stamp is impatiently tapping.'};
export const MICA_SEAM={id:'mica-seam',name:'Moon mica',point:{x:13,y:3},text:'Something glints above the north bank.'};
export const POST_MAP={id:'post-map',name:'Sorting instructions',point:{x:10,y:14},text:'A waterlogged notice, dictated by a bat.'};
export const CAVE:World={
 width:27,height:19,
 blocked:[[0,0,27,2],[0,2,2,17],[25,2,2,17],[2,17,23,2],
  [2,2,4,2],[22,2,3,2],[2,14,4,3],[21,14,4,3],
  [9,5,9,7],[11,4,5,1],[11,12,5,1],[5,7,3,2],[19,7,3,2],[19,2,3,2],[9,13,2,1]],
 stops:[CAVE_EXIT,WEST_MIRROR,EAST_MIRROR,LOST_POST,POST_MAP,MICA_SEAM],
};
export const lightKey='ih2:solo:moonpool:v1:';
export const directions=['north','east','south','west'] as const;
export type Angle=typeof directions[number];
export type Mirrors={west:Angle;east:Angle};
export function lit(m:Mirrors){return m.west==='east'&&m.east==='north';}
export function rotate(m:Mirrors,side:keyof Mirrors):Mirrors{
 return {...m,[side]:directions[(directions.indexOf(m[side])+1)%4]};
}

type Store=Pick<Storage,'getItem'|'setItem'>;
export function readMirrors(store:Store):Mirrors{
 const read=(side:string,fallback:Angle)=>{
  try{return directions.find(angle=>angle===store.getItem(lightKey+side))??fallback;}catch{return fallback;}
 };
 return {west:read('west','south'),east:read('east','east')};
}
export function turnMirror(store:Store,side:keyof Mirrors){
 const key=lightKey+side;
 try{
  const old=store.getItem(key);
  if(old!==null&&!directions.some(d=>d===old))return false;
  const next=rotate(readMirrors(store),side);
  store.setItem(key,next[side]);
  return store.getItem(key)===next[side];
 }catch{return false;}
}
export function postMoth(store:Store){
 try{
  if(store.getItem(lightKey+'letter')!=='1')return 'waiting';
  return store.getItem(lightKey+'follow')==='1'?'following':'resting';
 }catch{return 'waiting';}
}
export function setPostMoth(store:Store,follow:boolean){
 try{
  const receipt=lightKey+'letter',flight=lightKey+'follow';
  if(![null,'0','1'].includes(store.getItem(flight)))return false;
  if(postMoth(store)==='waiting'){
   if(!lit(readMirrors(store))||store.getItem(receipt)!==null)return false;
   store.setItem(receipt,'1');
  }
  store.setItem(flight,follow?'1':'0');
  return postMoth(store)===(follow?'following':'resting');
 }catch{return false;}
}
