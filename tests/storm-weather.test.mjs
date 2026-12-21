import assert from 'node:assert/strict';
import {test} from 'node:test';
import {hartAnchor,meadowCue,meadowSignal,reflections,townLight,surfaceLight} from '../src/art/storm-weather.ts';
import {paintWater,paintStorm} from '../src/phaser/StormScenery.ts';
import {ABANDON,BEAT} from '../src/game/stormhart.ts';
import {COMMONS_PONDS} from '../src/game/town-expansion.ts';

test('weather stays per scene and reflections stay inside each pond',()=>{
 const scene={},outside={};
 townLight(scene,1,true);
 assert.equal(surfaceLight(outside).rain,false);
 for(const [x,y,w,h] of COMMONS_PONDS){
  for(let ms=0;ms<60000;ms+=100){
   const rows=reflections(ms,x,y,w,h,surfaceLight(scene));
   assert.equal(rows.length,12);
   for(const r of rows){
    assert(r.x>x*32&&r.x+r.width<(x+w)*32);
    assert(r.y>y*32&&r.y<(y+h)*32);
    assert(r.alpha>0&&r.alpha<1);
   }
  }
 }
 const trace=[];
 const ink=new Proxy({}, {get:(_,name)=>(...args)=>{assert(args.every(Number.isFinite));trace.push(name);return ink;}});
 paintWater(ink,700,0,scene);
 assert.equal(trace.length,0);
 paintWater(ink,700,3,scene);
 assert.equal(trace.filter(x=>x==='strokeEllipse').length,22);
 trace.length=0;
 paintWater(ink,700,1,outside);
 assert.equal(trace.filter(x=>x==='strokeEllipse').length,0);
 assert.equal(trace.filter(x=>x==='lineBetween').length,12);
 trace.length=0;
 paintStorm(ink,'none',0);assert.equal(trace.length,0);
 paintStorm(ink,'surge',0);assert.equal(trace.filter(x=>x==='lineBetween').length,49); // 24 fork segments and 25 rain streaks
 assert.equal(trace.filter(x=>x==='fillTriangle').length,5); // Five lit cairns
 trace.length=0;
 paintStorm(ink,'waiting',0);
 assert.equal(trace.filter(x=>x==='fillTriangle').length,5);
 assert.equal(trace.filter(x=>x==='lineBetween').length,0);
});
test('storm beacon warns one beat ahead, expires, and ignores older updates',()=>{
 const start=100_000;
 meadowSignal({clock:start,version:4,fight:{start,last:start},restUntil:0},0);
 assert.equal(meadowCue(0),'clear');
 assert.equal(meadowCue(BEAT),'warning');
 assert.equal(meadowCue(2*BEAT),'surge');
 assert.equal(meadowCue(3*BEAT),'clear');
 assert.equal(meadowCue(ABANDON),'waiting');
 meadowSignal({version:5,clock:start,restUntil:start+3000},0);
 meadowSignal({version:4,clock:start,restUntil:0},0);
 assert.equal(meadowCue(2999),'calm');
 assert.equal(meadowCue(3000),'waiting');
});

import {StormExchange} from '../src/phaser/StormExchange.ts';
import {castInMeadow} from '../src/art/storm-weather.ts';

test('distinct meadow casts, incoming numbers, reduced motion and lethal strikes',()=>{
 const trace=[],labels=[],player={x:5,y:9};
 const ink=new Proxy({}, {get:(_,key)=>()=>{trace.push(key);return ink}});
 const scene={add:{graphics:()=>ink,text(){
  const label={width:100,height:26,setDepth(){return this},setOrigin(){return this},setColor(){return this},setPosition(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));this.x=x;this.y=y;return this},
   setVisible(v){this.visible=v;return this},setText(t){this.text=t;return this}};
  labels.push(label);return label;
 }}};
 const effect=new StormExchange(scene);
 for(const [move,change,shape] of [['spark',-12,'lineBetween'],['echo',-6,'strokeEllipse'],['shelter',12,'fillEllipse']]){
  castInMeadow({move,change,dealt:4,start:0,won:false,surge:false});
  trace.length=0;
  effect.draw(player,true,hartAnchor(0),480);
  assert.ok(trace.includes(shape));
  assert.equal(labels[0].text,'−4');
  assert.equal(labels[1].visible,false);
  effect.draw(player,true,hartAnchor(0),1000);
  assert.ok(trace.includes('strokePath'));
  assert.equal(labels[1].text,change>0?'Blocked +12':'−'+Math.abs(change)+' HP');
  trace.length=0;
  effect.draw(player,false,hartAnchor(0),1100);
  assert.deepEqual(trace,['clear','clear']); // Foreground effects and ground marker.
  assert.equal(labels[1].visible,true);
  effect.draw(player,false,hartAnchor(0),1800);
  assert.ok(labels.every(l=>!l.visible));
 }
 castInMeadow({move:'shelter',change:12,dealt:7,start:0,won:false,surge:true});
 trace.length=0;
 effect.draw(player,true,hartAnchor(0),1050);
 assert(trace.includes('fillCircle'));
 assert.equal(labels[0].visible,false,'the return stroke is in flight');
 assert.equal(labels[1].text,'Blocked +12');
 trace.length=0;
 effect.draw(player,true,hartAnchor(0),1200);
 assert.equal(labels[0].visible,true);
 assert.equal(labels[0].text,'−7');
 assert.equal(trace.filter(item=>item==='lineBetween').length,8);
 castInMeadow({move:'spark',change:0,dealt:2,start:0,won:true,surge:false});
 effect.draw(player,true,hartAnchor(0),1000);
 assert.equal(labels[1].visible,false);
});

import {showMeadowLoot,meadowLoot} from '../src/art/storm-weather.ts';
test('personal drops wait for impact, display in reduced motion and clear automatically',()=>{
 const labels=[],trace=[];
 const ink=new Proxy({}, {get:(_,name)=>(...args)=>{assert(args.every(Number.isFinite));trace.push(name);return ink;}});
 const scene={add:{graphics:()=>ink,text(){
  const label={width:100,height:26,setDepth(){return this},setOrigin(){return this},setColor(){return this},setPosition(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));this.x=x;this.y=y;return this},
   setVisible(v){this.visible=v;return this},setText(t){this.text=t;return this}};
  labels.push(label);return label;
 }}};
 const effect=new StormExchange(scene),player={x:101,y:80};
 showMeadowLoot({start:5000,rare:true,seal:true});
 assert.equal(meadowLoot(5549),undefined);
 effect.draw(player,true,hartAnchor(0),5700);
 assert.ok(trace.includes('fillTriangle')&&trace.includes('strokeCircle'));
 effect.draw(player,false,hartAnchor(0),6700);
 assert.equal(labels[2].text,'Rare prism saved');
 assert.equal(labels[2].visible,true);
 effect.draw(player,false,hartAnchor(0),8350);
 assert.ok(labels.every(l=>!l.visible));
});

import {residentLabels} from '../src/art/resident-labels.ts';
import {MEADOW} from '../src/game/stormhart.ts';
test('a still Shelter counter leaves room for both nameplates and stays put when the hit expires',()=>{
 const ink=new Proxy({}, {get:()=>()=>ink});
 const labels=[];
 const scene={add:{graphics:()=>ink,text(){
  const label={width:0,height:26,setDepth(){return this},setOrigin(){return this},setColor(){return this},
   setPosition(x,y){this.x=x;this.y=y;return this},setVisible(v){this.visible=v;return this},
   setText(t){this.width=t.length*11;return this},
   getBounds(){return {left:this.x-this.width/2,right:this.x+this.width/2,top:this.y-13,bottom:this.y+13}}};
  labels.push(label);return label;
 }}};
 const effect=new StormExchange(scene);
 const player={x:MEADOW.point.x+.65,y:MEADOW.point.y};
 const x=(player.x+.5)*32,y=(player.y+.5)*32;
 castInMeadow({move:'shelter',change:12,dealt:7,start:10000,won:false,surge:true});
 for(const height of [200,640]){
  const camera={left:x-160,right:x+160,top:y-height/2,bottom:y+height/2};
  const hart=hartAnchor(camera.top);
  let last;
  for(const age of [1050,1460,1800]){
   effect.draw(player,false,hart,10000+age,camera);
   const boxes=[];
   effect.reserveCaptions(boxes);
   assert.equal(boxes.length,age===1050?2:age===1460?1:0);
   if(!boxes.length)continue;
   if(last)assert.deepEqual(boxes[0],last);
   last=boxes[0];
   if(height===200)assert.ok(last.right<=hart.x-86);
   else{assert.equal((last.left+last.right)/2,x);assert.ok(last.bottom<hart.y-125);}
   for(const box of boxes)assert.ok(box.left>=camera.left&&box.right<=camera.right&&box.top>=camera.top);
   const names=[{id:'self',x,y,width:36,height:21,priority:2},{id:'Hazel',x:x-66,y,width:40,height:21}];
   const placed=residentLabels(camera,{x,y},names,boxes);
   for(const name of names){
    const pos=placed.get(name.id);
    assert.ok(pos);
    for(const box of boxes)assert.ok(pos.y-name.height>=box.bottom+3||pos.y<=box.top-3||
     pos.x+name.width/2<=box.left-3||pos.x-name.width/2>=box.right+3);
   }
  }
 }
});

test('a private counter ring keeps nearby names off the dodge boundary until it clears',()=>{
 const ink=new Proxy({}, {get:()=>()=>ink});
 const label={visible:false,setOrigin(){return this},setDepth(){return this},setVisible(v){this.visible=v;return this}};
 const exchange=new StormExchange({add:{graphics:()=>ink,text:()=>({...label})}});
 const mark=MEADOW.point,now=150000,x=(mark.x+.5)*32,y=(mark.y+.5)*32;
 meadowSignal({clock:now,version:10,fight:{start:now,last:now,hp:28,max:32,you:{mark}},restUntil:0},now);
 const boxes=[];
 exchange.draw(mark,false,hartAnchor(0),now);
 exchange.reserveCaptions(boxes);
 assert.equal(boxes.length,1);
 const [ring]=boxes;
 assert.ok(ring.left<x-32&&ring.right>x+32&&ring.top<y-32&&ring.bottom>y+32);
 const camera={left:x-160,right:x+160,top:y-195,bottom:y+195};
 const names=[{id:'self',x,y,width:36,height:21,priority:2},{id:'Hazel',x:x-20,y,width:40,height:21}];
 const placed=residentLabels(camera,{x,y},names,boxes);
 assert.equal(placed.size,2);
 for(const pos of placed.values())assert.ok(pos.y<ring.top||pos.y-21>ring.bottom);
 exchange.draw(mark,false,hartAnchor(0),now+ABANDON);
 const after=[];
 exchange.reserveCaptions(after);
 assert.deepEqual(after,[]);
});

import {currentCast} from '../src/art/storm-weather.ts';
test('a teammate’s victory retires the unfinished counter while a finishing strike survives a duplicate',()=>{
 const now=270000;
 const view={version:21,hunt:2,clock:now,restUntil:now+60000};
 meadowSignal({...view,version:20,restUntil:0,fight:{hp:5,max:41,start:now-15000,last:now}},now);
 const last={move:'echo',start:now,change:-6,dealt:2,won:false,surge:false};
 castInMeadow(last);
 assert.equal(currentCast(now+250).change,-6);
 meadowSignal({...view,version:19},now+300);
 assert.ok(currentCast(now+301));
 meadowSignal(view,now+350);
 assert.equal(currentCast(now+900),undefined);
 castInMeadow({...last,move:'spark',won:true,change:0,dealt:5,start:now+400});
 meadowSignal({...view,clock:now+410},now+410);
 assert.equal(currentCast(now+820).dealt,5);
 assert.equal(currentCast(now+2250),undefined);
});
