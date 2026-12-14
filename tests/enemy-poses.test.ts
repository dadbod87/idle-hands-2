import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {paintCollector} from '../src/phaser/Collector.ts';
import {paintBailiff} from '../src/phaser/Bailiff.ts';
import {paintMossward} from '../src/phaser/Mossward.ts';

// Probe the original drawing commands, including the outer edges of ellipses
// and strokes. A stationary player must still be able to distinguish poses.
function outline(draw:(g:Phaser.GameObjects.Graphics)=>void,feet?:number[]){
 const x:number[]=[],y:number[]=[];
 const point=(u:number,v:number,rx=0,ry=rx)=>{if(v>=0)feet?.push(u);x.push(u-rx,u+rx);y.push(v-ry,v+ry);return g;};
 let radius=0;
 const g={
  fillStyle(){return g;},lineStyle(width:number){radius=width/2;return g;},
  beginPath(){return g;},closePath(){return g;},fillPath(){return g;},
  moveTo(u:number,v:number){return point(u,v);},lineTo(u:number,v:number){return point(u,v);},
  fillEllipse(u:number,v:number,w:number,h:number){return point(u,v,w/2,h/2);},
  lineBetween(u:number,v:number,a:number,b:number){point(u,v,radius);return point(a,b,radius);},
 };
 draw(g as unknown as Phaser.GameObjects.Graphics);
 assert.ok(x.length&&x.every(Number.isFinite)&&y.every(Number.isFinite));
 return {left:Math.min(...x),right:Math.max(...x),top:Math.min(...y),bottom:Math.max(...y)};
}

test('the raised paw and fanned leaves read without animation and leave their health bars clear',()=>{
 for(const facing of [-1,0,1]){
  const rush=outline(g=>paintBailiff(g,'warning',0,facing,false));
  const sweep=outline(g=>paintBailiff(g,'warning',0,facing,true));
  const wide=outline(g=>paintMossward(g,'warning',0,facing));
  const rest=outline(g=>paintMossward(g,'opening',0,facing));
  assert.ok(sweep.right-sweep.left>rush.right-rush.left);
  assert.ok(wide.left<rest.left&&wide.right>rest.right&&wide.top<rest.top);
  for(const box of [sweep,rush,wide,rest,outline(g=>paintBailiff(g,'patrol',0,facing))]){
   assert.ok(box.top>-48&&box.bottom<=12,JSON.stringify(box));
  }
 }
});

test('pressure has two visible side vents beyond a centered traveler, and an exposed core sits lower',()=>{
 const burst=outline(g=>paintCollector(g,'pressure',1));
 const open=outline(g=>paintCollector(g,'open',1));
 assert.ok(burst.left<-60&&burst.right>60&&burst.top<open.top);
 for(const facing of [-1,1]){
  const rush=outline(g=>paintCollector(g,'lunge',facing));
  assert.ok(rush.left>burst.left&&rush.right<burst.right);
  for(const box of [rush,burst,open])assert.ok(box.top>-87&&box.bottom<=8,JSON.stringify(box));
 }
});

test('Bailiff keeps a high paw and planted feet through the swing and paperwork',()=>{
 for(const look of [-1,0,1]){
  for(let i=0;i<=6;i++){
   const sweep=outline(g=>paintBailiff(g,'warning',0,look,true,i));
   const rush=outline(g=>paintBailiff(g,'warning',0,look,false,i));
   assert.ok(sweep.right-sweep.left>rush.right-rush.left);
   for(const b of [sweep,rush,outline(g=>paintBailiff(g,'cleared',0,0,false,i))]){
    assert.ok(b.top>-48&&b.bottom<=12,JSON.stringify(b));
   }
  }
 }
});

import {mosswardBeat} from '../src/art/hollow-motion.ts';
test('the seven Mossward sweep poses keep a readable fan and planted feet until impact',()=>{
 const beats=new Set<number>();
 for(let left=1620;left>0;left--){
  beats.add(mosswardBeat('warning',left,false));
  assert.equal(mosswardBeat('warning',left,true),0);
  assert.equal(mosswardBeat('opening',left,false),0);
 }
 assert.deepEqual([...beats],[1,2,3,4,5,6,7]);
 assert.equal(mosswardBeat('warning',0,false),0);
 for(const look of [-1,0,1]){
  const rest=outline(g=>paintMossward(g,'opening',0,look));
  const still=outline(g=>paintMossward(g,'warning',0,look));
  for(const beat of beats){
   const fan=outline(g=>paintMossward(g,'warning',0,look,beat));
   assert.ok(fan.top>-48&&fan.top<rest.top&&fan.bottom===still.bottom);
   assert.ok(fan.left<rest.left&&fan.right>rest.right);
  }
 }
});

test('the Collector plants its leading foot into either lunge',()=>{
 for(const facing of [-1,1]){
  const feet:number[]=[];
  outline(g=>paintCollector(g,'lunge',facing),feet);
  const forward=feet.map(u=>u*facing);
  assert.ok(Math.max(...forward)>-Math.min(...forward)+4);
  assert.ok(Math.min(...forward)<0);
 }
});
