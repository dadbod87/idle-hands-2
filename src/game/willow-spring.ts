import {pantry} from './hollow-preserves.ts';
import {readParcel} from './unclaimed-parcel.ts';
import {readPumpworks} from './pumpworks.ts';
import {candleState} from './hive-candle.ts';
import {threadQuality} from './loom.ts';
import type {Stop} from './world.ts';

export const SPRING:Stop={
 id:'willow-spring',name:'Willow spring',point:{x:39.5,y:69.5},standAt:{x:39.5,y:70.15},doorArea:[38,66.8,3,2.85],
 text:'A row of cups and a sign reading “Please bring your own water.”',
};
type Store=Pick<Storage,'getItem'|'setItem'>;
export const springKey='ih2:solo:willow-spring:v1';
export const styles=['sail','lantern'] as const;
export type Style=typeof styles[number];
export function springState(s:Store){
 try{
  const wheel=s.getItem(springKey),roof=s.getItem(springKey+':roof');
  if(wheel===null&&roof===null)return 'dry';
  if(wheel!=='flow')return null;
  if(roof===null)return 'flow';
  return styles.find(style=>style===roof)??null;
 }catch{return null;}
}
export type SpringState=ReturnType<typeof springState>;
export const working=(stage:SpringState)=>stage==='sail'||stage==='lantern';
export function craftOptions(s:Store){
 const wax=candleState(s);
 return {sail:threadQuality(s,'shuttle')>0,lantern:wax==='lit'||wax==='cool'};
}
// The pump stays in service during optional rematches. A repaired site
// belongs to this character even while its scenery is unloaded.
export function lead(s:Store){
 const job=readPumpworks(s),marks=readParcel(s),stage=springState(s);
 if(!job.ok||stage===null||!marks)return 'unknown';
 if(job.state.recovering||job.state.satchel==='at-pump')return 'recover';
 if(working(stage))return 'return';
 if(stage==='flow')return 'roof';
 if(!marks.has('receipt'))return marks.has('pass')?'post':'pip';
 if(job.state.reported)return 'wheel';
 if(job.state.cleared)return 'seal';
 return job.state.rod==='unissued'?'kit':'hopper';
}

export const spokes=['top','bottom','left','right'] as const;
export type Peg=typeof spokes[number];
// Opposite pairs balance the wheel. Either axis or end can go first.
export function balanced(pegs:readonly Peg[]){
 return pegs.length===4&&new Set(pegs).size===4&&pegs.every((p,i)=>{
  const at=spokes.indexOf(p);
  return at>=0&&spokes[at^1]===pegs[i^1];
 });
}
// Called at the spring under one exclusive browser lock. Materials here
// are learned techniques. No inventory deductions or timed claims.
export function restoreSpring(s:Store,action:'flow'|Style,pegs:readonly Peg[]=[]){
 if(action==='flow'){
  if(lead(s)!=='wheel'||!balanced(pegs))return false;
 }else if(lead(s)!=='roof'||!styles.includes(action)||!craftOptions(s)[action])return false;
 try{
  s.setItem(action==='flow'?springKey:springKey+':roof',action);
  return springState(s)===action;
 }catch{return false;}
}

// Miri teaches a technique, not a second ration. It applies at the start
// of the next bout and never changes an attack already under way.
export const glazeKey=springKey+':glaze';
export type Pour='jam'|'water';
export function knowsGlaze(s:Store){
 try{return working(springState(s))&&s.getItem(glazeKey)==='1';}
 catch{return false;}
}
export function learnGlaze(s:Store,pours:readonly Pour[]){
 if(lead(s)!=='return'||!pantry(s).rank||pours.length!==3||
    pours.filter(p=>p==='jam').length!==2||!pours.includes('water'))return false;
 try{
  if(s.getItem(glazeKey)!==null)return false;
  s.setItem(glazeKey,'1');
  return knowsGlaze(s);
 }catch{return false;}
}
