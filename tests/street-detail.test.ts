import {test} from 'node:test';
import assert from 'node:assert/strict';
import {streetDetail,streetInView} from '../src/phaser/StreetDetail.ts';
import {drawTownRoads} from '../src/phaser/TownRoads.ts';
import type Phaser from 'phaser';

test('road detail retains whole marks straddling a seam in either direction',()=>{
 for(const x of [-18,0,511,512,530]){
  assert(streetInView(0,0,{left:x,right:x,top:x,bottom:x}));
 }
 for(const x of [-19,531]){
  assert(!streetInView(0,0,{left:x,right:x,top:0,bottom:100}));
  assert(!streetInView(0,0,{top:x,bottom:x,left:0,right:100}));
 }
});

test('nearby graphics respect native visibility and a camera jump uses the new bounds immediately',()=>{
 const scene={add:{graphics:()=>({setDepth(){return this},willRender(camera:{enabled:boolean}){return camera.enabled}})}};
 const ink=streetDetail(scene as unknown as Phaser.Scene,-990);
 const a=ink(0,0),b=ink(1024,40);
 assert.equal(a,ink(510,409));assert.notEqual(a,b);
 const camera=(x:number,enabled=true)=>({worldView:{left:x,right:x+390,top:0,bottom:844},enabled}) as unknown as Phaser.Cameras.Scene2D.Camera;
 assert(a.willRender(camera(0)));assert(!a.willRender(camera(0,false)));
 assert(!a.willRender(camera(1010)));assert(b.willRender(camera(1010)));assert(!b.willRender(camera(0)));
});

test('partitioning retains all brush commands in both market seal states',()=>{
 const paint=(seal:boolean,split:boolean)=>{
  const calls:unknown[]=[];
  const ink=()=>new Proxy({} as Phaser.GameObjects.Graphics,{get:(target,key,brush)=>(...args:unknown[])=>{
   calls.push([key,...args]);return brush;
  }});
  const ground=ink(),detail=ink();
  drawTownRoads(ground,seal,split?()=>detail:undefined);
  return calls;
 };
 for(const seal of [true,false]){
  const original=paint(seal,false);
  assert(original.length>6000);assert.deepEqual(paint(seal,true),original);
 }
});
