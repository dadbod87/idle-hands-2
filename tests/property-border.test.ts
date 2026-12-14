import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {borderFinish,propertyBorder} from '../src/phaser/PropertyBorder.ts';
import {PARCELS,plotAtAddress} from '../src/game/neighborhood.ts';

test('each street has six stable boundary materials even at large addresses',()=>{
 for(const district of ['1','2','3920040000000000']){
  const row=PARCELS.map(p=>borderFinish(plotAtAddress(district,p.slot)));
  for(let start=0;start<24;start+=6)assert.equal(new Set(row.slice(start,start+6)).size,6);
  for(let i=6;i<24;i++)assert.notEqual(row[i],row[i-6]);
 }
});

test('a full block and a repeat visit share twelve bounded fence textures',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
 Object.defineProperty(globalThis,'Path2D',{configurable:true,value:class{}});
 t.after(()=>{if(old)Object.defineProperty(globalThis,'Path2D',old);else Reflect.deleteProperty(globalThis,'Path2D');});
 const keys=new Set<string>();
 const context=new Proxy({},{get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}});
 const scene={textures:{
  exists:(key:string)=>keys.has(key),
  createCanvas(key:string,w:number,h:number){
   assert.ok(!keys.has(key)&&w<=256&&h<=308);
   keys.add(key);
   return {context,refresh(){}};
  }
 }} as unknown as Phaser.Scene;
 for(const block of ['1','1','2'])for(const p of PARCELS)for(const front of [true,false]){
  const style=borderFinish(plotAtAddress(block,p.slot));
  assert.ok(propertyBorder(scene,style,front));
 }
 assert.equal(keys.size,12);
});
