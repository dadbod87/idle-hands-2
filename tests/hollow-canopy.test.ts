import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {HOLLOW_WORLD} from '../src/game/briar-hollow-room.ts';
import {TILE} from '../src/game/world.ts';
import {inkwoodArt} from '../src/phaser/InkwoodArt.ts';
import {TRAIL_ART} from '../src/art/trail.ts';
import {crownCount} from '../src/art/woodland.ts';
import {hollowCanopy,prepareCrowns} from '../src/phaser/HollowCanopy.ts';

test('each woodland caches its own ridge and shares crowns without blocking the path',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
 Object.defineProperty(globalThis,'Path2D',{configurable:true,value:class{
  moveTo(){}quadraticCurveTo(){}
  lineTo(x:number,y:number){assert.ok(Number.isFinite(x)&&Number.isFinite(y));}
  rect(x:number,y:number,w:number,h:number){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);}
 }});
 t.after(()=>{if(old)Object.defineProperty(globalThis,'Path2D',old);else Reflect.deleteProperty(globalThis,'Path2D');});
 const keys=new Set<string>();
 let painted=0;
 const context=new Proxy({},{get:(_,key)=>key==='createRadialGradient'||key==='createLinearGradient'?()=>({addColorStop(){}}):
  key==='drawImage'?()=>{painted++;}:()=>{}});
 let w=HOLLOW_WORLD.width*TILE,h=HOLLOW_WORLD.height*TILE;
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
   if(key.startsWith('hollow-tree-'))assert.ok(x<0||x>w||y<0||y>h);
   sprites.push([x,y,key].join('/'));
   const sprite={setOrigin:()=>sprite,setDepth:()=>sprite,setAlpha:()=>sprite,setScale:()=>sprite};
   return sprite;
  }},
 } as unknown as Phaser.Scene;
 for(let i=1;i<=4;i++){
  assert.equal(prepareCrowns(scene),false);
  assert.equal(keys.size,i);
  assert.equal(sprites.length,0);
 }
 hollowCanopy(scene,[]);
 assert.equal(prepareCrowns(scene),true);
 const first=sprites.splice(0),ridge=painted;
 assert.ok(ridge>500&&first.length<200);
 assert.equal(keys.size,crownCount+2);
 assert.equal(new Set(first.map(entry=>entry.split('/').at(-1)).filter(key=>key?.startsWith('hollow-tree-'))).size,crownCount);
 hollowCanopy(scene,[]);
 assert.deepEqual(sprites,first);
 assert.equal(painted,ridge);
 sprites.length=0;
 w=TRAIL_ART.size.width;h=TRAIL_ART.size.height;
 inkwoodArt(scene,445,546,[]);
 const trail=sprites.splice(0),second=painted;
 assert.ok(second>ridge+500&&trail.length<200);
 assert.equal(keys.size,crownCount+5);
 assert.ok(keys.has('inkwood-arbor')&&keys.has('inkwood-ridge'));
 inkwoodArt(scene,445,546,[]);
 assert.deepEqual(sprites,trail);
 assert.equal(painted,second);
});
