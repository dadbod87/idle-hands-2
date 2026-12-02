import assert from 'node:assert/strict';
import test from 'node:test';
import {confirmFit,firstFit,inspectFit} from '../src/design/field-kit-fit.ts';

test('two-handed gear previews the shield and weapon being packed before any change',()=>{
 const state=firstFit();
 const plan=inspectFit(state,'bow');
 assert.deepEqual(plan.packed,['blade','buckler']);
 assert.deepEqual(state,{revision:0,main:'blade',off:'buckler'});
 const next=confirmFit(state,plan)!;
 assert.deepEqual(next,{revision:1,main:'bow',off:null});
 assert.equal(confirmFit(next,plan),null);
});

test('a shield can pair with a free hand and preserves a packed two-handed weapon',()=>{
 const state=confirmFit(firstFit(),{item:'maul',revision:0})!;
 const ready=inspectFit(state,'buckler');
 assert.deepEqual(ready.packed,['maul']);
 const shield=confirmFit(state,ready)!;
 const sword=inspectFit(shield,'blade');
 assert.deepEqual(sword.packed,[]);
 assert.deepEqual(confirmFit(shield,sword),{revision:3,main:'blade',off:'buckler'});
 assert.equal(confirmFit(shield,{item:'buckler',revision:shield.revision}),shield);
});
