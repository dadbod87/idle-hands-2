import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesChat} from '../src/ui/chat-find.ts';
import {CHAT_HISTORY_MS} from '../src/game/nearby-chat.ts';

test('Nearby search combines speaker, place and literal terms inside the history window',()=>{
 const fields=['Jun','Hidden Valley','My café owes the bear $5.'];
 const match=(q:string,age=50)=>matchesChat(q,fields,10,10+age);
 assert.ok(match('  cafe JUN   VALLEY $5 '));
 assert.ok(match('bear',CHAT_HISTORY_MS-1));
 assert.equal(match('bear',CHAT_HISTORY_MS),false);
 for(const query of ['  ','jun marlow','.*','mossbank','['])assert.equal(match(query),false);
});
