import {Shuffle} from './shuffle.ts';
import {Footage} from './review.ts';
import {onCamera} from './clearing-bounds.ts';
import {Quickstep} from './quickstep.ts';
import {RibbonBook} from './ribbons.ts';
import {inHollow,counterSteps,briarThreat,startHollow,stepHollow,snackHollow,strikeHollow,briarBoutFinished,HOLLOW_WORLD} from '../../src/game/briar-hollow.ts';
import type {BriarPracticeView} from '../../src/game/briar-practice-protocol.ts';
import {BriarScorecard,type BoutScore} from '../../src/game/briar-scorecard.ts';
import {routeTo,type Point} from '../../src/game/world.ts';

export const STEP_BUFFER_MS=140;
export type Mode='bear'|'appeal'|'moss'|'final';
const circuit=['bear','moss','appeal','final'] as const;
const opponents={bear:'Bailiff',moss:'Mossward',appeal:'Appeal',final:'Final appeal'};
export class SoloBout{
 private readonly onScore?: (score:BoutScore)=>void;
 constructor(onScore?:(score:BoutScore)=>void){this.onScore=onScore;}
 private deal?:Shuffle;
 private lastDeal=-1;
 file?:{index:number};
 startCase(index:number){
  if(!Number.isInteger(index)||index<0||index>=6)return;
  this.startShuffle(index,true);
  this.file={index};
 }
 private bestDeal=0;
 private cleanDeals=0;
 get courtResult(){
  if(!this.deal||!this.done)return;
  return {win:this.state.health>0,counters:this.counters,hits:this.roundHits,snack:!!this.state.snack};
 }
 get shuffled(){return !!this.deal;}
 get auditing(){return !!this.deal?.audit;}
 get acorn(){return this.deal?.acorn(this.state);}
 get acorns(){return this.deal?.count??0;}
 startShuffle(index?:number,audit=false){
  this.start('final');
  // A new deal differs from the last one. Retry intentionally keeps it.
  const next=this.lastDeal<0?Math.floor(Math.random()*6):(this.lastDeal+1+Math.floor(Math.random()*5))%6;
  this.lastDeal=index??next;
  this.deal=new Shuffle(this.lastDeal,audit);
  this.deal.prepare(this.state);
  this.state.message=audit?'Dodge onto the gold acorn at impact. Two dodges, then hit.':'Two dodges per counter. Read each move. The Bailiff shuffled his notes.';
 }
 private book=new RibbonBook();
 get ribbons(){return this.book.list;}
 newRibbons:string[]=[];
 private footage=new Footage();
 get lastHit(){return this.footage.last;}
 private step=new Quickstep();
 private pending?:{direction:Point;target?:Point};
 get stepQueued(){return !!this.pending;}
 get canStep(){return !this.done&&!this.pending&&this.stepWait<=STEP_BUFFER_MS;}
 cancelStep(){this.pending=undefined;}
 requestStep(direction:Point){
  if(!this.canStep||!Number.isFinite(Math.hypot(direction.x,direction.y)))return false;
  if(!this.stepWait)return this.quickstep(direction);
  // Keep a brief tap through recovery. A new destination replaces this intent.
  this.pending={direction:{...direction},target:direction.x||direction.y?undefined:this.route[0]};
  return true;
 }
 get stepWait(){return this.step.remaining(this.state.at);}
 get stepping(){return this.step.active(this.state.at)&&!this.done;}
 quickstep(direction:Point){
  if(this.done)return false;
  const {at,player,facing}=this.state;
  const target=direction.x||direction.y?undefined:this.route[0];
  const aim=direction.x||direction.y?direction:target?{x:target.x-player.x,y:target.y-player.y}:{x:-facing.y,y:facing.x};
  if(!this.step.begin(at,aim,!!target))return false;
  // A tap is a destination. Finish walking to it after the burst, unless
  // the player actively steers away or taps somewhere else.
  if(!target)this.stop();
  return true;
 }
 private entered=false;
 get outsidePosts(){return this.entered&&!this.done&&!inHollow(this.state.player);}
 returnToRing(){
  if(!this.outsidePosts)return false;
  const path=routeTo('trail',this.state.player,{x:12.5,y:10},HOLLOW_WORLD);
  if(!path.length)return false;
  this.cancelStep();
  this.route=path;
  return true;
 }
 private stage=-1;
 private barefoot=false;
 get suddenDeath(){return this.barefoot;}
 private practiceSpeed=1;
 get slow(){return this.practiceSpeed!==1;}
 setSlow(value:boolean){
  this.practiceSpeed=value ? .7 : 1;
 }
 private mode:Mode='bear';
 private hitsTaken=0;
 private roundHits=0;
 private rounds:string[]=[];
 get recap(){
  if(this.stage<0)return '';
  const rows=this.rounds.slice();
  if(this.done)rows.push(this.roundSummary());
  return rows.join('\n');
 }
 private roundSummary(){
  const hits=this.roundHits;
  return opponents[this.mode]+' · '+(!this.state.health?'Down':hits===0?'Untouched':hits===1?'1 hit':hits+' hits')+' · '+this.state.health+' HP left';
 }
 private dodges=0;
 private counters=0;
 get replayName(){
  if(this.file)return 'Case '+(this.file.index+1);
  if(this.deal)return this.auditing?'Acorn audit':'Paw shuffle';
  return this.stage<0?opponents[this.mode]:this.barefoot?'Bare paws':'One oatcake';
 }
 replay(){
  if(!this.done||this.continuing)return false;
  if(this.file)this.startCase(this.file.index);
  else if(this.deal)this.startShuffle(this.lastDeal,this.auditing);
  else if(this.stage<0)this.start(this.mode);
  else this.startCircuit(this.barefoot);
  return true;
 }
 get continuing(){return this.stage>=0&&this.stage<circuit.length-1&&this.state.foe.phase==='cleared';}
 get challenge(){
  if(this.stage<0)return '';
  const {health,snack,foe}=this.state;
  if(this.barefoot){
   const verdict=!health?'Out on round '+(this.stage+1)+'. The floor has accepted your apology.':
    this.stage===3&&foe.phase==='cleared'?'Bare paws won! The Bailiff quietly erases your name from the menu.':
    'Bare paws · '+(this.stage+1)+'/4 · '+opponents[this.mode];
   return verdict+'\nOne hit ends the run · '+this.dodges+' dodges · '+this.counters+' counters';
  }
  const result=!health?'Out of court. The oatcake has declined to comment.':
   this.stage===3&&foe.phase==='cleared'?'Circuit won! The court awards you custody of your own shoes.':
   'One oatcake · '+(this.stage+1)+'/4 · '+opponents[this.mode];
  return result+'\n'+health+' HP · '+(snack?'Oatcake kept':'Oatcake eaten')+' · '+this.dodges+' dodges · '+this.counters+' counters · '+this.hitsTaken+' hits taken';
 }
 startCircuit(barefoot=false){
  this.start('bear');
  this.barefoot=barefoot;
  this.stage=0;
  this.rounds=[];
  this.hitsTaken=this.dodges=this.counters=0;
  if(barefoot){
   this.state.health=2;
   this.state.snack=false;
   this.state.message='Bare paws · One hit ends the run. Dodge outside the marked area. No chalk, no oatcake.';
   return;
  }
  this.state.message='Four bouts, one oatcake. Keep your health between bouts. First up, the Bailiff.';
 }
 advance(){
  if(!this.continuing)return false;
  const {health,snack}=this.state;
  const next=this.stage+1;
  this.rounds.push(this.roundSummary());
  const barefoot=this.barefoot;
  this.start(circuit[next]!);
  this.barefoot=barefoot;
  this.stage=next;
  this.state.health=health;
  this.state.snack=snack;
  this.state.message='Round '+(next+1)+'/4 · '+this.state.message;
  return true;
 }
 state=startHollow();
 private sequence=0;
 private round=1;
 private route:Point[]=[];
 private scores=new BriarScorecard();
 get report(){
  if(!this.deal)return this.scores.report('solo');
  if(!this.done)return;
  return {
   summary:this.replayName+' · '+(!this.state.health?'Defeat':this.roundHits?'Won':'Untouched'),
   detail:this.deal.recap,
   streak:this.auditing?'Acorns · '+this.acorns+'/4':'Untouched deals in a row · '+this.cleanDeals+' · Best '+this.bestDeal,
   goal:this.auditing?(this.state.health&&this.acorns===4?'Books balanced. The squirrel pleads the fifth.':'Land on all four acorns at impact and win.'):'Replay this deal or choose New deal to mix it up.',
  };
 }
 get done(){return briarBoutFinished(this.state);}
 start(mode:Mode){
  this.entered=false;
  this.file=undefined;this.deal=undefined;
  this.footage=new Footage();
  this.step=new Quickstep();this.cancelStep();
  this.newRibbons=[];
  this.barefoot=false;this.stage=-1;this.mode=mode;this.roundHits=0;
  this.round++;
  this.route=[];
  this.state=startHollow(this.state.at,mode==='moss'?'mossward':undefined);
  if(mode==='final'){this.state.rematch='lunge';this.state.pairStep=1;}
  if(mode==='appeal')this.state.rematch='sweep';
  this.state.message=mode==='final'?'Dodge twice, then hit once. Rush and sweep first, then sweep and rush.':mode==='bear'?'Cross the posts. Dodge onto the footprints. Hit twice when he stops.':
   mode==='moss'?'Dodge the fan to open the shell. Please do not prune the instructor.':
   'Dodge the raised paw, then the rush. One hit per dodge. The bear has filed an appeal.';
 }
 get destination(){
  const point=this.route.at(-1);
  if(!point||this.done)return;
  return {point,danger:briarThreat(point,this.state.foe.warning)};
 }
 tap(point:Point,assist:boolean){
  const warning=this.state.foe.warning;
  if(assist&&warning&&!this.suddenDeath){
   // Center taps inside the chalk circle only. Never pick a side for a
   // player, follow a changing target or turn a missed dodge into immunity.
   const mark=counterSteps(warning).find(p=>Math.hypot(p.x-point.x,p.y-point.y)<=.48);
   if(mark)point=mark;
  }
  this.walk(point);
 }
 walk(point:Point){this.cancelStep();this.route=routeTo('trail',this.state.player,point,HOLLOW_WORLD);}
 stop(){this.route=[];}
 tick(ms:number,keys:Point){
  // Scale feet, aim, cooldowns and the local input buffer on the same clock.
  // Post-bout animation always finishes in real time.
  if(this.done){this.state.at+=Math.min(100,ms);return;}
  let left=Math.min(100,ms)*this.practiceSpeed;
  if(keys.x||keys.y){
   this.stop();
   if(this.pending)this.pending={direction:{...keys}};
  }
  // A fractional frame minus two rounded timestamps can leave a positive
  // remainder smaller than the simulation clock can represent.
  while(left>1e-6){
   const {player,at}=this.state;
   if(this.pending&&!this.stepWait){
    const {direction,target}=this.pending;
    this.cancelStep();
    if(!target||target===this.route[0]&&Math.hypot(target.x-player.x,target.y-player.y)>=.06)
     this.quickstep(direction);
   }
   const dashing=this.step.active(at);
   const target=dashing?undefined:this.route[0];
   const direction=target?{x:target.x-player.x,y:target.y-player.y}:keys;
   const dt=Math.min(25,left,this.pending?this.stepWait:Infinity);
   if(target&&Math.hypot(direction.x,direction.y)<.06){this.route.shift();continue;}
   const before=this.state;
   this.state=dashing?this.step.advance(before,dt):stepHollow(before,at+dt,direction,onCamera);
   this.deal?.observe(before,this.state);
   if(!this.entered&&inHollow(this.state.player))this.entered=true;
   this.footage.observe(before,this.state);
   if(this.state.health<before.health)this.cancelStep();
   if(before.foe.phase==='warning'&&before.foe.until<=this.state.at){
    if(this.state.health<before.health){if(this.deal&&!this.auditing)this.cleanDeals=0;this.hitsTaken++;this.roundHits++;}
    else if(this.state.foe.phase==='opening'||this.state.foe.phase==='chase')this.dodges++;
   }
   if(!this.state.health){
    this.state.message=this.barefoot?'Bare paws ended. One hit was all it took. Choose Next bout to retry.':'Down for the count. Choose Next bout to try again.';
    break;
   }
   const elapsed=dashing?this.state.at-at:dt;
   if(elapsed<=0)break;
   left-=elapsed;
  }
 }
 act(action:'strike'|'eat'){
  if(this.done)return;
  const previous=this.state;
  this.state=action==='strike'?strikeHollow(previous):snackHollow(previous);
  this.deal?.observe(previous,this.state);
  if(this.state.foe.health<previous.foe.health)this.counters++;
  if(this.done)this.cancelStep();
  if(this.done&&this.deal){
   if(!this.roundHits&&!this.auditing)this.bestDeal=Math.max(this.bestDeal,++this.cleanDeals);
   this.newRibbons=this.book.win({mode:this.auditing?'audit':'shuffle',acorns:this.acorns,roundHits:this.roundHits,snack:this.state.snack,circuit:null});
   return;
  }
  if(this.done){
   this.newRibbons=this.book.win({mode:this.mode,roundHits:this.roundHits,snack:this.state.snack,
    circuit:this.stage===circuit.length-1?this.barefoot?'bare':'oatcake':null});
   if(this.mode==='bear')this.state.message='Bailiff bested. The bear is filling out a complaint about your feet.';
   if(this.mode==='moss')this.state.message='Mossward drill passed. The hedge has requested a transfer to Landscaping.';
   if(this.stage>=0)this.state.message=this.continuing?'Round won. Choose Next bout to face '+opponents[circuit[this.stage+1]!]+' with '+this.state.health+' HP.':this.barefoot?'Bare paws won! Four bouts without a scratch.':'Circuit won! Four bouts, one oatcake. Pip wants the recipe.';
  }
 }
 view():BriarPracticeView{
  const {player,health,snack,foe,effectUntil,at,message,attackAt,rematch}=this.state;
  const {position,phase,until,warning,variant}=foe;
  const view:BriarPracticeView={encounter:String(this.round),sequence:++this.sequence,serverAt:at,
   field:{player,health,snack,foe:{position,health:foe.health,phase,until,warning,variant},
    effectUntil,message,pairStep:this.state.pairStep,readyAt:attackAt,rematch:rematch?true:undefined}};
  if(this.deal)return view;
  const score=this.scores.observe('solo',view,this.stage>=0?this.roundHits:undefined);
  if(score)this.onScore?.(score);
  return view;
 }
}
