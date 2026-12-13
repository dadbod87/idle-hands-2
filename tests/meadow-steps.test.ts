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
