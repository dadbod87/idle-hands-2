import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WorkerReaction,COMMONS_WORKERS} from '../src/phaser/CommonsWorkers.ts';
import {roadSurface} from '../src/phaser/TownRoads.ts';
import {Footfalls} from '../src/phaser/Footfalls.ts';

test('a passing worker turns once, resumes without a jump and ignores boundary jitter',()=>{
 for(const spec of COMMONS_WORKERS){
  const reaction=new WorkerReaction();
  const start=reaction.sample(spec,0,true);
  assert.equal(start.walking,true);
  const near={x:start.x/32-.5,y:start.y/32+.5};
  const first=reaction.sample(spec,0,true,near);
  assert.equal(first.direction,'south');
  assert.equal(first.walking,false);
  assert.deepEqual(reaction.sample(spec,500,true,near),first);
  const next=reaction.sample(spec,600,true,near);
  assert.equal(next.x,first.x);
  assert.equal(next.walking,true);
  assert.ok(Math.abs(reaction.sample(spec,700,true,near).x-first.x)<5);
  assert.deepEqual(reaction.sample(spec,800,false,near),reaction.sample(spec,900,false,near));
  // Follow directly beside the carrier without leaving. No repeated greeting.
  const alongside=reaction.sample(spec,7800,true);
  assert.equal(reaction.sample(spec,7800,true,{x:alongside.x/32,y:alongside.y/32}).walking,true);
  reaction.sample(spec,7900,true,{x:0,y:0});
  const returning=reaction.sample(spec,8000,true);
  assert.equal(reaction.sample(spec,8000,true,{x:returning.x/32,y:returning.y/32}).walking,false);
 }
});

test('market paving, lawn, connecting lanes and curved orchard track follow the artwork',()=>{
 assert.equal(roadSurface(90*32,27*32),'stone');
 assert.equal(roadSurface(87*32,31*32),'grass');
 assert.equal(roadSurface(69*32,31*32),'earth');
 assert.equal(roadSurface(89*32,45.62*32),'earth');
});

test('footfalls are bounded by distance, cease against walls and clear on rest or motion opt-out',()=>{
 let objects=0;
 const graphics=()=>{
  objects++;
  const g:any={visible:false,setVisible(value:boolean){this.visible=value;return this;}};
  for(const method of ['setDepth','setPosition','setRotation','clear','setAlpha','lineStyle','lineBetween','fillStyle','fillCircle','fillEllipse'])g[method]=()=>g;
  return g;
 };
 const steps=new Footfalls({add:{graphics}} as any);
 const walk=(t:number,dist:number,dx=1,enabled=true)=>steps.update(t,dist,dx,0,87*32,31*32,enabled);
 walk(0,0,0);
 assert.equal(steps.contacts,0);
 walk(10,1);walk(100,20);walk(225,36);
 assert.deepEqual(steps.snapshot(),{contacts:2,active:['grass','grass']});
 walk(610,36,0);
 assert.deepEqual(steps.snapshot(),{contacts:2,active:[]});
 walk(630,72);walk(650,76,1,false);
 assert.deepEqual(steps.snapshot(),{contacts:3,active:[]});
 assert.equal(objects,2);
});
