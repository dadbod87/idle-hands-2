import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Session} from '../src/game/session.ts';
import {meadowArrival} from '../src/game/meadow-arrival.ts';
import {MEADOW,nearStorm,clearMark} from '../src/game/stormhart.ts';
import {dodgeSteps} from '../src/art/meadow-steps.ts';

const approaching=(id:string,x=98,y=80)=>({id,room:'square',position:{x,y}});
test('a party can arrive in either order and inspect from three distinct positions',()=>{
 const crew=['alder','jun','elm'].map(id=>approaching(id));
 const positions=crew.map(({id})=>meadowArrival(id,crew)!);
 for(const [i,position] of positions.entries()){
  assert.deepEqual(position,meadowArrival(crew[i].id,[...crew].reverse()));
  assert(nearStorm({room:'square',position}));
  assert(dodgeSteps(position).length);
  for(const other of positions.slice(i+1))assert(clearMark(position,other));
 }
 assert.equal(meadowArrival('jun',[approaching('jun'),approaching('elm',20),{...approaching('p'),room:'workshop'}]),undefined);
 assert.equal(meadowArrival('visitor',crew),undefined);
 assert.equal(meadowArrival('visitor',positions.map((position,i)=>({...crew[i],position}))),undefined);
 const late=meadowArrival('late',[approaching('a',positions[0].x,positions[0].y)])!;
 assert(clearMark(positions[0],late));
});
test('only the last assisted approach changes, and steering cancels it',()=>{
 const session=new Session({version:1,room:'square',position:{x:98,y:80}});
 const peers=[approaching('jun')];
 for(const steer of [true,false]){
  assert(session.approach(MEADOW.id));
  let arrived=0;
  for(let i=0;i<70;i++){
   const before=session.position;
   session.shareMeadowApproach('elm',peers);
   assert.equal(session.position,before);
   session.tick(25,steer&&i===2?{x:-1,y:0}:undefined);
   if(session.takeArrival())arrived++;
  }
  assert.equal(arrived,steer?0:1);
  assert(!session.snapshot().walking);
 }
 assert.deepEqual(session.position,meadowArrival('elm',peers));
 assert(session.canInspect(MEADOW));
 session.walk(MEADOW.point);
 session.shareMeadowApproach('elm',peers);
 assert.deepEqual(session.path,[MEADOW.point]);
});
