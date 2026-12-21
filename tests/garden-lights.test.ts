import {test} from 'node:test';
import assert from 'node:assert/strict';
import {climateFixture,PHASES,WEATHER} from '../src/game/town-climate.ts';
import {driftLight,gardenLightStrength,gardenVisitors} from '../src/art/garden-lights.ts';
import {TRELLIS_ID,POND_CHIME_ID} from '../src/game/bench-furnishings.ts';

test('fireflies keep to the flower beds, with no light over a doorway or nameplate',()=>{
 const p={x:0,y:0,alpha:0};
 for(let slot=1;slot<=24;slot++)for(let i=0;i<4;i++)for(let tick=0;tick<500;tick++){
  driftLight(p,tick*.08,slot,i);
  assert.ok(Math.abs(p.x)>=57&&Math.abs(p.x)<=115);
  assert.ok(p.y>=6&&p.y<=40);
  assert.ok(p.alpha>0&&p.alpha<=1);
 }
});

test('only clear evenings bring visitors and front decorations change the display',()=>{
 for(const phase of PHASES)for(const weather of WEATHER){
  const sky=climateFixture(new URLSearchParams({'sky-study':'1',phase,weather}))!;
  assert.equal(gardenLightStrength(sky),weather==='clear'&&(phase==='dusk'||phase==='night')?1:0);
 }
 assert.deepEqual(gardenVisitors(null),{count:2,cool:false});
 for(const prop of ['planter',TRELLIS_ID])assert.deepEqual(gardenVisitors(prop),{count:4,cool:false});
 assert.deepEqual(gardenVisitors(POND_CHIME_ID),{count:2,cool:true});
});
