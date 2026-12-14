import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {HOLLOW_WORLD} from '../src/game/briar-hollow-room.ts';
import {TILE} from '../src/game/world.ts';
import {hollowCanopy} from '../src/phaser/HollowCanopy.ts';

test('the distant trees share one ridge and re-entry reuses the same five textures',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
 Object.defineProperty(globalThis,'Path2D',{configurable:true,value:class{}});
 t.after(()=>{if(old)Object.defineProperty(globalThis,'Path2D',old);else Reflect.deleteProperty(globalThis,'Path2D');});
 const keys=new Set<string>();
 let painted=0;
 const context=new Proxy({},{get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):
  key==='drawImage'?()=>{painted++;}:()=>{}});
 const sprites:string[]=[];
 const scene={
  textures:{
   exists:(key:string)=>keys.has(key),
   createCanvas(key:string,w:number,h:number){
    assert.ok(w<=2048&&h<=2048&&!keys.has(key));
    keys.add(key);
    return {context,refresh(){}};
   },
   get(key:string){assert.ok(keys.has(key));return {getSourceImage:()=>({})};},
  },
  add:{image(x:number,y:number,key:string){
   assert.ok(keys.has(key));
   if(key.startsWith('hollow-tree-'))assert.ok(x<0||x>HOLLOW_WORLD.width*TILE||y<0||y>HOLLOW_WORLD.height*TILE);
   sprites.push([x,y,key].join('/'));
   const sprite={setOrigin:()=>sprite,setDepth:()=>sprite,setAlpha:()=>sprite,setScale:()=>sprite};
   return sprite;
  }},
 } as unknown as Phaser.Scene;
 hollowCanopy(scene,[]);
 const first=sprites.splice(0),ridge=painted;
 assert.ok(ridge>500&&first.length<200);
 assert.equal(keys.size,5);
 hollowCanopy(scene,[]);
 assert.deepEqual(sprites,first);
 assert.equal(painted,ridge);
});
