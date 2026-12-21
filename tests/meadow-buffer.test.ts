import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BEAT,MEADOW,emptyStorm,fightStorm,stormView} from '../src/game/stormhart.ts';
import {LEAD_MS,followUp,prepare} from '../src/game/meadow-buffer.ts';
const feet=MEADOW.point,apart={x:feet.x+1.4,y:feet.y};
const place={room:'square',position:feet};
const opening=fightStorm(emptyStorm(),'one',place,1000,{hunt:1,beat:0,move:'spark'},()=>.9)!;
const next=1000+BEAT;
const view=stormView(opening,'one',1000,x=>x);

test('one queued move opens only at the next legal beat and expires across a pause',()=>{
 assert.equal(prepare(view,next-LEAD_MS-1,feet,'echo'),null);
 assert.equal(prepare(view,next,feet,'echo'),null);
 const input=prepare(view,next-LEAD_MS,apart,'echo')!;
 assert.equal(followUp(input,view,next-1,apart),'wait');
 assert.equal(followUp(input,view,next,apart),'cast');
 assert.equal(followUp(input,view,next+351,apart),'cancel');
 assert.equal(followUp(input,view,next+BEAT,apart),'cancel');
 const hit=fightStorm(opening,'one',{...place,position:apart},next,{hunt:input.hunt,beat:input.beat,move:input.move},()=>.9)!;
 assert.ok(hit.fight?.party.one.evaded);
 assert.equal(followUp(input,stormView(hit,'one',next,x=>x),next,apart),'cancel');
});
test('a teammate changing the exchange, leaving range or crossing back into danger cancels an attack',()=>{
 const input=prepare(view,next-70,apart,'spark')!;
 const peer=fightStorm(opening,'two',place,next-20,{hunt:1,beat:0,move:'echo'},()=>.8)!;
 const other=stormView(peer,'one',next-20,x=>x);
 assert.equal(prepare(other,next-10,apart,'echo'),null);
 assert.equal(followUp(input,other,next,apart),'cancel');
 assert.equal(followUp(input,view,next,feet),'cancel');
 assert.equal(followUp(input,view,next,{...feet,y:feet.y+3}),'cancel');
 assert.equal(followUp(input,view,next,undefined),'cancel');
 assert.equal(followUp(prepare(view,next-10,apart,'shelter')!,view,next,feet),'cast');
});
test('a stunned hunter cannot queue through a skipped beat',()=>{
 const shocked=fightStorm(opening,'one',place,next+BEAT,{hunt:1,beat:2,move:'spark'},()=>.8)!;
 assert.equal(prepare(stormView(shocked,'one',next+BEAT,x=>x),next+2*BEAT-80,feet,'spark'),null);
});
