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
function visit(blocked){
 const listeners={},played=[];
 const nodes=['bell','wax'].map(key=>{
  const el=new El();el.dataset.spoken=key;el.textContent=score[key].map(t=>t.line).join(' ');el.append(el.textContent);return el;
 });
 nodes[0].nextElementSibling=nodes[1];
 let sound;
 class Audio{
  constructor(){sound=this;}
  addEventListener(){} pause(){} removeAttribute(){} load(){}
  play(){
   if(blocked){blocked=false;return Promise.reject({name:'NotAllowedError'});}
   played.push(this.src);return Promise.resolve();
  }
 }
 const document={head:new El(),body:new El(),hidden:false,createElement:()=>new El(),querySelectorAll:()=>nodes,
  addEventListener:(k,f)=>listeners[k]=f,dispatchEvent(){}};
 runInNewContext(code,{score,dir:'https://example.invalid/',URL,Audio,document,window:{addEventListener(){}},
  MutationObserver:class{observe(){}},CustomEvent:class{},matchMedia:()=>({matches:false}),requestAnimationFrame(){},cancelAnimationFrame(){}});
 return {played,listeners,nodes,sound,play:nodes[1].controls.childNodes[0]};
}
for(const blocked of [false,true])test('automatic ferry narration '+(blocked?'on first interaction':'on load'),async()=>{
 const {played,listeners,nodes,sound,play}=visit(blocked);
 await new Promise(resolve=>setImmediate(resolve));
 if(blocked){
  assert.equal(played.length,0);assert(play.hidden);
  assert.equal(nodes[0].childNodes[0],nodes[0].textContent);
  listeners.keydown();
 }
 assert.equal(played.length,1);
 assert(!play.hidden);assert.match(play.textContent,/Pause/);
 listeners.pointerdown();listeners.click();
 for(let i=0;i<4;i++)sound.onended();
 assert.deepEqual(played.map(url=>url.split('/').at(-1)),['bell-0.mp3','bell-1.mp3','wax-0.mp3','wax-1.mp3']);
 assert.match(play.textContent,/Replay/);
 listeners.click();assert.equal(played.length,4);
});
