import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyWickGarden,tendWick,wickPhase,wickTarget,WICK_GROWTH} from '../src/game/wick-garden.ts';
import {WickLight} from '../src/phaser/WickLight.ts';

test('growth phases use the planted duration and never move an old deadline',()=>{
 const seed={...emptyWickGarden(),tideSeed:true,lantern:true};
 const target=wickTarget(seed,0),p={room:target.room,position:target.point};
 assert.equal(wickPhase(seed,0),'empty');
 for(const mill of [true,false])for(const lily of [true,false]){
  const start=1234;
  const crop=tendWick(seed,start,p,lily?'plant-lily':'sow',0,mill)!;
  const duration=(mill?35*60000:WICK_GROWTH)*(lily?2:1);
  assert.equal(crop.readyAt,start+duration);
  assert.equal(wickPhase(crop,start),'sprout');
  assert.equal(wickPhase(crop,start+duration/4),'leaf');
  assert.equal(wickPhase(crop,start+duration*.75),'bud');
  assert.equal(wickPhase(crop,start+duration-1),'bud');
  assert.equal(tendWick(crop,start+duration-1,p,'cut',1,!mill),null);
  assert.equal(wickPhase(crop,start+duration),'bloom');
  const cut=tendWick(crop,start+duration,p,'cut',1,!mill)!;
  assert.equal(cut.flowers,lily?2:1);
  assert(!('plantedAt' in cut));
  assert.equal(wickPhase({...crop,plantedAt:undefined},crop.readyAt!),'bloom');
 }
});

test('the garden uses supplied town time and caches lamp art while moving',()=>{
 const draws:number[]=[];
 const graphics=()=>{
  const index=draws.push(0)-1;
  const layer=new Proxy({}, {get(_,key){
   if(key==='depth'||key==='x'||key==='y')return 0;
   return ()=>{if(key==='clear')draws[index]++;return layer;};
  }});
  return layer;
 };
 const light=new WickLight({add:{graphics}} as unknown as ConstructorParameters<typeof WickLight>[0]);
 const g={...emptyWickGarden(),lantern:true,plantedAt:0,readyAt:100};
 for(let i=0;i<200;i++)light.paint(g,i,0,i,false,i);
 assert.deepEqual(draws,[0,1,4]);
 light.paint({...g,memories:1},2,0,201,true,201);
 assert.deepEqual(draws,[0,2,4]);
 light.destroy();
});

import {LanternOrbit} from '../src/phaser/WickLight.ts';
test('the garden lantern arcs behind the traveler on a turn and honors reduced motion',()=>{
 for(const step of [8,16,32,80,160]){
  const orbit=new LanternOrbit();
  assert.equal(orbit.pose('east',0,false).x,22);
  for(let t=step;t<=320;t+=step){
   const p=orbit.pose('west',t,false);
   if(Math.abs(p.x)<18)assert.ok(p.depth<0);
   if(t===160){assert.ok(Math.abs(p.x)<.001);assert.ok(p.y<-40);}
   if(t===320){assert.equal(p.x,-22);assert.equal(p.depth,1);}
  }
  const turn=orbit.pose('east',400,false);
  assert.deepEqual(orbit.pose('west',400,false),turn);
  assert.equal(orbit.pose('west',1000,false).x,-22);
  assert.deepEqual(orbit.pose('east',1001,true),{x:22,y:-31,depth:1});
  assert.deepEqual(orbit.pose('west',1002,true),{x:-22,y:-31,depth:1});
 }
});

import {lanternLook,readLights} from '../src/game/lantern-look.ts';
test('only public color and crown reach a lantern view',()=>{
 const base=emptyWickGarden();
 assert.equal(lanternLook(base),undefined);
 const look=lanternLook({...base,lantern:true,flowers:7,memories:3,songs:3,tideSeed:true,glass:1});
 assert.deepEqual(look,{tint:0xff824b,crowned:true});
 assert.deepEqual(readLights([['peer',{...look,flowers:7}]])?.get('peer'),look);
 for(const bad of [null,{},[['id',null]],[['a',look],['a',look]],[['a',{tint:0,crowned:true}]],Array.from({length:11},(_,i)=>[String(i),look])])assert.equal(readLights(bad),undefined);
});
