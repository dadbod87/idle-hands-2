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

// Let a new player see a real lock before taking damage. Walk a throwaway
// traveler into the first warning so tuning changes carry into the lesson.
export function warmup(kind:'rush'|'sweep',slow:boolean){
 const walker=new SoloBout();
 walker.start(kind==='rush'?'bear':'moss');
 walker.walk({x:12.5,y:10});
 for(let i=0;i<800&&!walker.lastHit;i++)walker.tick(13,{x:0,y:0});
 if(!walker.lastHit)return;
 const drill=new Rehearsal(walker.lastHit,slow);
 drill.attempt.state.message=kind==='rush'?'Step sideways out of the stripe.':'Back out of the fan or circle behind.';
 return drill;
}

// A shuffled pair of each tell. Only completed drills advance the paper.
// Pausing keeps the current question and never rerolls a hard one.
export class FootworkQuiz{
 private paper:('rush'|'sweep')[]=[];
 private index=0;
 private passed=0;
 private slow=false;
 private best=[0,0];
 get active(){return this.index<this.paper.length;}
 get label(){return this.active?'Next question · '+(this.index+1)+'/4':'Pop quiz · Four dodges';}
 get pace(){return this.slow;}
 ask(slow:boolean,random=Math.random){
  if(!this.active){
   this.index=this.passed=0;
   this.slow=slow;
   this.paper=['rush','sweep','rush','sweep'];
   for(let i=3;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [this.paper[i],this.paper[j]]=[this.paper[j]!,this.paper[i]!];
   }
  }
  return this.paper[this.index]!;
 }
 mark(result:Rehearsal['outcome']){
  if(!this.active)return '';
  if(!result)return 'Question paused. The examiner has not turned the page.';
  if(result==='clear')this.passed++;
  this.index++;
  const count=this.passed+'/'+this.index+' clear';
  if(this.active)return count+' · '+(this.slow?'70%':'Full speed')+' until the last question.';
  const slot=this.slow?1:0;
  this.best[slot]=Math.max(this.best[slot]!,this.passed);
  return count+' · Best at '+(this.slow?'70%':'full speed')+' '+this.best[slot]+'/4. '+
   (this.passed===4?'Diploma awarded. The signature is a muddy paw.':'The examiner recommends more fieldwork.');
 }
}
