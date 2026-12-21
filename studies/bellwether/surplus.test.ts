import test from 'node:test';
import assert from 'node:assert/strict';
import {townHistory} from './restoration-fixture.ts';
import {view,apply,validSave,launch} from './watch.ts';
import {hour} from './restoration.ts';

test('Surplus keeps a recipe and both shifts, pays once and leaves the other seat untouched',()=>{
 const {s,now}=townHistory(0);
 const quote=view(s,'Mara',now).surplus;
 assert.deepEqual(quote.reserved,[3,2,0]);
 const move={type:'surplus',key:quote.key} as const;
 const next=apply(s,'Mara',s.rev,move,now,()=>99);
 assert(validSave(next));
 assert.deepEqual(next.players.Mara.market!.stock,[3,2,0]);
 assert.equal(next.players.Mara.market!.coins,s.players.Mara.market!.coins+quote.total);
 assert.deepEqual(s.players.Finn,next.players.Finn);
 assert.equal(apply(next,'Mara',next.rev,move,now,()=>99),next);
 assert.equal(apply(s,'Mara',s.rev,{...move,key:move.key+'0'},now,()=>99),s);
 assert.equal(view(launch(),'Mara',now).surplus.total,4);
});
test('Construction reserves upcoming supplies, then releases them after completion',()=>{
 const {s,now}=townHistory(4);
 const quote=view(s,'Mara',now).surplus;
 assert.deepEqual(quote.reserved,[2,4,0]);
 assert.deepEqual(view(s,'Mara',now+12*hour).surplus,quote);
 const end=townHistory(36);
 assert.deepEqual(view(end.s,'Mara',end.now+36*hour).surplus.reserved,[2,1,0]);
});
