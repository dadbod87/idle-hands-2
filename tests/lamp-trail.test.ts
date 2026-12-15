import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cuts,type Cut} from '../src/game/moon-mica.ts';
import {mothHint,mothPath,mothStop} from '../src/game/lamp-trail.ts';
import {clearSegment,worlds} from '../src/game/world.ts';

test('each lamp guides from the ford along walkable ground to the advertised door',()=>{
 for(const cut of Object.keys(cuts) as Cut[]){
  let from=worlds.square.stops.find(s=>s.id==='trail-gate')!.arrival!;
  const points=mothPath(cut);
  assert.ok(points.length>2&&points.length<16);
  for(const p of points){
   assert.ok(clearSegment('trail',from,p));
   assert.ok(Math.hypot(p.x-from.x,p.y-from.y)<=1.61);
   from=p;
  }
  assert.ok(mothHint(cut).includes(mothStop[cut].name));
  assert.deepEqual(from,mothStop[cut].point);
 }
});
