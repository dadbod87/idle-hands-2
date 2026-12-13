import {queueCounter,checkCounter,type PendingCounter} from '../game/briar-counter.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';
import type {FieldCue} from '../audio/combat-cues.ts';
import {HOLLOW_HEALTH} from '../game/briar-hollow-room.ts';
import {sweepHasRoom,briarOpeningMs,briarThreat,briarStrikeInReach,inHollow} from '../game/briar-hollow.ts';
import type {BriarIntent,BriarPracticeView} from '../game/briar-practice-protocol.ts';

type BriarHooks={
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
 private readonly rationCount=document.createElement('span');
 private readonly status=document.createElement('span');
 private busy=false;
 private pending:PendingCounter|null=null;
 private key='';
 private playedWarning=0;
 private lastView:BriarPracticeView|null=null;
 private readonly root:HTMLElement;
 private readonly hooks:BriarHooks;
 constructor(root:HTMLElement,hooks:BriarHooks){
  this.root=root;this.hooks=hooks;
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
  this.snack.append('Eat',this.rationCount);
  this.attack.setAttribute('aria-keyshortcuts','Space');
  this.snack.setAttribute('aria-keyshortcuts','R');
  this.attack.onclick=()=>void this.act('strike');
  this.snack.onclick=()=>void this.act('eat');
  const actions=document.createElement('div');
  actions.className='briar-actions';
  actions.append(this.attack,this.snack);
  root.append(readout,actions,this.status);
 }
 paint(){
  const active=this.hooks.active();
  if(this.root.hidden===active)this.root.hidden=!active;
  if(!active){this.pending=null;this.key='';this.lastView=null;this.playedWarning=0;return;}
  const next=this.hooks.view();
  if(next)this.paintSound(next);
  const decision=this.pending&&this.hooks.canAct()&&!this.busy?checkCounter(this.pending,next,this.hooks.now()):'cancel';
  if(decision!=='wait')this.pending=null;
  if(decision==='swing'){void this.act('strike',true);return;}
  const view=next?.field;
  const phase=view?.foe.phase;
  const counter=!!view&&phase==='opening'&&view.health>0&&briarStrikeInReach(view.player,view.foe.position);
  const mossward=view?.foe.variant==='mossward';
  const now=this.hooks.now();
  const ready=now>=(view?.readyAt??0);
  const open=!!view&&phase==='opening'&&now<view.foe.until;
  const guarded=mossward||view?.rematch;
  const canQueue=!!next&&phase==='warning'&&!!queueCounter(next,now);
  const warning=view?.foe.warning;
  const dodge=warning?.kind==='sweep'
   ? sweepHasRoom(warning.from,warning.target)?'Sweep · back out':'Sweep · circle'
   : 'Rush · sidestep';
  const label=this.pending?'Hit ready':!view?'Connecting':!view.health?'Rest at the practice post':
   phase==='warning'?(!briarThreat(view.player,view.foe.warning)?'Clear · wait':dodge):phase==='opening'?(!open?'Watch closely':!counter?'Step closer':ready?'Open · hit':'Recovering'):
   phase==='returning'?'Heading home':phase==='chase'?(guarded?'Guard up':'In pursuit'):phase==='cleared'?'Cleared':inHollow(view.player)?(mossward?'Mossward · shell shut':'Bailiff’s patch'):'Safe trail';
  const canAct=!!view&&view.health>0&&this.hooks.canAct()&&!this.busy;
  const swing=canAct&&ready&&(phase==='opening'?open:canQueue||(!guarded&&(phase==='chase'||phase==='warning')));
  const eat=canAct&&view.health<HOLLOW_HEALTH&&view.snack;
  const text=view?view.health+' / '+HOLLOW_HEALTH+' HP':'– HP';
  // A fixed time scale keeps the underline moving at the same rate for either attack.
  const remaining=open?Math.min(100,Math.ceil((view.foe.until-now)/briarOpeningMs(true)*20)*5):0;
  const key=[label,text,view?.snack,swing,eat,counter,canQueue,phase,remaining].join(':');
  if(key===this.key)return;
  this.key=key;
  this.state.textContent=label;this.health.textContent=text;
  this.meter.style.setProperty('--health',100*(view?.health??0)/HOLLOW_HEALTH+'%');
  this.root.dataset.phase=phase==='warning'?'windup':phase==='opening'?'recover':'';
  this.state.style.setProperty('--opening',remaining+'%');
  this.attack.disabled=!swing;
  this.attack.toggleAttribute('data-counter',counter&&swing);
  this.attack.textContent=swing&&(counter||canQueue)?'Hit!':'Hit';
  this.snack.disabled=!eat;
  this.rationCount.textContent=view?.snack?'1':'0';
  this.snack.setAttribute('aria-label',view?.snack?'Eat oatcake, one left':'Eat oatcake, none left');
 }
 private paintSound(next:BriarPracticeView){
  const previous=this.lastView;
  const same=previous?.encounter===next.encounter;
  if(same&&next.sequence<=previous.sequence)return;
  if(!same)this.playedWarning=0;
  this.lastView=next;
  const {field}=next;
  const warning=field.foe.phase==='warning'&&field.health>0&&field.foe.until>this.playedWarning;
  if(warning)this.playedWarning=field.foe.until;
  if(!this.hooks.canAct())return;
  if(warning&&field.foe.until-this.hooks.now()>120)this.hooks.cue('briar-rustle');
  else if(same&&field.health<previous.field.health)this.hooks.cue('thud');
  else if(same&&field.foe.health<previous.field.foe.health)this.hooks.cue('swing');
  else if(same&&field.health>previous.field.health)this.hooks.cue('heal');
 }
 keyPress(event:KeyboardEvent){
  const action=event.code==='Space'?'strike':event.key.toLowerCase()==='r'?'eat':null;
  if(!action||event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     !this.hooks.active()||!this.hooks.canAct())return;
  if(event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea,dialog,[contenteditable]'))return;
  event.preventDefault();
  void this.act(action);
 }
 private async act(action:'strike'|'eat',confirmed=false){
  const view=this.hooks.view();
  if(!view||this.busy||!this.hooks.canAct()||!this.hooks.active()||
     (!confirmed&&(action==='strike'?this.attack.disabled:this.snack.disabled)))return;
  if(!confirmed&&action==='strike'){
   if(this.pending)return;
   this.pending=queueCounter(view,this.hooks.now());
   if(this.pending){this.paint();return;}
  }
  this.pending=null;
  this.busy=true;
  this.paint();
  try{
   const result=await this.hooks.run({id:crypto.randomUUID(),encounter:view.encounter,action});
   if(this.hooks.active()&&this.hooks.view()?.encounter===view.encounter)this.status.textContent=result.message;
  }catch(error){
   if(this.hooks.active())this.status.textContent=(error as Error).message;
  }finally{this.busy=false;this.paint();}
 }
}
