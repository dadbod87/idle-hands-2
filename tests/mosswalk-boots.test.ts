import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {MOSSWALK_SHEET,townMosswalkBoots} from '../src/game/mosswalk-boots.ts';
import {createOuting,type OutingState} from '../src/game/outing.ts';

test('both repair conditions grant the footwear while a partial history grants nothing',()=>{
 const earned:OutingState={...createOuting(),runs:2,journal:[
  {id:'wind',variant:'wind',route:'main',finishedAt:0},
  {id:'soft-bank',variant:'soft-bank',route:'detour',finishedAt:0},
 ]};
 assert.deepEqual(townMosswalkBoots({...earned,journal:earned.journal.slice(0,1)},true),{owned:false,worn:false});
 assert.deepEqual(townMosswalkBoots(earned,false),{owned:true,worn:false});
 assert.deepEqual(townMosswalkBoots(earned,true),{owned:true,worn:true});
 const svg=readFileSync('public'+MOSSWALK_SHEET,'utf8');
 assert.equal(Array.from(svg.matchAll(/<g transform="translate\((\d+) 0\)">/g)).length,28);
 assert.match(svg,/width="1792" height="80"/);
 assert.equal((svg.match(/<path d="M-2 1/g)??[]).length,56);
});
