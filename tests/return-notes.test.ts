import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gardenNote,inkwoodNote} from '../src/game/return-notes.ts';
import {createGarden,applyGarden} from '../src/game/garden.ts';
import type {ParcelMark} from '../src/game/unclaimed-parcel.ts';

test('a returning gardener finds the first harvestable bed without changing its saved deadline',()=>{
 const fresh=createGarden(0);
 const first=applyGarden(fresh,{action:'plant',bed:0,crop:'marigold'},0);
 const next=applyGarden(first.state,{action:'plant',bed:2,crop:'radish'},5);
 assert(first.ok&&next.ok);
 const beds=structuredClone(next.state);
 const reveal=gardenNote(next.state,6,false);
 assert.equal(reveal.watch?.bed,2);
 assert.equal(reveal.watch?.readyAt,300005);
 assert.match(gardenNote(next.state,300005,false).text,/Bed 3 · Radish ready/);
 assert.deepEqual(next.state,beds);
 assert.match(gardenNote(fresh,0,false).text,/five minutes/);
});
test('Inkwood keeps the missing clue after either approach and points a signed receipt toward Echo Cleft',()=>{
 const marks=new Set<ParcelMark>(['pass','lookout']);
 assert.match(inkwoodNote(marks),/stump/);
 marks.delete('lookout');marks.add('trailhead');
 assert.match(inkwoodNote(marks),/bird sign/);
 marks.add('lookout');
 assert.match(inkwoodNote(marks),/old sign/);
 marks.add('delivered');
 assert.match(inkwoodNote(marks),/Pip/);
 marks.add('receipt');
 assert.match(inkwoodNote(marks),/Echo Cleft/);
 marks.add('plate');
 assert.match(inkwoodNote(marks),/Moonpool/);
});
