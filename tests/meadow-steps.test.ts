import assert from 'node:assert/strict';
import {test} from 'node:test';
import {MEADOW,MEADOW_RADIUS,nearStorm,clearMark} from '../src/game/stormhart.ts';
import {clearSegment} from '../src/game/world.ts';
import {dodgeSteps} from '../src/art/meadow-steps.ts';

test('every suggested meadow step clears the previous mark without leaving the hunt',()=>{
 const {x,y}=MEADOW.point;
 for(let i=0;i<360;i++)for(let tenth=0;tenth<=20;tenth++){
  const a=i*Math.PI/180,r=tenth*MEADOW_RADIUS/20;
  const mark={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};
  const steps=dodgeSteps(mark);
  assert.ok(steps.length>0&&steps.length<=2);
  for(const target of steps){
   assert.ok(target.x===mark.x||target.y===mark.y);
   assert.ok(clearSegment('square',mark,target));
   for(const factor of [.8,1,1.25]){
    const position={x:mark.x+(target.x-mark.x)*factor,y:mark.y+(target.y-mark.y)*factor};
    assert.ok(nearStorm({room:'square',position}));
    assert.ok(clearMark(mark,position));
   }
  }
 }
});

import {meadowTap} from '../src/art/meadow-steps.ts';
test('a thumb tap can choose a visible step even over the meadow door hot spot',()=>{
 const mark={x:101,y:78.85};
 const step=dodgeSteps(mark)[0];
 const thumb={x:101,y:79.75};
 assert(!clearMark(mark,thumb));
 assert.deepEqual(meadowTap(mark,mark,thumb,true),step);
 assert(clearMark(mark,step));
 assert.equal(meadowTap(mark,mark,thumb,false),thumb);
 assert.equal(meadowTap(mark,step,thumb,true),thumb);
 assert.equal(meadowTap(undefined,mark,thumb,true),undefined);
 assert.equal(meadowTap(mark,{x:104,y:80},thumb,true),undefined);
 assert.equal(meadowTap(mark,mark,{x:96,y:80},true),undefined);
});

import {hartContact,hartParts} from '../src/art/hart-contact.ts';
import {center,hartAnchor} from '../src/art/storm-weather.ts';
import {MOVES} from '../src/game/stormhart.ts';

test('Antlers, bell and flank stay distinct at either camera limit, leaving hooves and walkers alone',()=>{
 for(const top of [center.y-310,center.y-128,center.y-76]){
  const root=hartAnchor(top);
  for(const [i,move] of MOVES.entries()){
   const p=hartParts[move];
   assert.equal(p.bit,1<<i);
   const target={x:root.x+p.x,y:root.y+p.y};
   assert.equal(hartContact(0,root,target),undefined);
   assert.equal(hartContact(7^p.bit,root,target),undefined);
   assert.equal(hartContact(7,root,target),move);
   assert.equal(hartContact(7,root,{x:target.x+9,y:target.y+11}),move);
  }
  assert.equal(hartContact(7,root,root),undefined);
  assert.equal(hartContact(7,root,{x:root.x-26,y:root.y-9}),undefined);
 }
});
