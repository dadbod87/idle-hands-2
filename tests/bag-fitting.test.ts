import {test} from 'node:test';
import assert from 'node:assert/strict';
import {changedFacts} from '../src/ui/fitting.ts';

test('Comparison retains differing entries and makes removed stats explicit',()=>{
 const before=new Map([['Armor','1'],['Reach','4'],['Extra','2']]);
 const after=new Map([['Armor','1'],['Reach','6'],['Recovery','1.5']]);
 assert.deepEqual(changedFacts(before,after),[
  {label:'Reach',prior:'4',current:'6'},{label:'Extra',prior:'2',current:'—'},{label:'Recovery',prior:'—',current:'1.5'},
 ]);
 assert.deepEqual(changedFacts(before,before),[]);
});
