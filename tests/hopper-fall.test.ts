import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HopperFall,hopperContact} from '../src/phaser/HopperFall.ts';
import {TILE} from '../src/game/world.ts';

test('the defeated Hopper and last contact number use confirmed feet after the actor resets',()=>{
 const renderer=new HopperFall();
 const impact={point:{x:15.25,y:8},kind:'counter' as const,until:500};
 const spawn={x:16,y:10};
 assert.deepEqual(hopperContact(impact,spawn),impact.point);
 assert.deepEqual(hopperContact({...impact,kind:'heal'},spawn),spawn);
 let visible=false,created=0,paints=0;
 const mock=new Proxy({} as Record<string,unknown>,{get:(_,key)=> (...args:unknown[])=>{
  if(key==='setVisible')visible=!!args[0];
  else if(key==='setPosition'){
   assert.deepEqual(args,[15.75*TILE,8.5*TILE]);paints++;
  }else assert.ok(args.every(Number.isFinite));
  return mock;
 }});
 const scene={add:{graphics(){created++;return mock;}}} as never;
 renderer.paint(scene,true,impact,false,0);
 assert.equal(created,0);
 renderer.paint(scene,false,null,false,1);
 renderer.paint(scene,true,impact,false,50);
 for(let t=51;t<2150;t+=16)renderer.paint(scene,true,t<500?impact:null,false,t);
 assert.ok(visible&&paints>1);
 renderer.paint(scene,true,null,false,2150);
 assert.ok(!visible);
 renderer.paint(scene,false,null,false,2200);
 renderer.paint(scene,true,impact,false,2300);
 assert.ok(!visible);
 const count=paints;
 renderer.paint(scene,true,{...impact,until:2800},true,2400);
 renderer.paint(scene,true,null,true,2600);
 assert.ok(visible);
 assert.equal(paints,count+1);
 renderer.paint(scene,false,null,false,2700);
 assert.ok(!visible);
 assert.equal(created,1);
});
