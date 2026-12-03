import {HOLLOW_HEALTH} from '../game/briar-hollow-room.ts';
import {briarStrikeInReach,inHollow} from '../game/briar-hollow.ts';
import type {BriarIntent,BriarPracticeView} from '../game/briar-practice-protocol.ts';

export class BriarControls {
 private readonly state=document.createElement('span');
 private readonly health=document.createElement('span');
 private readonly attack=document.createElement('button');
 private readonly snack=document.createElement('button');
 private readonly rationCount=document.createElement('span');
 private readonly status=document.createElement('span');
 private busy=false;
 private key='';
 constructor(private root:HTMLElement,private hooks:{
  view:()=>BriarPracticeView|null;
  active:()=>boolean;
  canAct:()=>boolean;
  run:(intent:BriarIntent)=>Promise<{ok:boolean;message:string}>;
 }){
  this.state.className='briar-phase';this.state.role='status';
  this.health.className='briar-health';
  this.status.className='visually-hidden';this.status.role='status';
  const readout=document.createElement('div');
  readout.className='briar-readout';
  readout.append(this.state,this.health);
  this.attack.type=this.snack.type='button';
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
  if(!active){this.key='';return;}
  const view=this.hooks.view()?.field;
  const phase=view?.foe.phase;
  const counter=!!view&&phase==='opening'&&view.health>0&&briarStrikeInReach(view.player,view.foe.position);
  const label=!view?'Connecting':!view.health?'Return to Inkwood':
   phase==='warning'?'Rush · sidestep':phase==='opening'?(counter?'Open · hit':'Step closer'):
   phase==='cleared'?'Cleared':inHollow(view.player)?'Bailiff’s patch':'Safe trail';
  const canAct=!!view&&view.health>0&&this.hooks.canAct()&&!this.busy;
  const swing=canAct&&phase!=='cleared'&&phase!=='patrol'&&phase!==undefined;
  const eat=canAct&&view.health<HOLLOW_HEALTH&&view.snack;
  const text=view?view.health+' / '+HOLLOW_HEALTH+' HP':'– HP';
  const key=[label,text,view?.snack,swing,eat].join(':');
  if(key===this.key)return;
  this.key=key;
  this.state.textContent=label;this.health.textContent=text;
  this.root.dataset.phase=phase==='warning'?'windup':phase==='opening'?'recover':'';
  this.attack.disabled=!swing;
  this.attack.toggleAttribute('data-counter',counter&&swing);
  this.snack.disabled=!eat;
  this.rationCount.textContent=view?.snack?'1':'0';
  this.snack.setAttribute('aria-label',view?.snack?'Eat oatcake, one left':'Eat oatcake, none left');
 }
 keyPress(event:KeyboardEvent){
  const action=event.code==='Space'?'strike':event.key.toLowerCase()==='r'?'eat':null;
  if(!action||event.defaultPrevented||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     !this.hooks.active()||!this.hooks.canAct())return;
  if(event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea,dialog,[contenteditable]'))return;
  event.preventDefault();
  void this.act(action);
 }
 private async act(action:BriarIntent['action']){
  const view=this.hooks.view();
  if(!view||this.busy||!this.hooks.canAct()||!this.hooks.active()||
     (action==='strike'?this.attack.disabled:this.snack.disabled))return;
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
