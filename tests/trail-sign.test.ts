import {test} from 'node:test';
import assert from 'node:assert/strict';
import {orchardTagPose} from '../src/phaser/OrchardTag.ts';
import {fitTrailSign,signVisibility,townLettering} from '../src/phaser/Wayplate.ts';

test('Inkwood labels and their seals stay whole at either edge as the camera moves',()=>{
 for(const w of [75,111,143])for(const seal of [false,true]){
  for(const width of [290,320,390,844,1400]){
   const left=34.75,right=left+width;
   for(let x=10;x<right+25;x+=.5){
    const {center,alpha}=fitTrailSign(x,w,left,right,seal);
    assert.ok(center-w/2>=left+6);
    assert.ok(center+w/2<=right-(seal?15:6));
    if(x<=left-8||x>=right+8)assert.equal(alpha,0);
    if(x>=left+8&&x<=right-8)assert.equal(alpha,1);
    if(x>=left+90&&x<=right-90)assert.equal(center,Math.round(x));
   }
  }
 }
 assert.equal(fitTrailSign(41,120,0,95,true).alpha,0);
 assert.equal(fitTrailSign(0,95,0,320,false).alpha,.5);
});

test('town signs clear the entire walker and recover on both sides without a stale fade',()=>{
 for(const w of [90,156]){
  for(const dy of [0,31,62]){
   assert.equal(signVisibility(0,dy,w,24),0);
   for(const dir of [-1,1]){
    assert.equal(signVisibility(dir*(w/2+23),dy,w,24),.5);
    assert.equal(signVisibility(dir*(w/2+30),dy,w,24),1);
   }
  }
  assert.equal(signVisibility(0,-40,w,24),1);
  assert.equal(signVisibility(0,102,w,24),1);
 }
});

test('harvest signs keep the whole label in frame and clear the resident and both vertical edges',()=>{
 for(const width of [320,540,667,1280]){
  const view={left:80,right:80+width,top:42,bottom:258};
  const pose=(x:number,y:number,feetX=0,feetY=0)=>orchardTagPose(x,y,210,26,view,feetX,feetY);
  for(let x=view.left-12;x<=view.right+12;x+=2){
   const {center,alpha}=pose(x,135);
   if(alpha){
    assert.ok(center-105>=view.left+9&&center+105<=view.right-9);
    assert.equal(pose(x,135,center,166).alpha,0);
   }
   for(const y of [42,50,60,240,253,258])assert.equal(pose(x,y).alpha,0);
  }
  assert.equal(pose(view.left,135).alpha,0);
  assert.equal(pose(view.left+width/2,135,view.left+width/2,99).alpha,1);
  assert.equal(pose(view.left-10,135).alpha,0);
  assert.equal(pose(view.right+10,135).alpha,0);
  assert.equal(pose(view.left+width/2,135).alpha,1);
 }
});

test('town lettering shares only painted glyphs across signs and returns',async()=>{
 const keys=new Set<string>();
 let draws=0,disposals=0,retypes=0;
 const scene={
  textures:{
   exists:(key:string)=>keys.has(key),
   createCanvas(key:string){
    keys.add(key);
    return {context:{drawImage(){draws++;}},refresh(){}};
   },
  },
  add:{
   text:()=>({canvas:{width:112,height:24},
    setVisible(v:boolean){assert.equal(v,false);return this;},
    setText(title:string){assert.equal(title,'Allotment');retypes++;},
    destroy(){disposals++;}}),
   image:(x:number,y:number,key:string)=>({x,y,key,alpha:1}),
  }
 } as unknown as Parameters<typeof townLettering>[0];
 const first=townLettering(scene,10,20,'Pine deadfall','landmark');
 first.alpha=0;
 for(let visit=0;visit<25;visit++){
  const second=townLettering(scene,30,40,'Pine deadfall','landmark');
  assert.notEqual(first,second);
  assert.deepEqual([second.x,second.y,second.alpha],[30,40,1]);
 }
 assert.deepEqual([keys.size,draws,disposals],[1,1,0]);
 townLettering(scene,10,20,'Pine deadfall','route');
 townLettering(scene,10,20,'Allotment','landmark');
 assert.deepEqual([keys.size,draws,disposals,retypes],[3,3,0,1]);
 await Promise.resolve();
 assert.equal(disposals,2);
 townLettering(scene,10,20,'Another visit','landmark');
 await Promise.resolve();
 assert.deepEqual([keys.size,draws,disposals,retypes],[4,4,3,1]);
});

test('the allotment directory fades outward signs before they overlap on a narrow screen',()=>{
 const row=[[532,86,12],[656,74,12],[784,106,18]];
 for(const width of [290,320,390,667,1280]){
  for(let left=0;left<900;left+=.5){
   let end=left;
   for(const [x,w,limit] of row){
    const {center,alpha}=fitTrailSign(x,w,left,left+width,false,limit);
    if(!alpha)continue;
    assert(center-w/2>end);
    end=center+w/2;
    assert(end<left+width);
   }
  }
 }
});

import {surveyTag} from '../src/phaser/GardenTrim.ts';
import type Phaser from 'phaser';
test('each resident sees only their own stake ribbon and punched tag, without layering repeated draws',()=>{
 const render=()=>{
  const calls:string[]=[];
  const ink=new Proxy({}, {get:(_target,name)=>()=>{calls.push(String(name));return ink;}});
  const scene={add:{graphics:()=>ink}} as unknown as Phaser.Scene;
  const draw=surveyTag(scene,{x:64,y:64,depth:64} as Phaser.GameObjects.Image);
  calls.length=0;
  return {draw,calls};
 };
 const a=render(),b=render();
 a.draw(true,false);b.draw(false,false);
 assert(a.calls.includes('fillPath'));assert.deepEqual(b.calls,[]);
 a.calls.length=0;
 a.draw(true,false);assert.deepEqual(a.calls,[]);
 a.draw(true,true);assert(a.calls.includes('strokeCircle'));assert.deepEqual(b.calls,[]);
 a.calls.length=0;
 a.draw(true,true);assert.deepEqual(a.calls,[]);
 a.draw(false,false);assert.deepEqual(a.calls,['clear']);
});
