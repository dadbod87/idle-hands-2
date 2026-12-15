import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const score=JSON.parse(readFileSync('public/audio/ferry/score.json'));
const code=readFileSync('public/audio/ferry/player.js','utf8').replace(/const dir=.*\nconst score=.*\n/,'');
class El{
 style={};dataset={};classList={add(){},remove(){}};childNodes=[];isConnected=true;
 setAttribute(){}
 append(...children){this.childNodes.push(...children);}
 replaceChildren(...children){this.childNodes=children;}
 after(node){this.controls=node;}
 closest(){return null;}
}
function visit(blocked,quiet=false,keys=['bell','wax']){
 const listeners={},played=[];
 const nodes=keys.map(key=>{
  const el=new El();el.dataset.spoken=key;el.textContent=score[key].map(t=>t.line).join(' ');el.append(el.textContent);return el;
 });
 nodes[0].nextElementSibling=nodes[1];
 let sound,frame;
 class Audio{
  constructor(){sound=this;this.currentTime=0;}
  addEventListener(){} pause(){} removeAttribute(){} load(){}
  play(){
   if(blocked){blocked=false;return Promise.reject({name:'NotAllowedError'});}
   played.push(this.src);return Promise.resolve();
  }
 }
 const document={documentElement:{hasAttribute:key=>quiet&&key==='data-reduce-motion'},getElementById:()=>null,head:new El(),body:new El(),hidden:false,createElement:()=>new El(),querySelectorAll:()=>nodes,
  addEventListener:(k,f)=>listeners[k]=f,dispatchEvent(){}};
 runInNewContext(code,{score,dir:'https://example.invalid/',URL,Audio,document,window:{addEventListener(){}},
  MutationObserver:class{observe(){}},CustomEvent:class{},matchMedia:()=>({matches:false}),requestAnimationFrame(f){frame=f;},cancelAnimationFrame(){}});
 return {tick:ms=>{sound.currentTime=ms/1000;frame();},played,listeners,nodes,sound,play:nodes[1].controls.childNodes[0]};
}
for(const blocked of [false,true])test('ferry gesture and fallback, playback blocked = '+blocked,async()=>{
 const {played,listeners,nodes,sound,play}=visit(blocked);
 assert.equal(played.length,0);
 assert.equal(listeners.pointerdown,undefined);
 listeners['ferry-begin']();
 await new Promise(resolve=>setImmediate(resolve));
 if(blocked){
  assert.equal(played.length,0);
  assert.equal(nodes[0].childNodes[0],nodes[0].textContent);
  play.onclick();
 }
 assert.equal(played.length,1);
 assert.match(play.textContent,/Pause/);
 for(let i=0;i<4;i++)sound.onended();
 assert.deepEqual(played.map(url=>url.split('/').at(-1)),['bell-0.mp3','bell-1.mp3','wax-0.mp3','wax-1.mp3']);
 assert.match(play.textContent,/Replay/);
});

test('the saved reduced motion setting keeps every caption visible without skipping narration',()=>{
 const {played,listeners,nodes,sound}=visit(false,true);
 listeners['ferry-begin']();
 for(const passage of nodes){
  const words=passage.childNodes[1].childNodes.filter(n=>typeof n!=='string');
  assert(words.length>2);
  assert(words.every(word=>word.style.visibility!=='hidden'));
 }
 for(let i=0;i<4;i++)sound.onended();
 assert.equal(played.length,4);
});

test('the opening blends adjacent words on media time and a paused frame cannot advance the line',()=>{
 const {listeners,nodes,tick,sound}=visit(false);
 listeners['ferry-begin']();
 const words=nodes[0].childNodes[1].childNodes.filter(n=>typeof n!=='string');
 const opacity=()=>words.map(token=>Number(token.style.opacity));
 tick(120);
 const [first,second,third]=opacity();
 assert.ok(first<1&&first>second&&second>0);
 assert.equal(third,0);
 tick(240);
 assert.equal(opacity()[0],1);
 assert.ok(opacity()[1]>.5&&opacity()[1]<.65);
 const still=opacity();
 tick(240);assert.deepEqual(opacity(),still);
 tick(1200);
 assert.equal(opacity()[2],1);
 assert.ok(opacity()[3]>opacity()[4]&&opacity()[4]>opacity()[5]&&opacity()[5]>0);
 sound.onended();
 assert.ok(opacity().slice(0,10).every(a=>a===1));
});

test('chapter narration fades on the same clock across clip boundaries and replay',()=>{
 const {nodes,play,tick,sound}=visit(false,false,['chapter0','chapter1']);
 play.onclick();
 const tokens=nodes[1].childNodes[1].childNodes.filter(n=>typeof n!=='string');
 const split=score.chapter1[0].times.length;
 tick(110);
 assert.equal(Number(tokens[0].style.opacity),.5);
 assert.equal(Number(tokens[split].style.opacity),0);
 sound.currentTime=0;
 sound.onended();
 assert.equal(Number(tokens[split-1].style.opacity),1);
 tick(110);
 assert.equal(Number(tokens[split].style.opacity),.5);
 tick(110);
 assert.equal(Number(tokens[split].style.opacity),.5);
 for(let i=1;i<score.chapter1.length;i++)sound.onended();
 assert.match(play.textContent,/Replay/);
 sound.currentTime=0;play.onclick();tick(110);
 assert.equal(Number(nodes[1].childNodes[1].childNodes[0].style.opacity),.5);
});
