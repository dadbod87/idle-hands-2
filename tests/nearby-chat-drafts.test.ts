import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CHAT_ROOMS,CHAT_HISTORY_MS,CHAT_MAX_LENGTH,chatInputSchema} from '../src/game/nearby-chat.ts';
import {appendDraft,chatDrafts,addressDraft,recentNames} from '../src/ui/chat-drafts.ts';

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

test('addressing a nearby speaker respects room, recency, mute and the whole existing draft',()=>{
 const entries=['Jun','Pip','Jun','Self','Away','Muted','Old','Bad\nName'].map(senderName=>({
  id:crypto.randomUUID(),sequence:1,senderName,senderId:senderName.toLowerCase(),text:'hello',
  sentAt:senderName==='Old'?0:1,room:senderName==='Away'?'mossbank' as const:'square' as const,
 }));
 assert.deepEqual(recentNames(entries,'self','square',new Map([['muted','Muted']]),CHAT_HISTORY_MS),['Jun','Pip']);
 assert.equal(addressDraft('Need help?','Jun'),'Jun, Need help?');
 assert.equal(addressDraft('Jun, Need help?','Jun'),'Jun, Need help?');
 assert.equal(addressDraft('x'.repeat(178),'Jun'),null);
});

import {meetings,meetingFor} from '../src/ui/chat-drafts.ts';
import {Session} from '../src/game/session.ts';

test('nearby invitations offer only authored same-room walks to reachable non-door stops',()=>{
 for(const room of CHAT_ROOMS)for(const meeting of meetings[room]){
  const entry={room,text:meeting.line,id:crypto.randomUUID(),senderId:'pip',senderName:'Pip',sentAt:1,sequence:2};
  assert.equal(meetingFor(entry,room,CHAT_HISTORY_MS)?.id,meeting.id);
  assert.equal(meetingFor(entry,room,CHAT_HISTORY_MS+1),undefined);
  assert.equal(meetingFor(entry,'elsewhere',1),undefined);
  assert.equal(meetingFor({...entry,text:'No! '+entry.text},room,1),undefined);
  const session=new Session(undefined,undefined,true);
  session.enter(room);
  const goal=session.stops.find(s=>s.id===meeting.id)!;
  assert.ok(goal&&!goal.transition);
  assert.ok(session.walk(goal.point),meeting.id);
 }
});
