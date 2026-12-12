import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rehearsal} from './fair-fixture.ts';
import {apply,view,validSave} from './watch.ts';
import {fairPlan} from './fair.ts';

test('Shared fair pays out no currency, accepts one current pledge and rotates fruit at 36 lights',()=>{
 const s=rehearsal(35);
 const offer={type:'pledge',quantity:1,light:35} as const;
 const next=apply(s,'Finn',s.rev,offer,1e12,()=>0);
 assert(validSave(next));assert.equal(next.fair!.lights,36);
 assert.equal(next.players.Finn.market!.coins,s.players.Finn.market!.coins-25);
 assert.equal(next.players.Finn.market!.stock[0],s.players.Finn.market!.stock[0]-1);
 assert.deepEqual(next.players.Mara,s.players.Mara);
 assert.equal(apply(next,'Finn',s.rev,offer,1e12,()=>0),next);
 assert.equal(apply(next,'Mara',next.rev,offer,1e12,()=>0),next);
 assert.deepEqual(view(next,'Finn',1e12).fair,view(next,'Mara',1e12).fair);
 assert.equal(fairPlan(36).supply,1);
 assert.equal(rehearsal(108).fair!.lights,108);
});
test('No overpayment, negative gifts, stale quotes, cross-stage contribution or impossible saves',()=>{
 const s=rehearsal(5);
 for(const quantity of [0,-1,1.5,2,6,Infinity])assert.equal(apply(s,'Finn',s.rev,{type:'pledge',quantity,light:5},1e12,()=>0),s);
 assert(!validSave({...s,fair:{lights:NaN}}));
 assert(!validSave({...s,fair:{lights:s.rev*5+1}}));
});
