import {gestureLabels,greeting,otherGestures,type Gesture} from '../game/town-wave.ts';
import './gesture-picker.css';

const choices:readonly Gesture[]=['wave',...otherGestures];
const buttons=[1,3,2,14,15,0] as const; // cancel, menu, favorite, left, right, perform
type Host={
 body:HTMLElement;
 panel:HTMLDialogElement;
 resident:()=>string|undefined;
 open:()=>void;
 close:()=>void;
 cooldown:()=>number;
 perform:(gesture:Gesture)=>Promise<void>;
 preview:(gesture:Gesture)=>HTMLCanvasElement;
};

// Sample button edges, never held inputs. The first sample after focus or
// controller connection establishes a baseline and cannot perform a gesture.
export function padState(pad:Gamepad){
 return buttons.reduce<number>((mask,index)=>pad.buttons[index]?.pressed?mask|(1<<index):mask,0);
}
export function padEdge(previous:number|undefined,current:number){
 if(previous===undefined)return;
 return buttons.find(index=>(current&~previous)&(1<<index));
}

export function gesturePicker(host:Host){
 const {panel,body}=host;
 let active:HTMLElement|undefined;
 let padAction:((index:number)=>void)|undefined;
 const visible=()=>panel.open&&active?.isConnected;
 function show(fromChat=false){
  const owner=host.resident();
  if(!owner||panel.open&&!(fromChat&&body.querySelector('.nearby-chat')))return;
  const key='ih2:gesture:v1:'+owner;
  let favorite:Gesture='wave';
  try{favorite=greeting(localStorage.getItem(key));}catch{/* Optional preference. */}
  host.open();
  const root=document.createElement('section');
  root.className='gesture-picker';
  active=root;
  const hint=document.createElement('p'),status=document.createElement('p');
  const instructions='Choose a gesture to perform nearby. Your chat draft stays private.';
  const wait=document.createElement('p');
  wait.className='gesture-rest';
  status.setAttribute('role','status');
  const grid=document.createElement('div');
  grid.className='gesture-choices';
  const actions:HTMLButtonElement[]=[],stars:HTMLButtonElement[]=[];
  let selected=choices.indexOf(favorite),pending=false;
  function refreshCooldown(){
   if(!root.isConnected||!panel.open||active!==root)return;
   const ms=host.cooldown();
   wait.hidden=ms<=0;
   wait.textContent=ms>0?'Catching your breath · '+Math.ceil(ms/1000)+'s':'';
   hint.textContent=instructions;
   for(const action of actions)action.setAttribute('aria-disabled',String(pending||ms>0));
   if(ms>0)window.setTimeout(refreshCooldown,Math.min(1000,ms));
  }
  function mark(){
   stars.forEach((button,i)=>{
    const on=choices[i]===favorite;
    button.textContent=on?'★':'☆';
    button.setAttribute('aria-pressed',String(on));
   });
  }
  function choose(i:number){
   if(pending||host.resident()!==owner)return;
   const gesture=choices[i];
   try{localStorage.setItem(key,gesture);}
   catch{status.textContent='This browser could not save your favorite.';return;}
   favorite=gesture;mark();
   status.textContent=gestureLabels[gesture].button+' will be selected next time.';
  }
  function focus(i:number){
   selected=(i+choices.length)%choices.length;
   const action=actions[selected];
   action.focus({preventScroll:true});
   action.scrollIntoView({block:'nearest'});
  }
  for(const [i,gesture] of choices.entries()){
   const group=document.createElement('div');
   const label=gestureLabels[gesture].button;
   const action=document.createElement('button'),star=document.createElement('button');
   action.type=star.type='button';
   action.append(host.preview(gesture),document.createTextNode(label));
   action.onfocus=star.onfocus=()=>{selected=i;};
   action.onclick=async()=>{
    if(pending||host.resident()!==owner||!root.isConnected||host.cooldown()>0)return;
    pending=true;status.textContent='Checking who’s nearby…';
    for(const item of actions)item.setAttribute('aria-disabled','true');
    try{await host.perform(gesture);}
    catch(error){status.textContent=error instanceof Error?error.message:'Nobody heard that one.';}
    finally{pending=false;for(const item of actions)item.removeAttribute('aria-disabled');}
   };
   star.setAttribute('aria-label','Favorite '+label);
   star.onclick=()=>choose(i);
   actions.push(action);stars.push(star);
   group.append(action,star);grid.append(group);
  }
  const keys=document.createElement('p');
  keys.className='gesture-keys';
  keys.textContent='G or Y to open · ← → to choose · Enter or A to perform · Star or X to favorite · Esc or B to close';
  root.append(hint,wait,grid,keys,status);
  body.append(root);refreshCooldown();mark();focus(selected);
  root.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();focus(selected+(e.key==='ArrowLeft'?-1:1));
   }else if(e.code==='KeyX'&&!e.repeat){e.preventDefault();choose(selected);}
  };
  padAction=index=>{
   if(index===1){host.close();return;}
   if(pending)return;
   if(index===14||index===15)focus(selected+(index===14?-1:1));
   if(index===2)choose(selected);
   if(index===0)actions[selected].click();
  };
 }
 document.addEventListener('keydown',e=>{
  if(e.code!=='KeyG'||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||panel.open)return;
  if(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable],dialog'))return;
  if(host.resident()){e.preventDefault();show();}
 });
 panel.addEventListener('close',()=>{if(!panel.open){active=undefined;padAction=undefined;}});
 let timer=0;
 const previous=new Map<number,number>();
 function poll(){
  timer=0;
  if(document.hidden||!document.hasFocus()){previous.clear();return;}
  let pads:readonly (Gamepad|null)[];
  try{pads=navigator.getGamepads();}catch{return;}
  let connected=false,handled=false;
  for(const pad of pads){
   if(!pad?.connected||pad.mapping!=='standard')continue;
   connected=true;
   const state=padState(pad),edge=padEdge(previous.get(pad.index),state);
   previous.set(pad.index,state);
   if(handled||edge===undefined)continue;
   handled=true;
   if(visible())padAction?.(edge);
   else if(edge===3&&!panel.open)show();
  }
  if(connected)timer=window.setTimeout(poll,40);
 }
 function resume(){if(!timer)poll();}
 window.addEventListener('gamepadconnected',()=>{previous.clear();resume();});
 window.addEventListener('gamepaddisconnected',e=>previous.delete(e.gamepad.index));
 window.addEventListener('blur',()=>previous.clear());
 window.addEventListener('focus',resume);
 document.addEventListener('visibilitychange',()=>{previous.clear();resume();});
 resume();
 return ()=>show(true);
}
