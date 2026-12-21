import {foundDace} from './lantern-dace.ts';
import {hasRootglass} from './toll-mole.ts';
import {lightKey,readMirrors,type Mirrors} from './moonpool.ts';
import {pearlEarned} from './counterclerk.ts';
import {skillLevel} from './workshop.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const micaKey=lightKey+'mica';
export const lampKey=lightKey+'lamp';
export type MicaSkills={gathering:number;making:number};
export const cuts={
 lagoon:{name:'Lagoon',color:'#40cfbf',edge:'#155368',light:'#cffff2'},
 amber:{name:'Honey',color:'#ffad47',edge:'#963e22',light:'#fff0a4'},
 pearl:{name:'Clerk’s pearl',color:'#ff86a5',edge:'#813654',light:'#fff4da'},
 rootglass:{name:'Rootglass',color:'#9be75e',edge:'#22584a',light:'#f4ffad'},
 sunscale:{name:'Sunscale',color:'#fe8751',edge:'#7d3041',light:'#fff49f'},
 opal:{name:'Violet opal',color:'#b495f6',edge:'#4a317e',light:'#fce2ff'},
};
export type Cut=keyof typeof cuts;
export type Lamp={cut:Cut;filigree:boolean};
export function crossing(m:Mirrors){return m.west==='east'&&m.east==='west';}
export function hasMica(store:Store){
 try{return store.getItem(micaKey)==='1';}catch{return false;}
}
// One loose flake. The rest of the vein stays on the wall. Once fitted,
// the lamp reuses the original flake when changing its cut or setting.
export function liftMica(store:Store){
 try{
  if(store.getItem(micaKey)!==null||!crossing(readMirrors(store)))return false;
  store.setItem(micaKey,'1');
  return hasMica(store);
 }catch{return false;}
}
function decode(raw:string|null):Lamp|null{
 if(!raw)return null;
 const [cut,detail,...rest]=raw.split('/');
 if(!Object.hasOwn(cuts,cut)||rest.length||!['plain','vine'].includes(detail))return null;
 return {cut:cut as Cut,filigree:detail==='vine'};
}
export function readLamp(store:Store){
 try{
  const lamp=hasMica(store)?decode(store.getItem(lampKey)):null;
  if(lamp?.cut==='sunscale'&&!foundDace(store))return null;
  if(lamp?.cut==='rootglass'&&!hasRootglass(store))return null;
  return lamp?.cut==='pearl'&&!pearlEarned(store)?null:lamp;
 }catch{return null;}
}
export function permitsLamp(lamp:Lamp,skills:MicaSkills,pearl=false,rootglass=false,dace=false){
 return Object.hasOwn(cuts,lamp.cut)&&(lamp.cut!=='sunscale'||dace)&&(lamp.cut!=='rootglass'||rootglass)&&(lamp.cut!=='pearl'||pearl)&&(lamp.cut!=='opal'||skillLevel(skills.gathering)>=2)
  &&(!lamp.filigree||skillLevel(skills.making)>=2);
}
export function fitLamp(store:Store,skills:MicaSkills,lamp:Lamp|null,prior:string|null){
 try{
  if(!hasMica(store)||store.getItem(lampKey)!==prior||prior!==null&&prior!=='stored'&&!decode(prior))return false;
  if(decode(prior)?.cut==='sunscale'&&!foundDace(store))return false;
  if(decode(prior)?.cut==='rootglass'&&!hasRootglass(store))return false;
  if(decode(prior)?.cut==='pearl'&&!pearlEarned(store))return false;
  if(lamp&&!permitsLamp(lamp,skills,pearlEarned(store),hasRootglass(store),foundDace(store)))return false;
  const value=lamp?lamp.cut+'/'+(lamp.filigree?'vine':'plain'):'stored';
  store.setItem(lampKey,value);
  return store.getItem(lampKey)===value;
 }catch{return false;}
}
