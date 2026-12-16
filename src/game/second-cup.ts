import {ramMark} from './hydraulic-ram.ts';
import {lightKey,readMirrors,lit} from './moonpool.ts';
import {springKey,springState,working} from './willow-spring.ts';

export const cupKey=springKey+':second-cup';
export const tuneKey=cupKey+':chime';
type Store=Pick<Storage,'getItem'|'setItem'>;
export type Call='bells'|'stamp';
export const noteNames=['Low','Middle','High'] as const;
export const validTune=(v:string)=>/^[012]{4}$/.test(v);
export function cupState(s:Store){
 try{
  if(!working(springState(s)))return null;
  const call=s.getItem(cupKey);
  if(call!==null&&call!=='bells'&&call!=='stamp')return null;
  const raw=s.getItem(tuneKey);
  if(raw!==null&&!call)return null;
  const tune=raw===null||raw==='quiet'?'':validTune(raw)?raw:null;
  const m=readMirrors(s);
  const light=lit(m)?'lost-post':m.west==='east'?'east-mirror':'west-mirror';
  return {call,tune,light,bells:ramMark(s)==='free',stamp:s.getItem(lightKey+'letter')==='1'} as const;
 }catch{return null;}
}
// Both paths stay open. Let a returning player choose which story Ivo tells.
// A later change to Stamp's resting place never rewrites that memory.
export function callIvo(s:Store,via:Call){
 const state=cupState(s);
 if(!state||state.call||(via!=='stamp'&&via!=='bells')||!state[via])return false;
 try{s.setItem(cupKey,via);return cupState(s)?.call===via;}catch{return false;}
}
// Use the same exclusive lock as the repair. A stale editor cannot replace
// a tune another window has changed while this one was composing.
export function hangChime(s:Store,previous:string,next:string){
 const state=cupState(s);
 if(!state?.call||state.tune!==previous||next===previous||next!==''&&!validTune(next))return false;
 try{s.setItem(tuneKey,next||'quiet');return cupState(s)?.tune===next;}catch{return false;}
}
