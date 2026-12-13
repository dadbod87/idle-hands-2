import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CHAT_ROOMS,CHAT_MAX_LENGTH,chatInputSchema} from '../src/game/nearby-chat.ts';
import {appendDraft,chatDrafts} from '../src/ui/chat-drafts.ts';

test('nearby phrases fit the actual chat schema and never truncate existing text',()=>{
 for(const room of CHAT_ROOMS)for(const [,text] of chatDrafts(room)){
  chatInputSchema.parse({room,text,id:crypto.randomUUID(),serverInstance:crypto.randomUUID()});
  assert.equal(appendDraft('',text),text);
  assert.equal(appendDraft('Hi!',text),'Hi! '+text);
  assert.equal(appendDraft('Hi! ',text),'Hi! '+text);
  assert.equal(appendDraft('a'.repeat(CHAT_MAX_LENGTH-text.length),text),null);
 }
 assert.match(chatDrafts('hidden-valley')[0][1],/Hidden Valley/);
});
