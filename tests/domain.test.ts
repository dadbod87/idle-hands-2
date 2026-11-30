import { test } from 'node:test';
import assert from 'node:assert/strict';
import {isLowerRoom, lowerMarker, LOWER_ROOMS, LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {insideTerritory, LOWER_ENEMIES, lowerProgressSchema, lowerStrikeContact, resolveLowerStrike, SWEEP_RADIUS, warningHits, type LowerEnemy} from '../src/game/lower-pumpworks.ts';
import {WEAPON_RANK_MARKS} from '../src/game/weapon-practice.ts';
import { Session } from '../src/game/session.ts';
import { worlds, practiceRoom, walkable, pathTo, canStand, clearSegment, routeTo, type Room } from '../src/game/world.ts';

test('every named destination has a walkable route and never crosses blocked cells', () => {
 for (const room of Object.keys(worlds) as Room[]) {
  const localRoom=practiceRoom(room);
  const geometry=localRoom?worlds[room]:undefined;
  const session=new Session(undefined,undefined,localRoom&&!isLowerRoom(room));
  session.sharedPumpworks=isLowerRoom(room);session.enter(room);const start={...session.position};
  for (const stop of worlds[room].stops) {
   if(!Number.isInteger(start.x)||!Number.isInteger(start.y)||!Number.isInteger(stop.point.x)||!Number.isInteger(stop.point.y)){const route=routeTo(room,start,stop.point,geometry);assert.ok(route.length,room+':'+stop.id);let previous=start;for(const point of route){assert.ok(clearSegment(room,previous,point,geometry));previous=point;}assert.deepEqual(previous,stop.point);continue;}
   const path=pathTo(room,start,stop.point,geometry); assert.ok(path.length,room+':'+stop.id);
   let previous=start;
   for(const p of path){ assert.ok(walkable(room,p,geometry));assert.equal(Math.abs(previous.x-p.x)+Math.abs(previous.y-p.y),1);previous=p; }
   assert.deepEqual(previous,stop.point);
  }
 }
});
test('the Lower Pumpworks geometry is reserved for the connected session',()=>{
 const local=new Session(undefined,undefined,true);
 for(const room of LOWER_ROOMS)assert.throws(()=>local.enter(room));
});
test('the Wheelhouse links the Kiln to the Spillway without opening a wall into the Collector',()=>{
 const room=LOWER_ROOMS[1],world=LOWER_WORLDS[room];
 const kiln=lowerMarker(room,'kiln-chest')!.point,spillway={x:21,y:14};
 for(const [from,to] of [[kiln,spillway],[spillway,kiln]] as const){
  const route=routeTo(room,from,to,world);
  assert.ok(route.some(point=>point.x>=29&&point.x<32&&point.y>=17&&point.y<23),'The route cuts through the Wheelhouse.');
  let previous=from;
  for(const point of route){
   assert.ok(clearSegment(room,previous,point,world));
   for(let step=0;step<=40;step++){
    const fraction=step/40;
    assert.ok(!insideTerritory('collector',{
     x:previous.x+(point.x-previous.x)*fraction,y:previous.y+(point.y-previous.y)*fraction,
    }));
   }
   previous=point;
  }
  assert.deepEqual(previous,to);
 }
 assert.equal(clearSegment(room,{x:35,y:17.8},{x:35,y:22.1},world),false);
});
test('a prior Pumpworks record preserves its health, rewards and shortcut with new features unset',()=>{
 const old={version:1,revision:14,health:5,miteCleared:true,liftOpen:true,
  toolClaim:'12345678-1234-4123-8234-123456789abc',kilnClaim:null,collectorCleared:false,collectorClaim:null};
 assert.deepEqual(lowerProgressSchema.parse(old),{...old,crawlerCleared:false,archiveClaim:null,oatcakeReceipt:null});
});
test('the crawler sweep has a safe flank and confirmed weapon ranks affect dungeon reach',()=>{
 const {origin,room}=LOWER_ENEMIES.crawler;
 const west={x:origin.x-1,y:origin.y};
 const sweep={kind:'sweep',from:origin,target:west} as const;
 assert.ok(warningHits(west,sweep,0));
 assert.ok(!warningHits({x:origin.x,y:origin.y-1.55},sweep,0));
 assert.ok(!warningHits({x:origin.x-SWEEP_RADIUS-.01,y:origin.y},sweep,0));
 const enemy:LowerEnemy={id:'crawler',position:origin,phase:'opening',health:8,maxHealth:8,until:1000,warning:null};
 const reach={x:origin.x-1.88,y:origin.y};
 assert.equal(lowerStrikeContact(room,enemy,reach,'rod',WEAPON_RANK_MARKS[2]),'out-of-range');
 assert.equal(lowerStrikeContact(room,enemy,reach,'rod',WEAPON_RANK_MARKS[3]),'ready');
 assert.equal(resolveLowerStrike(room,enemy,reach,'rod',WEAPON_RANK_MARKS[2]),0);
 assert.equal(resolveLowerStrike(room,enemy,reach,'rod',WEAPON_RANK_MARKS[3]),5);
 assert.equal(resolveLowerStrike(room,enemy,west,'rod',0),4);
});
test('blocked and out-of-world taps cannot create a movement route', () => {
 assert.deepEqual(pathTo('square',{x:24,y:25},{x:20,y:18}),[]);
 const s=new Session(); assert.equal(s.walk({x:-1,y:25}),false); assert.equal(s.walk({x:1e6,y:1e6}),false);
});
test('keyboard collision and modal lock cannot move through a building', () => {
 const s=new Session({version:1,room:'square',position:{x:20,y:22}});
 for(let i=0;i<100;i++)s.tick(16,{x:0,y:-1});
 assert.ok(s.position.y>=21.74 && s.position.y<=22);assert.ok(canStand('square',s.position));
 const stopped={...s.position};
 s.lock(true);s.walk({x:24,y:25});s.tick(100,{x:1,y:0});assert.deepEqual(s.position,stopped);
 s.lock(false);s.tick(16,{x:1,y:0});assert.ok(s.position.x>20);
});
test('huge frame delta is bounded, position save is stable and bad saves cannot spawn inside walls', () => {
 const s=new Session();s.walk({x:25,y:25});s.tick(100000);assert.ok(s.position.x<25);
 assert.deepEqual(new Session({version:1,room:'square',position:{x:20,y:18}}).position,{x:24,y:25});
 assert.deepEqual(new Session({version:2,room:'square',position:{x:25,y:25}}).position,{x:24,y:25});
 s.enter('workshop'); const save=s.save(); const restored=new Session(save);assert.deepEqual(restored.save(),save);
 restored.position.x=1;assert.equal(save.position.x,9);
});

test('continuous keyboard motion turns immediately and stops at the exact fractional position', () => {
 const s=new Session();s.tick(20,{x:1,y:0});assert.ok(Math.abs(s.position.x-24.1)<1e-8);
 s.tick(20,{x:0,y:1});assert.ok(Math.abs(s.position.x-24.1)<1e-8);assert.ok(Math.abs(s.position.y-25.1)<1e-8);
 const stopped={...s.position};s.tick(20);assert.deepEqual(s.position,stopped);
 s.lock(true);assert.deepEqual(s.position,stopped);s.lock(false);s.stop();assert.deepEqual(s.position,stopped);
 assert.deepEqual(new Session(s.save()).position,stopped);
});
test('diagonals have the same total speed as cardinal motion, across frame partitions', () => {
 const straight=new Session(),diagonal=new Session(),partitioned=new Session();
 for(let i=0;i<20;i++){straight.tick(20,{x:1,y:0});diagonal.tick(20,{x:1,y:1});}
 for(let i=0;i<40;i++)partitioned.tick(10,{x:1,y:0});
 const dist=(s:Session)=>Math.hypot(s.position.x-24,s.position.y-25);
 assert.ok(Math.abs(dist(straight)-dist(diagonal))<1e-8);assert.ok(Math.abs(straight.position.x-partitioned.position.x)<1e-8);
});
test('pointer paths use clear segments and finish at exact free-form targets around buildings', () => {
 const from={x:20.13,y:23.17},to={x:20.37,y:14.29};
 const route=routeTo('square',from,to);assert.ok(route.length>1);assert.ok(route.length<10);
 let prior=from;for(const point of route){assert.ok(clearSegment('square',prior,point));prior=point;}
 const s=new Session({version:1,room:'square',position:from});assert.equal(s.walk(to),true);
 for(let i=0;i<1000;i++){s.tick(16);assert.ok(canStand('square',s.position));}
 assert.deepEqual(s.position,to);assert.equal(s.snapshot().walking,false);
 s.walk({x:20,y:18});assert.equal(s.snapshot().walking,false);
});
test('wall sliding stays outside obstacles and manual steering interrupts a pointer route immediately', () => {
 const s=new Session({version:1,room:'square',position:{x:20,y:22}});
 for(let i=0;i<20;i++){s.tick(16,{x:1,y:-1});assert.ok(canStand(s.room,s.position));}
 assert.ok(s.position.x>20);assert.ok(s.position.y>=21.74);
 s.enter('square');s.walk({x:30,y:25});s.tick(20);const prior={...s.position};s.tick(20,{x:0,y:1});
 assert.equal(s.position.x,prior.x);assert.ok(s.position.y>prior.y);s.tick(20);assert.equal(s.snapshot().walking,false);
});

test('door click queues one arrival, walks into range and cancels on steering/menu/new target', () => {
 const doorPoint={x:19.5,y:20.5};
 const s=new Session();assert.equal(s.point(doorPoint),true);assert.equal(s.takeArrival(),undefined);
 let arrival;
 for(let i=0;i<200&&!arrival;i++){s.tick(16);arrival=s.takeArrival();}
 assert.equal(arrival?.id,'workshop');assert.ok(Math.hypot(s.position.x-20,s.position.y-22)<=1.25);
 assert.equal(s.takeArrival(),undefined); // One-shot intent, never an automatic room loop.
 for(const cancel of [(s:Session)=>s.tick(16,{x:1,y:0}),(s:Session)=>{s.lock(true);s.lock(false);},(s:Session)=>s.walk({x:24,y:25})]){
  const c=new Session();c.point(doorPoint);cancel(c);c.position={x:20,y:22};assert.equal(c.takeArrival(),undefined);
 }
 const noIntent=new Session({version:1,room:'square',position:{x:20,y:22}});assert.equal(noIntent.takeArrival(),undefined);
 noIntent.lock(true);assert.equal(noIntent.point(doorPoint),false);
});


test('authored door arrivals are safe, exit in front of the source door and persist without re-entry', () => {
 for (const room of ['square','workshop'] as Room[]) for (const door of worlds[room].stops) {
  if (door.transition) {assert.ok(door.arrival);assert.ok(canStand(door.transition,door.arrival));}
 }
 const s=new Session();s.enter('workshop');const exit=worlds.workshop.stops.find(stop=>stop.id==='door')!;
 s.enter(exit.transition!,exit.arrival);assert.equal(s.room,'square');assert.deepEqual(s.position,{x:19.5,y:22.3});
 assert.equal(s.nearby()?.id,'workshop');assert.equal(s.takeArrival(),undefined);
 for(let i=0;i<100;i++)s.tick(16);assert.equal(s.room,'square');assert.deepEqual(new Session(s.save()).position,s.position);
 const before=s.save();assert.throws(()=>s.enter('square',{x:20,y:18}));assert.deepEqual(s.save(),before);
});

test('the visible lower edge of the bench approaches and opens like its upper edge',()=>{
 const session=new Session();session.enter('workshop');
 assert.equal(session.point({x:5,y:5.4}),true);
 let arrival;
 for(let i=0;i<100;i++){session.tick(50);arrival=session.takeArrival();if(arrival)break;}
 assert.equal(arrival?.id,'bench');assert.equal(session.takeArrival(),undefined);
});

test('fractional frame remainders preserve the route around the home plot corners',()=>{
 for(const delta of [16.6667,50,16.7,10]){const session=new Session();session.enter('square',{x:30,y:29});assert.ok(session.point({x:30,y:35.5}));for(let frame=0;frame<1500&&session.path.length;frame++){const previous={...session.position};session.tick(delta);assert.ok(clearSegment('square',previous,session.position));}assert.deepEqual(session.position,{x:30,y:35.5});assert.equal(session.takeArrival()?.id,'home-front');assert.equal(session.takeArrival(),undefined);}
});
