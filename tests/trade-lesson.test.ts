import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tradeLesson,practicedTrade,TRADE_PRACTICE_REPEAT_MS} from '../src/game/trade-practice.ts';

test('the trade guide agrees with server credit at the exact boundary, separates trades and counts garment work',()=>{
 const t=100;
 const state=practicedTrade(practicedTrade(undefined,'mend-jerkin',t),'repair-riveted',t+32)!;
 const tailor=tradeLesson('tailoring',state,1);
 assert.equal(tailor.remaining,3);
 assert.equal(tradeLesson('smithing',state,12).remaining,1);
 assert.deepEqual(tailor.repeats,[{name:'Mend jerkin',readyAt:t+TRADE_PRACTICE_REPEAT_MS}]);
 const at=tailor.repeats[0]!.readyAt;
 assert.equal(practicedTrade(state,'mend-jerkin',at-1),undefined);
 assert.equal(practicedTrade(state,'mend-jerkin',at)?.tailoring,2);
 assert.equal(tradeLesson('tailoring',{...state,tailoring:26},1).repeats.length,0);
 assert.equal(tradeLesson('smithing',practicedTrade(undefined,'collect-stamp',0)).repeats.length,0);
});
