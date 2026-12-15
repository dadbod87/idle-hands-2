import {test} from 'node:test';
import assert from 'node:assert/strict';
import {changedFacts,fittingChange} from '../src/ui/fitting.ts';

test('Comparison retains differing entries and makes removed stats explicit',()=>{
 const before=new Map([['Armor','1'],['Reach','4'],['Extra','2']]);
 const after=new Map([['Armor','1'],['Reach','6'],['Recovery','1.5']]);
 assert.deepEqual(changedFacts(before,after),[
  {label:'Reach',prior:'4',current:'6'},{label:'Extra',prior:'2',current:'—'},{label:'Recovery',prior:'—',current:'1.5'},
 ]);
 assert.deepEqual(changedFacts(before,before),[]);
});

test('the fitting mirror distinguishes faster recovery, lost counters and mixed ranges',()=>{
 assert.deepEqual(fittingChange('Attack recovery','0.82 s','0.46 s'),{tone:'gain',text:'0.36 s faster'});
 assert.deepEqual(fittingChange('Counter damage','5','3'),{tone:'cost',text:'−2'});
 assert.deepEqual(fittingChange('Armor','2','3'),{tone:'gain',text:'+1'});
 assert.deepEqual(fittingChange('Reach','1.8 tiles','1–3 tiles'),{tone:'mixed',text:'1.2 tiles farther · Larger blind spot'});
 assert.equal(fittingChange('Reach','1.8 tiles','—'),undefined);
 assert.equal(fittingChange('Attack recovery','—','0.46 s'),undefined);
 assert.equal(fittingChange('Field gear','Field bow','Sounding rod'),undefined);
});

test('more time on an exposed seal is beneficial, unlike longer attack recovery',()=>{
 assert.deepEqual(fittingChange('First gold seal','1.80 s','2.15 s'),{tone:'gain',text:'0.35 s longer'});
 assert.deepEqual(fittingChange('First gold seal','2.15 s','1.80 s'),{tone:'cost',text:'0.35 s shorter'});
});
