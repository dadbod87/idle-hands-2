import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLight} from '../src/phaser/WorkshopLight.ts';

test('the joinery sky paints once per weather change and scales dusk without rebuilding every second',()=>{
 const layers=new Map();
 const images=[];
 const scene={textures:{exists:()=>true},add:{
  rectangle(){return this.graphics();},
  image(x,y,key){images.push(key);return this.graphics();},
  container(x,y,children){assert.equal(children.length,7);return this.graphics();},
  graphics(){
  const record={clears:0,alpha:1};
  const g=new Proxy({}, {get:(_,op)=>(...args)=>{
   assert(args.every(Number.isFinite));
   if(op==='setDepth')layers.set(args[0],record);
   if(op==='clear')record.clears++;
   if(op==='setAlpha')record.alpha=args[0];
   return g;
  }});
  return g;
 }}};
 const sky=new WorkshopLight(scene);
 assert.equal(images.filter(id=>id==='joinery-garden').length,1);
 assert.equal(images.filter(id=>id==='joinery-glow').length,6);
 const current=layers.get(-1000.3);
 sky.motion(0,false);
 assert.equal(current.clears,0);
 sky.motion(20,true);
 sky.motion(20,true);
 assert.equal(current.clears,1);
 sky.motion(64,true);sky.motion(16,true);
 assert.equal(current.clears,2);
 sky.motion(0,false);sky.motion(30,false);
 assert.equal(current.clears,3);
 const window=layers.get(-999),forest=layers.get(-1001),stars=layers.get(-1000.5);
 const paint=(lampStrength,weather='clear')=>sky.update({lampStrength,weather});
 paint(0);
 assert.equal(window.alpha,0);
 assert.equal(window.clears,0);
 paint(.5);
 assert.equal(window.alpha,.5);
 assert.equal(layers.get(-1000.2).alpha,.5);
 assert.equal(stars.alpha,.5);
 const first=forest.clears;
 for(let i=0;i<20;i++)paint(.501);
 assert.equal(forest.clears,first);
 paint(1);
 assert.equal(forest.clears,first+1);
 assert.equal(window.clears,1);
 paint(1,'drizzle');
 assert.equal(stars.alpha,0);
 assert.equal(window.clears,2);
 paint(0);
 paint(1);
 assert.equal(window.clears,3);
 assert.equal(stars.alpha,1);
});

test('a partial garden stays private, survives a reversal and expires if abandoned',async()=>{
 const {prepareGarden}=await import('../src/phaser/WorkshopLight.ts');
 const previous=[globalThis.window,globalThis.document];
 const timers=[];
 let canvases=0;
 try{
  globalThis.window={setTimeout(callback,delay){assert.equal(delay,12_000);return timers.push(callback);}};
  globalThis.document={createElement(tag){
   assert.equal(tag,'canvas');canvases++;
   return {getContext(){return {};}};
  }};
  const scene={textures:{exists:()=>false,addCanvas(){assert.fail('incomplete garden was published');}}};
  prepareGarden(scene,0);
  prepareGarden(scene,0);
  assert.equal(canvases,1);
  assert.equal(timers.length,1);
  timers[0]();
  prepareGarden(scene,0);
  assert.equal(canvases,2);
 }finally{
  for(const [i,name] of ['window','document'].entries()){
   if(previous[i]===undefined)delete globalThis[name];
   else globalThis[name]=previous[i];
  }
 }
});

test('the owl follows the confirmed job, suppresses old orders and ignores repeated crossings of the same deadline',async()=>{
 const {WorkshopOwl,dialStep}=await import('../src/phaser/WorkshopOwl.ts');
 const view=new Proxy({alpha:1},{get:(obj,key)=>obj[key]??(()=>view)});
 const owl=new WorkshopOwl({add:{graphics:()=>view,text:()=>view}},0,0,0);
 const job={recipe:'planter',startedAt:5000,readyAt:10000};
 const tick=(now,j=job)=>owl.update(j,now,17,false,1);
 assert.equal(dialStep(null,10000),-1);
 assert.equal(dialStep(job,0),0);
 assert.equal(dialStep(job,7500),30);
 assert.equal(dialStep(job,9999),59);
 assert.equal(tick(10000),false);
 assert.equal(tick(9999),false);
 assert.equal(tick(10001),false);
 const next={...job,startedAt:12000,readyAt:17000};
 assert.equal(tick(15000,next),false);
 assert.equal(tick(17000,next),true);
 assert.equal(tick(16999,next),false);
 assert.equal(tick(17001,next),false);
 assert.equal(tick(17002,null),false);
 assert.equal(owl.progress,-1);
});
