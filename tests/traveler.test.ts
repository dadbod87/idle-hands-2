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
 // Follow the bend from the foot of the bridge to the workshop street.
 for(const [x,y] of [[26,13],[25.7,15],[25,16],[24.5,18],[24.5,20]]){
  assert.equal(roadSurface(x*32,y*32),'earth');
 }
 assert.equal(roadSurface(23.5*32,13*32),'grass');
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

import {townLight} from '../src/art/storm-weather.ts';
import {commonsWingPose,COMMONS_WINGS} from '../src/art/commons-life.ts';
import {COMMONS_TREES} from '../src/game/town-expansion.ts';

test('the walker scatters nearby wings only, and motion opt-out freezes their pose',()=>{
 const home=COMMONS_WINGS[0],p={x:home.x-.5,y:home.y-.5};
 const base=commonsWingPose(123,true),near=commonsWingPose(123,true,p);
 assert.equal(base[0].y-near[0].y,36);
 assert.deepEqual(near.slice(1),base.slice(1));
 assert.deepEqual(commonsWingPose(123,true,{...p,x:p.x+3}),base);
 assert.deepEqual(commonsWingPose(123,false,p),commonsWingPose(0,false));
});
test('rain replaces dust, dry trees scatter leaves and motion opt-out clears both',()=>{
 const strokes:string[]=[];
 const graphics=()=>{
  const g:any={visible:false,setVisible(v:boolean){this.visible=v;return this;}};
  for(const key of ['setDepth','setPosition','setRotation','clear','setAlpha','lineStyle','lineBetween','fillStyle','fillCircle','fillEllipse','strokeEllipse'])
   g[key]=(...args:number[])=>{assert.ok(args.every(Number.isFinite));strokes.push(key);return g;};
  return g;
 };
 const scene={add:{graphics}} as any;
 const steps=new Footfalls(scene);
 townLight(scene,1,true);
 steps.update(0,1,0,1,806,813,true);
 assert.ok(strokes.includes('strokeEllipse'));
 assert.ok(!strokes.includes('lineBetween'));
 steps.update(45,2,0,1,806,814,false);
 assert.deepEqual(steps.snapshot().active,[]);
 townLight(scene,0,false);
 strokes.length=0;
 const tree=COMMONS_TREES.find(t=>roadSurface(t.x*32+30,t.y*32+6)==='grass')!;
 steps.update(500,102,1,0,tree.x*32+34,tree.y*32,true);
 assert.equal(strokes.filter(k=>k==='fillEllipse').length,4);
 assert.ok(!strokes.includes('strokeEllipse'));
});

import {SparrowFlight,baseBirdPose} from '../src/art/yard-bird.ts';
test('a sparrow takes off away from a visitor, settles, and waits for them to leave',()=>{
 const bird=new SparrowFlight();
 function pose(t:number,x:number,enabled=true){
  const p=baseBirdPose();bird.update(p,t,x,0,enabled);return p;
 }
 assert.deepEqual(pose(0,76),baseBirdPose());
 pose(100,72);
 const peak=pose(950,-1);
 assert.equal(peak.x,-51);
 assert.equal(peak.y,-43);
 assert.deepEqual(pose(1820,74),baseBirdPose());
 pose(1900,76);
 assert.deepEqual(pose(2100,74),baseBirdPose());
 pose(2500,121);pose(2750,-50);
 assert.equal(pose(3600,-50).x,51);
 assert.deepEqual(pose(3610,-50,false),baseBirdPose());
 assert.deepEqual(pose(3720,-50),baseBirdPose());
});
