import type {SoloBout} from './session.ts';
import {briarWindupMs} from '../../src/game/briar-hollow.ts';
import type {Point} from '../../src/game/world.ts';

type Footfall=Point&{ms:number};
type Finish={ms:number;path:Footfall[];nuts:number};
const limit=120000;
const duration=(ms:number)=>(ms/1000).toFixed(2)+' s';

// Record only the six solo cases. The clock lives in the bout, so a
// detached drill, menu, or two-player interlude contributes no samples.
export class PaceTrail{
 private wins=new Map<number,Finish>();
 private run?:{file:NonNullable<SoloBout['file']>;start:number;slow:boolean;path:Footfall[];invalid:boolean;done:boolean};
 private key(i:number,slow:boolean){return i*2+Number(slow);}
 best(i:number,slow:boolean){
  const win=this.wins.get(this.key(i,slow));
  return (slow?'70%':'Full speed')+' · '+(win?duration(win.ms)+' · '+win.nuts+'/4 acorns':'No time yet');
 }
 changedSpeed(bout:SoloBout){
  if(this.run&&this.run.file===bout.file)this.run.invalid=true;
 }
 observe(bout:SoloBout){
  const file=bout.file;
  if(!file){this.run=undefined;return;}
  const {foe,at,player}=bout.state;
  if(this.run?.file!==file){
   if(!foe.warning||foe.phase!=='warning')return;
   const start=foe.until-briarWindupMs(foe.warning.kind==='sweep');
   this.run={file,start,slow:bout.slow,path:[],invalid:false,done:false};
  }
  const run=this.run;
  if(run.done)return;
  const ms=at-run.start;
  if(bout.slow!==run.slow||ms>limit||ms<0)run.invalid=true;
  const last=run.path.at(-1);
  if(!run.invalid&&(!last||ms-last.ms>=40))run.path.push({ms,x:player.x,y:player.y});
  if(!bout.done)return;
  run.done=true;
  if(!bout.courtResult?.win)return;
  if(run.invalid)return 'No time recorded. Keep one speed and finish within two game minutes.';
  const key=this.key(file.index,run.slow);
  const old=this.wins.get(key);
  if(!old||ms<old.ms){
   this.wins.set(key,{ms,path:run.path,nuts:bout.acorns});
   return (old?'New best · ':'First win · ')+duration(ms);
  }
  return duration(ms)+' · Best '+duration(old.ms);
 }
 trace(bout:SoloBout){
  const r=this.run;
  if(!r||r.invalid||r.done||bout.file!==r.file||bout.slow!==r.slow)return;
  const win=this.wins.get(this.key(r.file.index,r.slow));
  const time=bout.state.at-r.start;
  if(!win||time>win.ms)return;
  // Binary search the last observed position. No interpolation across cover.
  let lo=0,hi=win.path.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(win.path[mid]!.ms<=time)lo=mid+1;
   else hi=mid;
  }
  return win.path.slice(Math.max(0,lo-5),lo);
 }
}
