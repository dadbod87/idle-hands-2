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
