import {ClearingPad} from '../game/controller.ts';
import type {Point} from '../game/world.ts';

const key='ih2:field-controller:v1';

// The world and the separate practice clearing share neutral gating, drift
// thresholds, slot selection and face button edges. A dialog owns its own
// controls. In particular Y and the gesture picker stay with nearby chat.
export function worldPad(actions:{
 allowed:()=>boolean;steer:()=>void;use:()=>void;hunt?:(button:number)=>boolean;
}){
 const pad=new ClearingPad();
 let enabled=false;
 let walking=false;
 try{enabled=localStorage.getItem(key)==='1';}catch{/* setting lasts for this page */}
 function reset(){
  walking=false;pad.reset();
 }
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',reset);
 window.addEventListener('gamepaddisconnected',()=>{pad.disconnect();reset();});
 function direction(blocked:boolean):Point|undefined{
  if(!enabled)return;
  if(blocked||document.hidden||!document.hasFocus()||!actions.allowed()||
     document.activeElement?.closest('input,textarea,select,[contenteditable],dialog,[data-ui-scroll]')){
   reset();return;
  }
  let pads:readonly (Gamepad|null)[];
  try{pads=navigator.getGamepads();}catch{reset();return;}
  const input=pad.read(pads);
  if(input.direction&&!walking)actions.steer();
  walking=!!input.direction;
  const hunt=input.button!==undefined&&actions.hunt?.(input.button);
  if(!hunt&&input.action==='strike')actions.use();
  return input.direction;
 }
 function mount(body:HTMLElement){
  if(typeof navigator.getGamepads!=='function')return;
  const button=document.createElement('button');
  button.id='guide-pad';button.type='button';
  button.setAttribute('aria-describedby','pad-help');
  const paint=()=>{
   button.setAttribute('aria-pressed',String(enabled));
   button.textContent='Controller walking · '+(enabled?'On':'Off');
  };
  button.onclick=()=>{
   enabled=!enabled;reset();paint();
   try{localStorage.setItem(key,enabled?'1':'0');}catch{/* session only */}
  };
  paint();
  const help=document.createElement('p');
  help.id='pad-help';
  help.textContent='Standard controller · Left stick or D-pad to walk. A or RB to inspect or hit in the ring. Once you join Stormhart, A casts Spark, LB casts Shelter and RB casts Echo. At the stump, put a crystal between you and the mole and press A or RB to stomp. At Moonpool, dodge with the stick. Run back onto gold or press A or RB to run there. Once per run, step toward a raised claw and press A or RB when its clasp opens. Use touch, keys or mouse for menus. Release the stick after closing one.';
  body.append(button,help);
 }
 return {direction,mount,reset};
}
