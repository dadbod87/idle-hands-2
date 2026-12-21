import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Outfit} from '../src/phaser/Outfit.ts';
import {DYES,dip,type Dye} from '../src/game/dye-tub.ts';
import {STYLES,dressSet} from '../src/game/traveler-style.ts';
import {FACINGS} from '../src/art/kit.ts';

test('ten wardrobes recycle surfaces through turns, dyes, idle frames and departure',t=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'Path2D');
 Object.defineProperty(globalThis,'Path2D',{configurable:true,value:class{}});
 t.after(()=>{if(prior)Object.defineProperty(globalThis,'Path2D',prior);else Reflect.deleteProperty(globalThis,'Path2D');});
 const rotations:number[]=[];
 const keys=new Set<string>();
 let refreshes=0,created=0;
 const ctx=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({
  addColorStop(offset:number,color:string){
   assert.ok(offset>=0&&offset<=1);
   assert.match(color,/^#[a-f0-9]{8}$/i);
  }
 }):()=>{}});
 const scene={
  textures:{
   createCanvas(key:string){
    assert.ok(!keys.has(key));keys.add(key);created++;
    return {getContext:()=>ctx,refresh:()=>refreshes++};
   },
   exists:(key:string)=>keys.has(key),remove:(key:string)=>keys.delete(key)
  },
  add:{image(){
   let release=()=>{};
   const image={visible:true,setOrigin:()=>image,setScale:()=>image,setPosition(){},setDepth(){},setRotation(value:number){rotations.push(value);},
    once:(event:string,fn:()=>void)=>{assert.equal(event,'destroy');release=fn;},
    setVisible:(visible:boolean)=>image.visible=visible,destroy:()=>release()};
   return image;
  }}
 } as unknown as Parameters<Outfit['paint']>[0];
 const group=Array.from({length:10},()=>new Outfit());
 for(const style of STYLES)for(const color of Object.keys(DYES) as Dye[])for(const facing of FACINGS){
  const outfit=dip(dip(dressSet(style),'coat',color),'head',color);
  for(const [i,view] of group.entries()){
   const id='crew-bea-'+(i+1);
   view.paint(scene,outfit,id,facing,1,2,0,false);
   const still=refreshes;
   for(let f=1;f<7;f++)view.paint(scene,outfit,id,facing,1+f,2,f,false);
   assert.equal(refreshes,still);
   view.paint(scene,undefined,id,facing,1,2,0,true);
  }
 }
 const wearer=group[0]!;
 const swings=(facing:'west'|'east',style:'ranger'|'warrior')=>{
  rotations.length=0;
  for(const frame of [2,5,0])wearer.paint(scene,dressSet(style),'crew-bea-1',facing,20,60,frame,false);
  assert.ok(rotations[0]!*rotations[1]!<0);
  assert.ok(rotations[2]===0);
  return rotations[0]!;
 };
 const east=swings('east','ranger');
 assert.equal(swings('west','ranger'),-east);
 assert.ok(Math.abs(swings('east','warrior'))<Math.abs(east));
 assert.equal(created,30);assert.equal(keys.size,30);
 for(const view of group)view.destroy();
 assert.equal(keys.size,0);
});
