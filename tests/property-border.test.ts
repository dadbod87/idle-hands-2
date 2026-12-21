import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {gardenFence,yardFinishes,gardenWalk,canChooseFence} from '../src/game/garden-fence.ts';
import {propertyBorder,frontWalk} from '../src/phaser/PropertyBorder.ts';
import {PARCELS,plotAtAddress} from '../src/game/neighborhood.ts';

test('each street has six stable boundary materials even at large addresses',()=>{
 for(const district of ['1','2','3920040000000000']){
  const row=PARCELS.map(p=>gardenFence(plotAtAddress(district,p.slot)).finish);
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
  const style=gardenFence(plotAtAddress(block,p.slot)).finish;
  assert.ok(propertyBorder(scene,style,front));
 }
 assert.equal(keys.size,12);
});

test('the same public placements choose eight finishes without consuming or mutating any item',()=>{
 const styles=new Set<string>();
 for(const {prop,left,right} of yardFinishes){
  const placed=Object.freeze({'front-left':prop,'front-right':'planter'});
  for(const id of ['1','25','9007199254740993']){
   assert.equal(gardenFence(id,placed).finish,left);
   assert.equal(gardenFence(id,{'front-right':prop}).finish,right);
   assert.deepEqual(gardenFence(id,{'side-right':prop}),gardenFence(id));
   assert.deepEqual(gardenFence(id,{'front-left':null,'front-right':null}),gardenFence(id));
  }
  styles.add(left);styles.add(right);
 }
 assert.equal(styles.size,8);
});

test('garden walk stays in the chosen block and favors distinctive front displays in address order',()=>{
 const plots=[{id:'25'},{id:'4',yard:{'front-left':'planter'}},{id:'3'},{id:'2'},{id:'1'}];
 const stops=gardenWalk(plots,'1');
 assert.deepEqual(stops.map(s=>s.slot),[4,2,3]);
 assert.deepEqual(gardenWalk([...plots].reverse(),'1'),stops);
 assert.deepEqual(gardenWalk(plots,'2').map(s=>s.slot),[1]);
 assert.deepEqual(gardenWalk(plots,'3'),[]);
});

test('all eight pinned finishes follow earned designs independently of the firefly habitat',()=>{
 for(const {prop,left,right} of yardFinishes)for(const finish of [left,right]){
  assert.equal(canChooseFence(finish,{[prop]:0}),false);
  assert.equal(canChooseFence(finish,{[prop]:1}),true);
  const yard={'front-left':'planter'};
  assert.deepEqual(gardenFence('2',yard,finish),{finish,prop:'planter',side:'left'});
  assert.deepEqual(gardenFence('2',undefined,finish),{finish,prop:null,side:null});
  const [first]=gardenWalk([{id:'1'},{id:'2',fenceFinish:finish}],'1');
  assert.equal(first.slot,2);
  assert.equal(first.finish,finish);
  assert.equal(gardenFence('2',yard,null).finish,'picket');
 }
});

test('eight gate, orchard and path sets swap in place without accumulating images',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
 Object.defineProperty(globalThis,'Path2D',{configurable:true,value:class{}});
 t.after(()=>{if(old)Object.defineProperty(globalThis,'Path2D',old);else Reflect.deleteProperty(globalThis,'Path2D');});
 const keys=new Set<string>();
 const context=new Proxy({},{get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}});
 let adds=0;
 const image={setOrigin(){return this},setDepth(){return this},setTexture(key:string){assert.ok(keys.has(key));return this}};
 const scene={textures:{
  exists:(key:string)=>keys.has(key),
  createCanvas(key:string,w:number,h:number){
   assert.ok(!keys.has(key)&&w<=288&&h<=308);
   keys.add(key);
   return {context,refresh(){}};
  }
 },add:{image(){adds++;return image}}} as unknown as Phaser.Scene;
 const path=frontWalk(scene,2,0,0);
 for(let repeat=0;repeat<3;repeat++)for(const {left,right} of yardFinishes)for(const finish of [left,right]){
  assert.ok(propertyBorder(scene,finish,true));
  assert.ok(propertyBorder(scene,finish,false));
  assert.equal(frontWalk(scene,2,0,0,finish,path),path);
 }
 assert.equal(keys.size,24);
 assert.equal(adds,1);
});
