import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {CHAT_HISTORY_LIMIT,CHAT_HISTORY_MS,CHAT_NEARBY_TILES,canHearChat,chatInputSchema} from '../src/game/nearby-chat.ts';
import {NearbyChat} from '../server/nearby-chat.ts';

const sender={id:'aster',name:'Aster'};
const recipients=()=>new Set(['aster','bea']);
const serverInstance=randomUUID();
const draft=(text:string)=>({id:randomUUID(),room:'square' as const,text,serverInstance});

test('Nearby chat takes one line, preserves literal markup and verifies the distance and room boundary',()=>{
 assert.equal(chatInputSchema.parse(draft('  <b>Town paperwork</b>  ')).text,'<b>Town paperwork</b>');
 for(const text of ['','   ','Two\nlines','silent\u202ereorder','x'.repeat(181)])
  assert.equal(chatInputSchema.safeParse(draft(text)).success,false);
 const feet={room:'square',position:{x:5,y:5}};
 assert.equal(canHearChat(feet,{room:'square',position:{x:5+CHAT_NEARBY_TILES,y:5}}),true);
 assert.equal(canHearChat(feet,{room:'square',position:{x:5+CHAT_NEARBY_TILES+.01,y:5}}),false);
 assert.equal(canHearChat(feet,{...feet,room:'mossbank'}),false);
 assert.equal(canHearChat({...feet,room:'home'},{...feet,room:'home'}),false);
});

test('Nearby chat commits one entry per ID for its original audience, keeps the journal bounded and expires it',()=>{
 const chat=new NearbyChat();
 const start=100_000,input=draft('The mayor is a clipboard.');
 const first=chat.submit(sender,input,start,recipients);
 assert.ok(first.ok&&!first.replayed);
 const replay=chat.submit(sender,input,start+1,()=>{throw Error('Replay evaluated a new audience');});
 assert.deepEqual(replay,{...first,replayed:true});
 const changed=chat.submit(sender,{...input,text:'Another joke.'},start+1,recipients);
 assert.ok(!changed.ok&&changed.status===409);
 assert.equal(chat.history('casey',start+1).length,0);
 assert.deepEqual(chat.history('bea',start+1),[first.entry]);
 const tooSoon=chat.submit(sender,draft('A new one'),start+1999,recipients);
 assert.ok(!tooSoon.ok&&tooSoon.status===429);
 assert.deepEqual(chat.history('bea',start+CHAT_HISTORY_MS),[]);

 const later=start+CHAT_HISTORY_MS+1;
 for(let index=0;index<CHAT_HISTORY_LIMIT+5;index++){
  const result=chat.submit(sender,draft('Joke '+index),later+index*11_000,recipients);
  assert.ok(result.ok);
 }
 const journal=chat.history('bea',later+(CHAT_HISTORY_LIMIT+5)*11_000);
 assert.equal(journal.length,CHAT_HISTORY_LIMIT);
 assert.equal(journal[0]?.text,'Joke 5');
 assert.equal(journal.at(-1)?.text,'Joke 44');
});

test('Chat flood controls admit six sends per rolling minute and reject when the confirmed stream is absent',()=>{
 const chat=new NearbyChat(),at=20_000;
 const absent=chat.submit(sender,draft('I am away'),at,()=>new Set(['bea']));
 assert.ok(!absent.ok&&absent.status===409);
 for(let count=0;count<6;count++)assert.ok(chat.submit(sender,draft(String(count)),at+2_000*count,recipients).ok);
 const extra=chat.submit(sender,draft('Too soon'),at+12_000,recipients);
 assert.ok(!extra.ok&&extra.status===429);
 assert.ok(chat.submit(sender,draft('Back again'),at+60_000,recipients).ok);
});
