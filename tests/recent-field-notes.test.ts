import {weaponRankNotes} from '../src/game/weapon-practice.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {RecentFieldNotes} from '../src/game/recent-field-notes.ts';

test('recent field notes retain ordered timestamps and deduplicate consecutive messages',()=>{
 const log=new RecentFieldNotes();
 for(let i=1;i<=15;i++)log.record('aster','Note '+i,i);
 const visible=log.read('aster');
 assert.equal(visible.length,12);
 assert.deepEqual(visible[0],{text:'Note 15',at:15});
 assert.deepEqual(visible.at(-1),{text:'Note 4',at:4});
 log.record('aster',' Note 15 ',16);
 log.record('aster','',17);
 assert.equal(log.read('aster'),visible);
 log.record('aster','Note 14',18);
 assert.deepEqual(log.read('aster')[0],{text:'Note 14',at:18});
});

test('field notes follow resident identity and have no signed-out stream',()=>{
 const log=new RecentFieldNotes();
 log.record('aster','Aster’s private notice',1);
 assert.deepEqual(log.read('bea'),[]);
 log.record(null,'Awaiting a resident',2);
 assert.deepEqual(log.read(null),[]);
 log.record('bea','Bea’s private notice',3);
 assert.deepEqual(log.read('bea'),[{text:'Bea’s private notice',at:3}]);
 assert.deepEqual(log.read('aster'),[]);
});

test('practice notes mark reaching a rank rather than every earned mark or an older view',()=>{
 assert.deepEqual(weaponRankNotes(undefined,{rod:3}),[]);
 assert.deepEqual(weaponRankNotes({rod:3,staff:10},{rod:4,staff:11}),[
  'Rodwork reached rank 1.','Staffcraft reached rank 2.',
 ]);
 assert.deepEqual(weaponRankNotes({rod:4,staff:11},{rod:4,staff:11}),[]);
 assert.deepEqual(weaponRankNotes({rod:4,staff:11},{rod:3,staff:10}),[]);
});

import {practiceRewards} from '../src/game/weapon-practice.ts';
test('confirmed practice calls out new bonuses and each teaching title only on first qualification',()=>{
 const before={rod:10,bow:11,staff:22};
 const after={...before,rod:12};
 assert.deepEqual(practiceRewards(before,after),['Rodwork · +1 counter damage','Title office · Visiting Instructor']);
 assert.deepEqual(practiceRewards(after,after),[]);
 assert.deepEqual(practiceRewards(after,before),[]);
 assert.deepEqual(practiceRewards({bow:21},{bow:22}),['Archery · +0.15 tiles of reach']);
 assert.deepEqual(practiceRewards({staff:36},{staff:38}),['Title office · Professor of Ducking']);
 assert.deepEqual(practiceRewards({rod:38,staff:36},{rod:38,staff:38}),[]);
 assert.deepEqual(practiceRewards({...after,blade:9},{...after,blade:11}),['Bladework · +1 counter damage']);
});
