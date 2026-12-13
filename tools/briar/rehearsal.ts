import {inHollow} from '../../src/game/briar-hollow.ts';
import {SoloBout} from './session.ts';
import type {Incident} from './review.ts';

// Always play on a detached copy. The original clock, route history, awards,
// witness replies and the exact random deal stay with the paused bout.
export class Rehearsal{
 readonly attempt=new SoloBout();
 readonly kind:string;
 private samples:Incident['frames']=[];
 sample(){
  const {at,player}=this.attempt.state;
  const last=this.samples.at(-1);
  if(!last||at-last.at>=25||this.outcome&&at>last.at)this.samples.push({at,feet:{...player}});
 }
 get comparison(){
  return this.outcome==='caught'||this.outcome==='clear'?this.samples:undefined;
 }
 constructor(incident:Incident,slow:boolean){
  const copy=structuredClone(incident.lock);
  this.kind=incident.warning.kind==='lunge'?'Rush':'Sweep';
  this.attempt.state={...copy,health:6,snack:false,pairStep:1,attackAt:copy.foe.until+1000,
   message:'One dodge · Try a different route. Your bout is paused.'};
  this.attempt.setSlow(slow);
  this.sample();
 }
 get outcome(){
  const {health,foe,player}=this.attempt.state;
  if(!inHollow(player)||foe.phase==='returning')return 'retreat';
  if(foe.phase==='warning')return;
  return health===6?'clear':'caught';
 }
 get note(){
  switch(this.outcome){
   case 'clear':return this.kind+' dodged! The court has agreed to overlook your previous feet.';
   case 'caught':return this.kind+' caught you. '+(this.kind==='Rush'?'Cross the lane sooner.':'Circle beyond the fan.');
   case 'retreat':return 'Outside the posts. Try a dodge inside the clearing.';
   default:return 'Drill paused. Your original bout is unchanged.';
  }
 }
}
