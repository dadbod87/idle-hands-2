import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TravelPack} from '../src/art/travel-pack.ts';
import {FACINGS} from '../src/art/kit.ts';
import {RESIDENT_IDS} from '../src/art/variety.ts';

test('pack pins refresh on promotion, survive walking and disappear under capes',()=>{
 for(const rig of RESIDENT_IDS)for(const facing of FACINGS){
  let paints=0,visible=true,destroyed=false;
  const calls:string[]=[];
  const ink=new Proxy({}, {get(_,key){
   if(key==='visible')return visible;
   return (...args:unknown[])=>{
    if(key==='clear'){paints++;calls.length=0;}
    if(key==='destroy')destroyed=true;
    if(key==='setVisible')visible=Boolean(args[0]);
    if(!String(key).startsWith('set'))calls.push(String(key)+args.join(','));
    return ink;
   };
  }});
  const pack=new TravelPack({add:{graphics:()=>ink}} as unknown as ConstructorParameters<typeof TravelPack>[0]);
  const drawings=new Set<string>();
  for(let rank=0;rank<=3;rank++){
   pack.update(0,0,rig,facing,0,true,rank);
   drawings.add(calls.join('|'));
   for(let frame=1;frame<=6;frame++)pack.update(frame,1,rig,facing,frame,true,rank);
   assert.equal(paints,rank+1);
  }
  assert.equal(drawings.size,4);
  pack.update(1,1,rig,facing,0,false);
  assert.equal(visible,false);
  pack.update(1,1,rig,facing,0,true);
  assert.equal(visible,true);
  assert.equal(paints,5);
  for(const loan of ['rope','brace'] as const){
   pack.update(1,1,rig,facing,0,true,3,false,loan);
   drawings.add(calls.join('|'));
   assert.equal(pack.carriedTool,loan);
   for(let frame=1;frame<=6;frame++)pack.update(frame,1,rig,facing,frame,true,3,false,loan);
  }
  assert.equal(drawings.size,6);
  assert.equal(paints,7);
  pack.update(1,1,rig,facing,0,false,3,false,'brace');
  assert.equal(pack.carriedTool,undefined);
  pack.update(1,1,rig,facing,0,true,3);
  assert.equal(pack.carriedTool,undefined);
  assert.equal(paints,8);
  pack.destroy();
  assert(destroyed);
 }
});

test('the copper fish pivots on the moving strap, settles at rest and hides with its pack',()=>{
 for(const rig of RESIDENT_IDS)for(const facing of FACINGS){
  const layers:{x:number;y:number;rotation:number;scaleX:number;scaleY:number;visible:boolean;destroyed:boolean}[]=[];
  function graphics(){
   const model={x:0,y:0,rotation:0,scaleX:1,scaleY:1,visible:true,destroyed:false};
   layers.push(model);
   const surface=new Proxy(model,{get(target,key){
    if(key in target)return Reflect.get(target,key);
    return (a:number,b:number)=>{
     if(key==='setPosition'){model.x=a;model.y=b;}
     if(key==='setRotation')model.rotation=a;
     if(key==='setScale'){model.scaleX=a;model.scaleY=b;}
     if(key==='setVisible')model.visible=Boolean(a);
     if(key==='destroy')model.destroyed=true;
     return surface;
    };
   }});
   return surface;
  }
  const pack=new TravelPack({add:{graphics}} as unknown as ConstructorParameters<typeof TravelPack>[0]);
  pack.update(50,100,rig,facing,0,true,3);
  assert.equal(layers.length,1);
  const rotations=new Set<number>();
  for(let frame=1;frame<=6;frame++){
   pack.update(50,100,rig,facing,frame,true,3,true);
   const [bag,fish]=layers;
   const dx=fish.x-bag.x,dy=fish.y-bag.y;
   const localX=(dx*Math.cos(bag.rotation)+dy*Math.sin(bag.rotation))/bag.scaleX;
   const localY=(dy*Math.cos(bag.rotation)-dx*Math.sin(bag.rotation))/bag.scaleY;
   assert.ok(Math.abs(localX-(facing==='north'?-7:facing==='south'?-8:-11))<1e-6);
   assert.ok(Math.abs(localY-(facing==='south'?7:13))<1e-6);
   assert.ok(Math.abs(fish.rotation)<=.22);
   rotations.add(Math.round(fish.rotation*100));
  }
  assert.equal(rotations.size,3);
  pack.update(50,100,rig,facing,0,true,3,true);
  assert.equal(layers[1].rotation,0);
  pack.update(50,100,rig,facing,0,false,3,true);
  assert.ok(layers.every(layer=>!layer.visible));
  pack.update(50,100,rig,facing,0,true,3,false);
  assert.equal(layers[1].visible,false);
  pack.update(50,100,rig,facing,0,true,3,true);
  assert.ok(layers.every(layer=>layer.visible));
  assert.equal(layers.length,2);
  pack.destroy();
  assert.ok(layers.every(layer=>layer.destroyed));
 }
});
