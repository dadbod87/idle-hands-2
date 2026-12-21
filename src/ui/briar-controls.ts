import {queueCounter,queueFollowUp,pollCounter,type PendingCounter} from '../game/briar-counter.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';
import type {FieldCue} from '../audio/combat-cues.ts';
import {HOLLOW_HEALTH} from '../game/briar-hollow-room.ts';
import {canDriveBailiff,canTurnSweep,sweepHasRoom,briarOpeningMs,warningPercent,briarThreat,briarStrikeInReach,inHollow} from '../game/briar-hollow.ts';
import type {BriarIntent,BriarPracticeView} from '../game/briar-practice-protocol.ts';

export type BriarWalk='post'|'press'|'drill'|'exit';
export function boutWalks(view:BriarPracticeView,printed:boolean):BriarWalk[]{
 const {health,foe}=view.field;
 if(!health)return [foe.variant?'drill':'post','exit'];
 if(foe.phase!=='cleared')return [];
 return ['post',foe.variant?'exit':printed?'drill':'press'];
}

const destinations={
 post:['Post','Walk to the practice post'],
 press:['Print','Walk to the woodland print press'],
 drill:['Drill','Walk to the wide-sweep post'],
 exit:['Exit','Walk to the Inkwood exit'],
} as const;

type BriarHooks={
  healing?:()=>number;
  focus?:()=>boolean;
  playFlash?:(effectUntil:number)=>boolean;
  quickstep?:HTMLButtonElement;
  printed:()=>boolean;
  walk:(target:BriarWalk)=>void;
  view:()=>BriarPracticeView|null;
  active:()=>boolean;
  now:()=>number;
  cue:(cue:FieldCue)=>void;
  canAct:()=>boolean;
  run:(intent:BriarIntent)=>Promise<{ok:boolean;message:string}>;
 };

export class BriarControls {
 private readonly state=document.createElement('span');
 private readonly health=document.createElement('span');
 private readonly meter=document.createElement('span');
 private readonly attack=document.createElement('button');
 private readonly snack=document.createElement('button');
 private readonly rationName=document.createElement('span');
 private readonly rationCount=document.createElement('span');
 private readonly status=document.createElement('span');
 private readonly actions=document.createElement('div');
 private routeKey='';
 private busy=false;
 private pending:PendingCounter|null=null;
 private key='';
 private playedWarning=0;
 private lastView:BriarPracticeView|null=null;
 private readonly root:HTMLElement;
 private readonly hooks:BriarHooks;
 constructor(root:HTMLElement,hooks:BriarHooks){
  this.root=root;this.hooks=hooks;
  globalThis.addEventListener?.('blur',()=>this.cancelSwing());
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)this.cancelSwing();});
  this.state.className='briar-phase';this.state.role='status';
  this.health.className='briar-health';
  const healthLine=document.createElement('div');
  healthLine.className='briar-health-line';
  this.meter.className='briar-health-meter';
  this.meter.setAttribute('aria-hidden','true');
  healthLine.append(this.health,this.meter);
  this.status.className='visually-hidden';this.status.role='status';
  const readout=document.createElement('div');
  readout.className='briar-readout';
  readout.append(this.state,healthLine);
  this.attack.type=this.snack.type='button';
  allowSecondaryTouch(this.attack);
  allowSecondaryTouch(this.snack);
  this.attack.textContent='Hit';
  this.attack.setAttribute('aria-label','Swing');
  this.rationCount.className='briar-rations';
  this.rationCount.setAttribute('aria-hidden','true');
  this.rationName.textContent='Eat';
  this.snack.append(this.rationName,this.rationCount);
  this.attack.setAttribute('aria-keyshortcuts','Space');
  this.snack.setAttribute('aria-keyshortcuts','R');
  this.attack.onclick=()=>void this.act('strike');
  this.snack.onclick=()=>void this.act('eat');
  const actions=this.actions;
  actions.className='briar-actions';
  actions.append(this.attack,this.snack);
  if(hooks.quickstep)actions.append(hooks.quickstep);
  root.append(readout,actions,this.status);
 }
 cancelSwing(){this.pending=null;}
 private paintWalks(view:BriarPracticeView|null){
  if(!this.routeKey&&(!view||view.field.health&&view.field.foe.phase!=='cleared'))return;
  const walks=view?boutWalks(view,this.hooks.printed()):[];
  const key=walks.length?view!.encounter+':'+walks.join(':'):'';
  if(this.routeKey===key)return;
  this.routeKey=key;
  if(!walks.length){
   this.actions.replaceChildren(this.attack,this.snack);
   if(this.hooks.quickstep)this.actions.append(this.hooks.quickstep);
   return;
  }
  // Separate buttons ensure a pointer released after a strike cannot also start a walk.
  this.actions.replaceChildren(...walks.map(target=>{
   const button=document.createElement('button');
   button.type='button';
   button.disabled=true;
   window.setTimeout(()=>{if(button.isConnected)button.disabled=false;},280);
   button.textContent=destinations[target][0];
   button.setAttribute('aria-label',destinations[target][1]);
   button.onclick=()=>{
    const next=this.hooks.view();
    if(button.disabled||!next||next.encounter!==view?.encounter||this.busy||!this.hooks.active()||
       !this.hooks.canAct()||!boutWalks(next,this.hooks.printed()).includes(target))return;
    button.blur();
    this.hooks.walk(target);
   };
   return button;
  }));
 }
 paint(){
  const active=this.hooks.active();
  if(this.root.hidden===active)this.root.hidden=!active;
  if(!active){
   // Solo hides the controls on the same tick that confirms the last blow.
   const last=this.lastView&&this.hooks.view();
   if(last&&(last.field.foe.phase==='cleared'||last.field.health===0))this.paintSound(last);
   this.pending=null;this.key='';this.lastView=null;this.playedWarning=0;return;
  }
  const next=this.hooks.view();
  this.paintWalks(next);
  if(next)this.paintSound(next);
  const decision=this.pending&&this.hooks.canAct()&&!this.busy?pollCounter(this.pending,next,this.hooks.now()):'cancel';
  if(decision!=='wait')this.pending=null;
  if(decision==='swing'){void this.act('strike',true);return;}
  const view=next?.field;
  const phase=view?.foe.phase;
  const counter=!!view&&phase==='opening'&&view.health>0&&briarStrikeInReach(view.player,view.foe.position);
  const mossward=view?.foe.variant==='mossward';
  const now=this.hooks.now();
  const ready=now>=(view?.readyAt??0);
  const open=!!view&&phase==='opening'&&now<view.foe.until;
  const follow=!!next&&open&&!ready&&!!queueFollowUp(next,now);
  const canQueue=!!next&&phase==='warning'&&!!queueCounter(next,now);
  const warning=view?.foe.warning;
  const dodge=warning?.kind==='sweep'
   ? sweepHasRoom(warning.from,warning.target)?'Sweep · back out':'Sweep · circle'
   : 'Rush · sidestep';
  const pair=view?.pairStep;
  const step=pair?(warning?.kind==='sweep'?'Sweep':'Rush')+' · '+pair+'/2':dodge;
  const canAct=!!view&&view.health>0&&this.hooks.canAct()&&!this.busy;
  const drive=!!view&&ready&&canDriveBailiff(view.player,view.foe,now,!!view.rematch||!!pair);
  const turn=!!view&&ready&&canTurnSweep(view.player,view.foe,now,!!view.rematch&&!pair);
  const focus=mossward&&!!this.hooks.focus?.();
  const swing=canAct&&!this.pending&&(follow||ready&&(phase==='opening'?open&&counter:drive||turn||focus||canQueue));
  const safe=pair===1?'Clear · hold':swing?'Queue hit':'Clear · wait';
  const label=this.pending?'Hit queued':this.busy?'Sent':!view?'Joining':!view.health?(mossward?'Retry at drill':'Retry at post'):
   phase==='warning'?(turn?'Catch the tails':focus?'Lens ready':drive?'Break guard':!briarThreat(view.player,view.foe.warning)?safe:step):phase==='opening'?(!open?'Watch closely':!counter?'Step closer':ready?'Open · hit':follow?'Queue hit':'Recovering'):
   phase==='returning'?(inHollow(view.player)?'Move to center':'Heading home'):phase==='chase'?(pair===2?'One more!':'Guard up'):phase==='cleared'?'Cleared':inHollow(view.player)?(mossward?'Mossward · shell shut':'Bailiff’s patch'):'Safe trail';
  const eat=canAct&&view.health<HOLLOW_HEALTH&&view.snack;
  const text=view?view.health+' / '+HOLLOW_HEALTH+' HP':'– HP';
  // Use the same windup as the simulation. A shared maximum scales the two openings.
  const remaining=open?Math.min(100,Math.ceil((view.foe.until-now)/briarOpeningMs(true)*20)*5):
   view&&warning?warningPercent(view.foe.until-now,warning.kind==='sweep'):0;
  const healing=this.hooks.healing?.()??2;
  const key=[label,text,view?.snack,healing,swing,eat,counter,canQueue,phase,remaining].join(':');
  if(key===this.key)return;
  this.key=key;
  if(this.state.textContent!==label)this.state.textContent=label;
  if(this.health.textContent!==text)this.health.textContent=text;
  this.meter.style.setProperty('--health',100*(view?.health??0)/HOLLOW_HEALTH+'%');
  this.root.dataset.phase=phase==='warning'?'windup':phase==='opening'?'recover':'';
  this.state.style.setProperty('--opening',remaining+'%');
  this.attack.disabled=!swing;
  this.attack.toggleAttribute('data-counter',(counter||drive||turn||focus)&&swing&&ready);
  this.attack.toggleAttribute('data-follow-up',follow&&swing);
  this.attack.textContent=turn?'Tug':focus?'Flash':drive?'Drive':swing&&(counter||canQueue)?'Hit!':'Hit';
  this.snack.disabled=!eat;
  this.rationCount.textContent=view?.snack?'1':'0';
  const jam=healing>2;
  this.rationName.textContent=jam?(view?.snack?'Jam +'+healing:'Empty'):'Eat';
  this.snack.setAttribute('aria-label',(jam?'Eat jam oatcake, up to '+healing+' Health':'Eat oatcake')+(view?.snack?', one left':', none left'));
 }
 private paintSound(next:BriarPracticeView){
  const previous=this.lastView;
  const same=previous?.encounter===next.encounter;
  if(same&&next.sequence<=previous.sequence)return;
  if(!same){
   this.playedWarning=0;
   this.status.textContent='';
  }
  this.lastView=next;
  const {field}=next;
  const warning=field.foe.phase==='warning'&&field.health>0&&field.foe.until>this.playedWarning;
  if(warning)this.playedWarning=field.foe.until;
  if(!this.hooks.canAct())return;
  if(warning&&field.foe.until-this.hooks.now()>120)this.hooks.cue(field.foe.warning?.kind==='sweep'?'sweep':'briar-rustle');
  else if(same&&field.health<previous.field.health)this.hooks.cue('thud');
  else if(same&&field.foe.health<previous.field.foe.health){
   if(field.foe.variant==='mossward'&&this.hooks.playFlash?.(field.effectUntil)){
    return;
   }
   this.hooks.cue('swing');
   // A confirmed nonfinal blow gets its own impact. The finishing
   // stamp or seedpod owns that channel when the bout ends.
   this.hooks.cue(field.foe.phase==='cleared'?(field.foe.variant?'seedpod':'stamp'):'counter');
  }
  else if(same&&field.health>previous.field.health)this.hooks.cue('heal');
  else if(same&&previous.field.foe.phase==='warning'&&previous.field.pairStep===1&&
   field.foe.phase==='chase'&&field.pairStep===2&&field.health>0&&
   field.foe.until-this.hooks.now()>120)this.hooks.cue('pair-step');
  else if(same&&previous.field.foe.phase==='warning'&&field.foe.phase==='opening'&&
   field.health>0&&field.foe.until-this.hooks.now()>120)this.hooks.cue('opening');
 }
 keyPress(event:KeyboardEvent){
  const action=event.code==='Space'?'strike':event.key.toLowerCase()==='r'?'eat':null;
  if(!action||event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     !this.hooks.active()||!this.hooks.canAct())return;
  if(event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea,dialog,[contenteditable]'))return;
  event.preventDefault();
  void this.act(action);
 }
 strikeBody(){
  if(!this.hooks.canAct()||!this.hooks.active())return false;
  // A tap on the torso can buffer the return swing just like Space.
  // During the buffer a third tap must neither steer nor stack a hit.
  if(this.pending?.recovery)return true;
  if(this.attack.disabled||!(this.attack.hasAttribute('data-counter')||this.attack.hasAttribute('data-follow-up')))return false;
  this.press('strike');
  return true;
 }
 press(action:'strike'|'eat'){void this.act(action);}
 private async act(action:'strike'|'eat',confirmed=false){
  const view=this.hooks.view();
  if(!view||this.routeKey||this.busy||!this.hooks.canAct()||!this.hooks.active()||
     (!confirmed&&(action==='strike'?this.attack.disabled:this.snack.disabled)))return;
  if(!confirmed&&action==='strike'){
   if(this.pending)return;
   const now=this.hooks.now();
   this.pending=queueFollowUp(view,now)??queueCounter(view,now);
   if(this.pending){this.paint();return;}
  }
  this.pending=null;
  this.busy=true;
  this.paint();
  try{
   const result=await this.hooks.run({id:crypto.randomUUID(),encounter:view.encounter,action});
   if(this.hooks.active()&&this.hooks.view()?.encounter===view.encounter)this.status.textContent=result.message;
  }catch(error){
   if(this.hooks.active()&&this.hooks.view()?.encounter===view.encounter)this.status.textContent=(error as Error).message;
  }finally{this.busy=false;this.paint();}
 }
}
