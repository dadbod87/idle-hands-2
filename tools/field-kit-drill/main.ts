import {actInDrill,advanceDrill,DRILL_KITS,DRILL_MANA,DRILL_RADII,DRILL_WARDS,REPEATER,moveDrill,startDrill,type DrillKit,type DrillState} from '../../src/design/field-kit-drill.ts';

const get=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const yard=document.querySelector<HTMLElement>('.yard')!;
const kits=get('kits'),restart=get<HTMLButtonElement>('restart');
const controls={close:get<HTMLButtonElement>('close'),away:get<HTMLButtonElement>('away'),
 strike:get<HTMLButtonElement>('strike'),brace:get<HTMLButtonElement>('brace'),ward:get<HTMLButtonElement>('ward'),reload:get<HTMLButtonElement>('reload')};
const fighter=get('fighter'),danger=get('danger'),tell=get('tell'),target=get('enemy') as HTMLMeterElement,health=get('health') as HTMLMeterElement;
const result=get('result'),score=get('score'),reach=get('reach'),bolts=get('bolts'),mana=get('mana');
const kitButtons=new Map<DrillKit,HTMLButtonElement>(),steering=new Set<string>();
let kit:DrillKit='guard',state:DrillState=startDrill(kit),active=false,last=0,origin=0;

for(const name of Object.keys(DRILL_KITS) as DrillKit[]){
 const control=document.createElement('button');control.type='button';control.textContent=DRILL_KITS[name].name;
 if(name==='repeater'||name==='stormglass'){
  const art=document.createElement('img');art.src='./'+name+'.svg';art.alt='';art.className='drill-kit-art';control.prepend(art);
 }
 control.onclick=()=>{kit=name;active=false;state=startDrill(kit);steering.clear();render();};
 kitButtons.set(name,control);kits.append(control);
}

const position=(x:number)=>19+14*x;
const elapsed=()=>performance.now()-origin;
const count=(amount:number,name:string)=>amount+' '+name+(amount===1?'':'s');
function render(){
 for(const [name,control] of kitButtons)control.setAttribute('aria-pressed',String(name===kit));
 const done=!state.hp||!state.enemy;
 restart.textContent=active&&!done?'Restart drill':'Start drill';
 for(const control of [controls.close,controls.away,controls.strike,controls.brace])control.disabled=!active||done;
 const ward=DRILL_WARDS[kit],wardReady=!!ward&&state.wardUntil>state.at;
 controls.ward.hidden=mana.hidden=!ward;
 controls.ward.disabled=!active||done||!ward||wardReady||state.mana<ward.cost;
 if(ward){
  if(controls.ward.textContent!==ward.name)controls.ward.textContent=ward.name;
  controls.ward.title=ward.pressureOnly?'Spend 2 Mana just before a pressure ring.':'Spend 1 Mana to soften the next hit.';
  const status=state.mana+' / '+DRILL_MANA+' Mana'+(wardReady?' · '+ward.name+' ready':'');
  if(mana.textContent!==status)mana.textContent=status;
 }
 fighter.toggleAttribute('data-warded',active&&!done&&wardReady);
 controls.reload.hidden=bolts.hidden=kit!=='repeater';
 controls.reload.disabled=!active||done||!!state.reloadAt||state.bolts===REPEATER.bolts;
 const reloadLabel=state.reloadAt?'Reloading…':'Reload';
 if(controls.reload.textContent!==reloadLabel)controls.reload.textContent=reloadLabel;
 if(!bolts.hidden){
  const amount=state.bolts+' / '+REPEATER.bolts+' bolts';
  if(bolts.textContent!==amount)bolts.textContent=amount;
 }
 yard.dataset.phase=active&&!done?state.phase:'ready';
 yard.dataset.kit=state.kit;
 fighter.style.left=position(state.x)+'%';
 fighter.toggleAttribute('data-braced',active&&state.braceUntil>state.at);
 fighter.toggleAttribute('data-attack',active&&state.strikeReady-state.at>DRILL_KITS[state.kit].recoveryMs-170);
 danger.style.width=(14*(state.phase==='pressure'?DRILL_RADII.pressure:DRILL_RADII.charge)+13)+'%';
 health.value=state.hp;health.setAttribute('aria-valuetext',state.hp+' of 6 health');
 target.value=state.enemy;target.setAttribute('aria-valuetext',state.enemy+' of 12 target health');
 const phase=!active?'Ready':done?state.enemy?'Attempt complete':'Target cleared':
  {approach:'Watch the target',charge:'Charge · brace or step away',pressure:'Pressure ring · step away',opening:'Opening · strike'}[state.phase];
 const text=tell.querySelector('strong')!,timer=tell.querySelector('small')!;
 if(text.textContent!==phase)text.textContent=phase;
 const time=active&&!done&&state.phase!=='approach'?(Math.ceil(Math.max(0,state.until-state.at)/100)/10).toFixed(1)+'s':'';
 if(timer.textContent!==time)timer.textContent=time;
 reach.hidden=state.kit!=='pike';
 if(!reach.hidden){
  const pike=DRILL_KITS.pike;
  const band=state.x<pike.minReach?'Step back':state.x>pike.reach?'Move closer':'In thrust range';
  if(reach.textContent!==band)reach.textContent=band;
 }
 const message=done?phase:state.note;
 if(result.textContent!==message)result.textContent=message;
 const tally=[count(state.blocks,'block'),count(state.dodges,'dodge'),count(state.counters,'counter')].join(' · ');
 if(score.textContent!==tally)score.textContent=tally;
}
function act(action:'strike'|'brace'|'reload'|'ward'){
 if(!active)return;
 state=actInDrill(state,action,elapsed());render();
}
restart.onclick=()=>{
 active=true;state=startDrill(kit);steering.clear();origin=performance.now();last=0;render();yard.focus({preventScroll:true});
};
controls.strike.onclick=()=>act('strike');
controls.brace.onclick=()=>act('brace');
controls.reload.onclick=()=>act('reload');
controls.ward.onclick=()=>act('ward');
for(const move of ['close','away'] as const){
 const control=controls[move];
 control.onpointerdown=event=>{control.setPointerCapture(event.pointerId);steering.add(move);};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(name,()=>steering.delete(move));
 control.onclick=()=>{if(active){state=moveDrill(state,move==='close'?-.35:.35);render();}};
}
window.addEventListener('blur',()=>steering.clear());
window.addEventListener('keydown',event=>{
 if(!active||event.target instanceof HTMLButtonElement&&event.code==='Space')return;
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
  event.preventDefault();steering.add(event.key==='ArrowLeft'?'left':'right');
 }else if(event.code==='Space'||event.key.toLowerCase()==='b'){
  event.preventDefault();if(!event.repeat)act(event.code==='Space'?'strike':'brace');
 }else if(DRILL_WARDS[kit]&&event.key.toLowerCase()==='g'){
  event.preventDefault();if(!event.repeat)act('ward');
 }else if(kit==='repeater'&&event.key.toLowerCase()==='r'){
  event.preventDefault();if(!event.repeat)act('reload');
 }
});
window.addEventListener('keyup',event=>{
 if(event.key==='ArrowLeft'||event.key==='ArrowRight')steering.delete(event.key==='ArrowLeft'?'left':'right');
});
function frame(){
 requestAnimationFrame(frame);
 if(!active||!state.hp||!state.enemy||document.hidden)return;
 const now=elapsed();
 const dx=(Number(steering.has('away')||steering.has('right'))-Number(steering.has('close')||steering.has('left')))*Math.min(now-last,34)*.004;
 last=now;
 state=advanceDrill(moveDrill(state,dx),now);
 render();
}
render();
requestAnimationFrame(frame);
