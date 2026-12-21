// Node-only control integration. The Phaser camera is an identity transform and
// no pixels are rendered. Real browser verification lives in tools/briar/browser.mjs.
import {test} from 'node:test';
import * as modules from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {counterSteps} from '../src/game/briar-hollow.ts';
import {TILE} from '../src/game/world.ts';

class Element {
 children=[];hidden=false;open=false;isConnected=true;dataset={};attributes={};style={setProperty(){}};
 events=new Map();
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 addEventListener(name,fn){this.events.set(name,fn);}
 fire(name,event){this.events.get(name)?.({preventDefault(){},...event});}
 setAttribute(k,v){this.attributes[k]=v;}
 toggleAttribute(k,v){if(v)this.attributes[k]='';else delete this.attributes[k];}
 getAttribute(k){return this.attributes[k];}
 focus(){document.activeElement=this;}
 blur(){document.activeElement=null;}
 click(){if(!this.disabled&&!this.hidden)this.onclick?.();}
 showModal(){this.open=true;}
 close(){this.open=false;this.onclose?.();}
 closest(){return null;}
 querySelector(k){return k==='canvas'?canvas:null;}
 remove(){this.isConnected=false;}
 setPointerCapture(){}
 width=448;height=464;clientWidth=448;clientHeight=464;
 getBoundingClientRect(){return {width:this.width,height:this.height,top:0,left:0};}
}
class Button extends Element{}
const canvas=new Element(),panel=new Element();
const controls=new Map();
const markup=readFileSync(new URL('../tools/briar/play.html',import.meta.url),'utf8');
for(const [tag,name] of markup.matchAll(/<\w+ [^>]*?id="([^"]+)"[^>]*>/g)){
 const node=tag.startsWith('<button')?new Button():new Element();
 node.hidden=tag.includes(' hidden');
 controls.set(name,node);
}
const get=name=>{assert.ok(controls.has(name),name);return controls.get(name);};
const actor={visible:true,setVisible(v){this.visible=v;return this;},setOrigin(){return this;},setScale(){return this;},setFrame(){return this;},setPosition(){return this;},setDepth(){return this;}};
let scene,snapshot,showSteps,motion;
const scenery=new Proxy({}, {get(){return ()=>scenery;}});
let layer=0;
let wakeLines=0;
const wake={visible:false,setVisible(v){this.visible=v;return this;},clear(){return this;},
 setPosition(){return this;},setDepth(){return this;},setRotation(){return this;},setAlpha(){return this;},
 lineStyle(){return this;},lineBetween(){wakeLines++;return this;},fillStyle(){return this;},fillCircle(){return this;}};
class Scene{
 game={canvas};scale={on(){}};textures={addSpriteSheet(){}};add={image:()=>actor,graphics:()=>layer++===1?wake:scenery};
 cameras={main:{width:448,height:464,setZoom(){return this;},centerOn(){},getWorldPoint:(x,y)=>({x,y})}};
}
const phaser={Scene,Math:{Clamp:(n,lo,hi)=>Math.max(lo,Math.min(hi,n))},Scale:{},
 Game:class{constructor(opts){scene=new opts.scene();scene.create();}}};
const tap=({x,y})=>{
 const event={clientX:(x+.5)*TILE,clientY:(y+.5)*TILE,pointerId:1,pointerType:'touch',isPrimary:true,button:0,timeStamp:5};
 canvas.fire('pointerdown',event);canvas.fire('pointerup',{...event,timeStamp:45});
};
test('Solo controls complete four rounds across pause, slow motion, healing and testimony',{skip:!modules.registerHooks},async()=>{
 const sources=[],volumes=[];
 class AudioContext{
  currentTime=0;sampleRate=22050;
  async resume(){}
  createBuffer(_,size){return {getChannelData:()=>new Float32Array(size)};}
  createGain(){return {context:this,connect(){},gain:{cancelScheduledValues(){},setTargetAtTime(level){volumes.push(level);}}};}
  createBufferSource(){return {connect(){},start(){sources.push(!!this.loop);}};}
 }
 let connected=true,buttons=[],axes=[0,0];
 const navigator={getGamepads:()=>connected?[{connected:true,index:0,mapping:'standard',axes,
  buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i)}))}]:[]};
 const fakeDocument=Object.assign(new Element(),{hasFocus:()=>true,getElementById:get,querySelector:()=>panel,
  elementFromPoint:()=>canvas,createElement:tag=>tag==='button'?new Button():tag==='canvas'?{
   getContext:()=>new Proxy({},{get:()=>()=>{}}),toDataURL:()=>'data:image/png;base64,fixture',
  }:new Element()});
 const original=new Map();
 for(const [key,value] of Object.entries({navigator,AudioContext,HTMLElement:Element,HTMLButtonElement:Button,window:new Element(),document:fakeDocument,
   matchMedia:()=>({matches:false}),TRAVELER:'fixture',ResizeObserver:class{observe(){}},Image:class{set src(_){this.onload();}},
   testPhaser:phaser,testArt:class{paint(view,_at,_dt,_reduced,_print,steps){snapshot=view;showSteps=steps;motion=_reduced;}}})){
  original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
  Object.defineProperty(globalThis,key,{configurable:true,value});
 }
 const hooks=modules.registerHooks({resolve(specifier,context,next){
  const source=specifier==='phaser'?'export default globalThis.testPhaser':
   specifier.endsWith('/BriarHollowArt.ts')?'export const BriarHollowArt=globalThis.testArt':null;
  return source?{shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent(source)}:next(specifier,context);
 }});
 try{
  await import('../tools/briar/play.ts');
  const tick=async()=>{scene.update(0,40);await Promise.resolve();};
  await tick();
  assert.equal(sources.length,0);
  const mouse=(type,x,buttons)=>canvas.fire(type,{pointerType:'mouse',pointerId:2,button:0,buttons,clientX:x,clientY:400,timeStamp:1});
  const startX=snapshot.field.player.x;
  mouse('pointerdown',250,1);mouse('pointermove',240,1);
  await tick();
  assert.ok(snapshot.field.player.x<startX);
  mouse('pointerup',240,0);
  const planted=snapshot.field.player;
  await tick();
  assert.deepEqual(snapshot.field.player,planted);
  mouse('pointerdown',450,1);mouse('pointerup',450,0);
  await tick();
  assert.ok(snapshot.field.player.x>planted.x);
  get('menu').click();
  get('rushSample').click();
  assert.match(get('sampleStatus').textContent,/Sound on/);
  assert.equal(sources.length,0);
  await get('master').onclick();
  assert.equal(get('sound').getAttribute('aria-pressed'),'true');
  get('resume').click();
  assert.deepEqual(sources,[true,true,false]);
  get('menu').click();
  assert.deepEqual(volumes.slice(-2),[0,0]);
  const volume=(id,value)=>{const slider=get(id+'Volume');slider.valueAsNumber=value;slider.oninput();};
  volume('fx',0);
  get('listen').click();
  assert.match(get('ear').textContent,/Raise Effects/);
  get('sweepSample').click();
  assert.match(get('sampleStatus').textContent,/Raise Effects/);
  assert.equal(sources.length,3);
  volume('fx',50);
  assert.equal(volumes.at(-1),.25);
  get('sweepSample').click();
  get('rushSample').click();
  assert.equal(sources.length,5);
  get('openSample').click();
  assert.match(get('sampleStatus').textContent,/counter/);
  assert.equal(sources.length,6);
  get('listen').click();get('listen').click();
  assert.equal(sources.length,8);
  get('answerRush').click();
  assert.equal(get('answers').hidden,true);
  assert.match(get('ear').textContent,/Streak/);
  assert.equal(document.activeElement,get('listen'));
  get('motion').click();
  volume('song',0);
  assert.equal(get('songLevel').textContent,'0%');
  document.body=new Element('body');
  for(const [jump,dest] of [['to-school','rush'],['to-audio','master'],['to-input','pad-toggle'],
    ['to-modes','audit'],['to-court','court'],['to-solo','bear'],['to-list','to-school']]){
   get(dest).scrollIntoView=()=>{};
   get(jump).click();
   assert.equal(document.activeElement,get(dest));
   assert.equal(panel.open,true);
  }
  get('quiz').scrollIntoView=()=>{};
  const parked=structuredClone(snapshot.field);
  for(let q=0;q<4;q++){
   get('quiz').click();
   for(let i=0;i<80&&!panel.open;i++)await tick();
   assert.equal(panel.open,true);
   assert.equal(document.activeElement,get('quiz'));
   assert.match(get('marks').textContent,new RegExp('0/'+(q+1)+' clear'));
  }
  assert.match(get('marks').textContent,/Best at full speed/);
  get('resume').click();await tick();
  assert.equal(snapshot.field.health,parked.health);
  assert.equal(motion,true);
  get('motion').click();
  get('menu').click();
  const before=snapshot.serverAt;
  await tick();
  assert.equal(snapshot.serverAt,before);
  get('slow').click();
  get('circuit').click();
  await tick();
  assert.equal(snapshot.serverAt-before,28);
  const [hit,eat]=get('briar-controls').children[1].children;
  for(let round=0;round<4;round++){
   tap({x:12.5,y:10});
   let last=0,skip=round===0;
   for(let n=0;n<800&&get('next').hidden;n++){
    await tick();
    const {foe,health}=snapshot.field;
    if(health===4&&!eat.disabled)eat.click();
    if(foe.warning&&foe.until!==last){
     last=foe.until;
     if(skip)skip=false;
     else tap(counterSteps(foe.warning)[0]);
    }
    if(foe.phase==='opening'&&!hit.disabled)hit.click();
   }
   assert.equal(get('next').hidden,false,get('feedback').textContent);
   assert.equal(snapshot.field.foe.phase,'cleared');
   assert.equal(snapshot.field.snack,false);
   get('next').click();
   assert.equal(panel.open,true);
   assert.equal(get('rounds').hidden,false);
   assert.equal(get('press').hidden,false);
   assert.equal(get('keepPrint').href,get('souvenir').src);
   assert.match(get('souvenir').alt,/HP left/);
   assert.equal(get('recap').textContent.split('\n').length,round+1);
   assert.match(get('score').textContent,round?/Untouched/:/scratch/);
   if(!round){
    get('testimony').children[0].children[2].children[1].click();
    assert.equal(get('replies').children.length,3);
    assert.match(get('replies').children[2].textContent,/waltz/);
    assert.match(get('postscript').textContent,/two-step/);
   }
   if(round<3){
    assert.equal(get('continue').hidden,false);
    get('continue').click();
    await tick();
    assert.equal(get('next').hidden,true);
   }
  }
  assert.equal(sources.filter(Boolean).length,2);
  assert.ok(sources.filter(v=>!v).length>16);
  assert.match(get('challenge').textContent,/Circuit won/);
  assert.match(get('postscript').textContent,/sense of rhythm/);
  assert.equal(get('hearing').hidden,true);
  assert.match(get('ribbonCount').textContent,/4\/8/);
  assert.equal(get('ribbonList').children.length,8);
  assert.equal(get('continue').hidden,true);
  get('bare').click();
  await tick();
  assert.equal(showSteps,false);
  assert.equal(snapshot.field.health,2);
  assert.equal(snapshot.field.snack,false);
  tap({x:12.5,y:10});
  for(let i=0;i<300&&get('next').hidden;i++)await tick();
  assert.equal(snapshot.field.health,0);
  get('next').click();
  assert.match(get('challenge').textContent,/Out on round 1/);
  assert.equal(get('earned').hidden,true);
  assert.match(get('ribbonCount').textContent,/4\/8/);
  assert.equal(get('continue').hidden,true);
  assert.equal(document.activeElement,get('replay'));
  assert.equal(get('replay').textContent,'Retry · Bare paws');
  assert.match(get('instant').textContent,/Impact/);
  get('jump-frame').click();
  assert.equal(document.activeElement,get('scrub'));
  assert.match(get('instant').textContent,/ms to impact/);
  assert.equal(snapshot.field.health,0);
  get('replay').click();
  await tick();
  assert.equal(snapshot.field.health,2);
  assert.equal(showSteps,false);
  get('menu').click();
  assert.equal(document.activeElement,get('resume'));
  assert.equal(get('score').textContent,'');
  get('bear').click();
  await tick();
  assert.equal(showSteps,true);
  assert.equal(snapshot.field.health,6);
  const step=get('briar-controls').children[1].children[2];
  get('menu').click();
  get('pad-toggle').click();
  get('pad-swap').click();assert.equal(get('pad-swap').textContent,'Swap Hit and Step · On');
  get('land').click();assert.equal(get('land').textContent,'Step preview · On');
  panel.querySelectorAll=()=>[get('resume'),get('bear')];
  get('resume').getClientRects=get('bear').getClientRects=()=>[{}];
  get('resume').scrollIntoView=get('bear').scrollIntoView=()=>{};
  buttons=[0];await tick();assert.equal(panel.open,true);
  buttons=[];await tick();
  buttons=[13];await tick();
  assert.equal(document.activeElement,get('bear'));
  buttons=[0];await tick();assert.equal(panel.open,false);
  buttons=[];await tick();
  const initial=snapshot.field.player.x;
  axes=[-.7,0];await tick();assert.ok(snapshot.field.player.x<initial);
  connected=false;await tick();assert.equal(panel.open,true);
  assert.equal(get('pad-toggle').textContent,'Controller · Waiting');
  get('pad-toggle').click();get('bear').click();await tick();
  const savedSolo=structuredClone(snapshot.field);
  get('menu').click();
  get('court').click();
  for(let seat=1;seat<=2;seat++){
   await tick();
   assert.match(get('pace').textContent,new RegExp('Player '+seat));
   assert.equal(snapshot.field.health,6);
   tap({x:12.5,y:10});
   for(let n=0;n<600&&get('next').hidden;n++)await tick();
   assert.equal(snapshot.field.health,0);
   assert.equal(actor.visible,false);
   assert.equal(get('next').textContent,seat===1?'Pass to Player 2':'See verdict');
   get('next').click();
   assert.equal(get('court-sheet').hidden,false);
   assert.equal(document.activeElement,get('court-next'));
   if(seat===1)get('court-next').click();
  }
  assert.match(get('court-board').textContent,/^Draw/);
  get('court-next').click();
  await tick();
  assert.match(get('pace').textContent,/Player 1/);
  get('menu').click();
  assert.equal(get('court-next').hidden,true);
  get('court-leave').click();
  await tick();
  assert.deepEqual(snapshot.field.player,savedSolo.player);
  assert.equal(actor.visible,true);
  assert.equal(snapshot.field.health,savedSolo.health);
  get('menu').click();
  assert.equal(get('court-sheet').hidden,true);
  assert.match(get('ribbonCount').textContent,/4\/8/);
  get('resume').click();
  const start=snapshot.field.player;
  window.fire('keydown',{code:'KeyQ',key:'q',target:canvas});
  await tick();
  assert.ok(snapshot.field.player.x>start.x);
  assert.ok(step.disabled&&wakeLines>0);
  for(let n=0;n<50;n++)await tick();
  assert.equal(wake.visible,false);
  assert.equal(step.disabled,false);
  canvas.fire('pointerdown',{clientX:300,clientY:300,pointerId:5,pointerType:'touch',isPrimary:true,button:0,timeStamp:1});
  canvas.fire('pointermove',{clientX:250,clientY:300,pointerId:5,pointerType:'touch',isPrimary:true,buttons:1,timeStamp:30});
  const right=snapshot.field.player.x;
  step.fire('pointerdown',{pointerType:'touch',isPrimary:false,pointerId:6});
  await tick();
  assert.ok(snapshot.field.player.x<right&&step.disabled);
  get('menu').click();
  get('prev-file').click();
  assert.match(get('file-title').textContent,/6.6/);
  get('next-file').click();
  get('take-file').click();await tick();
  tap({x:12.5,y:10});
  for(let n=0;n<600&&get('next').hidden;n++)await tick();
  get('next').click();
  assert.match(get('result').textContent,/adjourned/);
  assert.equal(get('casebook').open,true);
  assert.equal(get('replay').textContent,'Retry case 1');
  get('replay').click();await tick();
  assert.equal(snapshot.field.health,6);
  get('menu').click();
  get('day-start').click();await tick();
  for(let i=0;i<7;i++){
   tap({x:12.5,y:10});
   for(let n=0;n<600&&get('next').hidden;n++)await tick();
   get('next').click();
   assert.equal(get('day-slip').hidden,false);
   assert.equal(get('day-slots').children.length,6);
   assert.equal(get('day-score').textContent,'Court Day · 0/18');
   assert.equal(get('day-retry').hidden,i!==0);
   if(i===6)break;
   get(i===0?'day-retry':'day-next').click();await tick();
  }
  assert.equal(get('day-next').hidden,true);
  assert.equal(get('day-start').hidden,false);
 }finally{
  hooks.deregister();
  for(const [key,value] of original)if(value)Object.defineProperty(globalThis,key,value);else delete globalThis[key];
 }
});
