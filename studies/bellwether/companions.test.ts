import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,act,type State,type Move} from './coast.ts';
import {friends,unlocked} from './companions.ts';
import {sponsorLog} from './orders-fixture.ts';
const pick=(s:State,id:number)=>act(s,{type:'companion',id});
test('old logs gain no automatic follower and an invitation changes only appearance',()=>{
 const {s,moves}=sponsorLog(1);
 assert.equal(s.friend,null);
 assert.deepEqual(unlocked(s),[true,true,false,false,false,false,false]);
 const next=pick(s,1);
 assert.deepEqual(next,{...s,friend:1,rev:s.rev+1});
 assert.equal(pick(next,1),next);
 assert.deepEqual(pick(next,-1),{...s,friend:null,rev:s.rev+2});
 const log:Move[]=[...moves,{type:'companion',id:1}];
 assert.deepEqual(log.reduce((a,m)=>act(a,m),empty()),next);
 const dive=act(next,{type:'dive',id:0});
 assert(dive.dive);
 assert.equal(pick(dive,0),dive);
});
test('campaign tracks are independent and the final sail earns a companion',()=>{
 const s=empty();
 for(const id of [-5,-1,0,1,2,3,4,5,6,7,NaN,1.2])assert.equal(pick(s,id),s);
 s.survey=[2,1,0];s.book=14;s.glass.completed=1;s.medals[2]=1;s.fleet.launched=11;s.restored=3;
 assert.equal(pick(s,6),s);
 s.fleet.launched++;
 assert.equal(unlocked(s).length,friends.length);
 for(const id of friends.keys())assert.equal(pick(s,id).friend,id);
});
