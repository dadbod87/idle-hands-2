import assert from 'node:assert/strict';
import {test} from 'node:test';
import type Phaser from 'phaser';
import {prepareSquare} from '../src/phaser/PrepareSquare.ts';

// The fallback constructor owns painting for any absent keys. Emulate a
// declined allocation to count attempts without a canvas or graphics driver.
function run(steps:(state:ReturnType<typeof scheduler>)=>void){
 const state=scheduler();
 const original=new Map<string,PropertyDescriptor|undefined>();
 for(const [key,value] of Object.entries(state.env)){
  original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 try{steps(state);}
 finally{
  for(const [key,descriptor] of original){
   if(descriptor)Object.defineProperty(globalThis,key,descriptor);
   else Reflect.deleteProperty(globalThis,key);
  }
 }
}
function scheduler(){
 let active=true;
 let frame:VoidFunction|undefined;
 let idle:((due:{timeRemaining:()=>number})=>void)|undefined;
 let shutdown:VoidFunction|undefined;
 const keys:string[]=[];
 const document={hidden:false};
 const scene={
  scene:{isActive:()=>active},
  textures:{exists:()=>false,createCanvas:(key:string)=>{keys.push(key);return null;}},
  events:{once:(event:string,cb:VoidFunction)=>{assert.equal(event,'shutdown');shutdown=cb;}}
 } as unknown as Phaser.Scene;
 const env={document,window:{
  requestIdleCallback(cb:typeof idle){assert(!idle);idle=cb;return 2;},
  cancelIdleCallback(id:number){if(id===2)idle=undefined;}
 },requestAnimationFrame(cb:VoidFunction){assert(!frame);frame=cb;return 1;},
 cancelAnimationFrame(id:number){if(id===1)frame=undefined;}};
 return {env,keys,scene,start:()=>prepareSquare(scene),stop:()=>shutdown?.(),deactivate:()=>active=false,
  frame(){const cb=frame;frame=undefined;cb?.();},
  idle(time:number){const cb=idle;idle=undefined;cb?.({timeRemaining:()=>time});},
  pending:()=>!!(frame||idle)};
}
test('doorway paints one surface per free frame and yields when the budget is low',()=>run(s=>{
 s.start();s.frame();s.idle(5);
 assert.equal(s.keys.length,0);
 s.frame();s.idle(14);s.idle(14);
 assert.deepEqual(s.keys,['ledgerwick-market-paving']);
 s.frame();s.idle(14);
 assert.deepEqual(s.keys,['ledgerwick-market-paving','commons-grass-0']);
 s.stop();assert.equal(s.pending(),false);
}));
test('no background loop on a perpetually busy tab',()=>run(s=>{
 s.start();
 for(let i=0;i<40;i++){s.frame();s.idle(0);}
 assert.equal(s.pending(),false);assert.deepEqual(s.keys,[]);
}));
test('no painting after shutdown, a hidden page, or a sleeping room',()=>{
 for(const event of ['shutdown','hidden','sleep'])run(s=>{
  s.start();s.frame();
  if(event==='shutdown')s.stop();
  else if(event==='hidden')s.env.document.hidden=true;
  else s.deactivate();
  s.idle(50);
  assert.equal(s.pending(),false);assert.deepEqual(s.keys,[]);
 });
});
test('an existing square and browsers without idle scheduling use normal scene construction',()=>{
 run(s=>{s.scene.textures.exists=()=>true;s.start();assert.equal(s.pending(),false);});
 run(s=>{Reflect.deleteProperty(s.env.window,'requestIdleCallback');s.start();assert.equal(s.pending(),false);});
});
test('failed speculative allocations leave every surface for the normal scene',()=>run(s=>{
 s.start();
 for(let i=0;i<50;i++){s.frame();s.idle(20);}
 assert.equal(s.pending(),false);
 assert.equal(s.keys.length,13);
 assert.equal(new Set(s.keys).size,s.keys.length);
}));
