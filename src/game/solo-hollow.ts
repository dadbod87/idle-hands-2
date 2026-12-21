import {knowsGlaze} from './willow-spring.ts';
import {aimedAtSkep,shakesHive,wildComb} from './hollow-hive.ts';
import {canThrow,throwCake,type Side,type Picnic} from './hollow-picnic.ts';
import {appealHint,HOLLOW_HEALTH,briarBoutFinished,snackHollow,startHollow,stepHollowAt,strikeHollow,type BriarState} from './briar-hollow.ts';
import type {BriarIntent,BriarPracticeView} from './briar-practice-protocol.ts';
import {travelLens,type Lens} from './lampwright.ts';
import {pantry} from './hollow-preserves.ts';
import {catchLight,flashMoss} from './moss-light.ts';
import type {Point} from './world.ts';

type Local=Pick<Storage,'getItem'|'setItem'>;
const won='ih2:solo:briar:v1:won',printed='ih2:solo:briar:v1:print',drill='ih2:solo:briar:v1:mossward';

// Separate permanent stamps keep a second tab from rolling back a print. The
// bout itself is transient. Reloading always puts the traveler outside the gate.
export class SoloHollow{
 private state:BriarState=startHollow();
 private sequence=0;
 private previous:number|null=null;
 private encounter='';
 view:BriarPracticeView|null=null;
 victory=false;
 printed=false;
 mossward=false;
 healing=2;
 glazed=false;
 picnic?:Picnic;
 comb=false;
 crashAt=-Infinity;
 get hiveLinedUp(){return !!this.view&&!Number.isFinite(this.crashAt)&&!this.picnic&&aimedAtSkep(this.state);}
 get hiveOpen(){return !!this.view&&this.state.at-this.crashAt<2550&&this.state.foe.phase==='opening'&&this.state.foe.health===7;}
 offer(side:Side){
  return !!this.view&&canThrow(this.state,this.healing,side);
 }
 toss(side:Side){
  if(!this.view)return false;
  const bait=throwCake(this.state,this.healing,side);
  if(!bait)return false;
  this.picnic=bait.picnic;
  this.state=bait.next;
  this.publish();
  return true;
 }
 lens:Lens|null=null;
 flashAt=-Infinity;
 get focused(){return !!this.view&&catchLight(this.state,this.lens);}
 private readonly storage:Local;
 constructor(storage:Local){this.storage=storage;this.refresh();}
 private has(key:string){
  try{return this.storage.getItem(key)==='1';}catch{return false;}
 }
 private stamp(key:string){
  try{
   if(this.storage.getItem(key)===null)this.storage.setItem(key,'1');
   return this.has(key);
  }catch{return false;}
 }
 refresh(){
  this.comb=this.comb||this.has(wildComb);
  this.victory=this.victory||this.has(won);
  this.printed=this.printed||this.victory&&this.has(printed);
  this.mossward=this.mossward||this.victory&&this.has(drill);
 }
 enter(point:Point){
  this.refresh();
  this.begin(point,startHollow());
 }
 leave(){this.crashAt=-Infinity;this.picnic=undefined;this.view=null;this.previous=null;this.lens=null;this.flashAt=-Infinity;}
 private begin(point:Point,state:BriarState,lens:Lens|null=null){
  this.picnic=undefined;
  this.crashAt=-Infinity;
  this.encounter=crypto.randomUUID();
  this.lens=lens;
  this.healing=pantry(this.storage).healing;
  this.glazed=this.healing>2&&knowsGlaze(this.storage);
  this.flashAt=-Infinity;
  this.previous=null;
  this.state={...state,player:{...point}};
  this.publish();
 }
 private publish(){
  const {at,player,health,snack,attackAt,message,effectUntil,foe,rematch,pairStep}=this.state;
  const {position,phase,until,warning,variant}=foe;
  this.view={encounter:this.encounter,serverAt:at,sequence:++this.sequence,
   field:{player,health,snack,message,effectUntil,readyAt:attackAt,
    ...(rematch?{rematch:true}:{}),...(pairStep?{pairStep}:{}),
    foe:{position,phase,until,warning,health:foe.health,...(variant?{variant}:{})}}};
 }
 // Use simulation time for both the picture and the controls. Hidden tabs and
 // open dialogs cannot spend a dodge window or retroactively land a blow.
 tick(now:number,point:Point,paused:boolean){
  if(!this.view)return;
  if(paused){this.previous=null;return;}
  const elapsed=this.previous===null?0:Math.max(0,Math.min(50,now-this.previous));
  this.previous=now;
  const before=this.state;
  this.state=stepHollowAt(before,before.at+elapsed,{...point});
  if(!this.picnic&&!Number.isFinite(this.crashAt)&&shakesHive(before,this.state)){
   this.crashAt=this.state.at;
   this.comb=this.comb||this.stamp(wildComb);
   this.state={...this.state,foe:{...this.state.foe,until:this.state.foe.until+900},
    message:this.comb?'Wild comb! The jury is abuzz.':'The hive shook. Storage unavailable. No comb saved.'};
  }
  // Only a missed charge at this basket sticks. A hit, retreat or
  // shoulder break cancels the effect, and no later rush can inherit it.
  if(this.picnic){
   const {foe}=this.state;
   if(foe.phase==='opening'&&before.foe.phase==='warning'&&this.state.at>=this.picnic.land){
    this.picnic.stuck=true;
    this.state={...this.state,foe:{...foe,until:foe.until+(this.healing===4?850:520)+(this.glazed?450:0)},
     message:this.glazed?'Miri’s glaze holds! Close in and strike.':'His paws are stuck! Close in and strike.'};
   }else if(foe.phase!=='warning'&&!(this.picnic.stuck&&foe.phase==='opening'))this.picnic=undefined;
  }
  this.publish();
 }
 act(intent:BriarIntent){
  if(!this.view||intent.encounter!==this.encounter||!['strike','eat'].includes(intent.action))
   return {ok:false,message:'That bout has ended.'};
  const before=this.state;
  const flash=intent.action==='strike'&&this.focused;
  this.state=flash?flashMoss(before,this.lens):intent.action==='strike'?strikeHollow(before):snackHollow(before);
  if(this.picnic&&before.foe.phase!==this.state.foe.phase)this.picnic=undefined;
  if(flash)this.flashAt=before.at;
  if(intent.action==='eat'&&before.snack&&!this.state.snack&&this.healing>2){
   const heal=Math.min(this.healing,HOLLOW_HEALTH-before.health);
   this.state={...this.state,health:before.health+heal,
    message:'Restored '+heal+' Health. The Bailiff demands a taste test.'};
  }
  if(before.foe.phase!=='cleared'&&this.state.foe.phase==='cleared'){
   const hedge=!!this.state.foe.variant;
   if(hedge)this.mossward=true;
   else this.victory=true;
   if(!this.stamp(hedge?drill:won))this.state.message='Victory! Storage is unavailable. Visit the press before leaving.';
  }
  this.publish();
  return {ok:true,message:this.state.message};
 }
 restart(point:Point,hedge:boolean){
  if(!this.view)return 'Visit the clearing first.';
  if(hedge&&!this.victory)return 'Win a Bailiff bout first. The hedge insists on references.';
  const last=this.state;
  if(!briarBoutFinished(last)&&!(hedge&&last.foe.phase==='patrol'))
   return 'Cross the safe posts to spar. Follow the chalk steps when the bear charges.';
  const next=startHollow(last.at,hedge?'mossward':undefined);
  const lens=hedge?travelLens(this.storage):null;
  if(hedge)next.message=lens?'Mossward drill. Circle to either side and flash the flower with your lens.':'Mossward drill. Step outside the amber fan, then counter.';
  else if(last.foe.phase==='cleared'&&!last.foe.variant){
   next.rematch=last.rematch?'lunge':'sweep';
   if(last.rematch)next.pairStep=1;
   next.message=next.pairStep?'Final appeal. Dodge both moves before you counter.':appealHint;
  }
  this.begin(point,next,lens);
  return next.message;
 }
 press(){
  this.refresh();
  if(!this.view||!this.victory||!this.stamp(won)||!this.stamp(printed))return false;
  this.printed=true;return true;
 }
}
