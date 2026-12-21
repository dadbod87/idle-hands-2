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

test('Nearby speaker scope uses identity even for identical names and observes expiry',()=>{
 const match=(scope:string,mine:boolean,query='',age=1)=>
  matchesChat(query,['Nell','Nell, Tea?'],0,age,scope,mine);
 for(const mine of [true,false]){
  assert.equal(match('mine',mine),mine);
  assert.equal(match('others',mine,'nell'),!mine);
  assert.equal(match('mine',mine,'coffee'),false);
  assert.equal(match('others',mine,'',CHAT_HISTORY_MS),false);
  assert.equal(match('mine',mine,'tea',CHAT_HISTORY_MS),false);
 }
});

test('Named speaker search separates matching display names and never keeps expired messages',()=>{
 const match=(id:string,mine=false,age=1)=>matchesChat('',['Nell','Town square','Tea?'],0,age,'speaker:a',mine,id);
 assert.equal(match('a'),true);
 assert.equal(match('b'),false);
 assert.equal(match('a',true),false);
 assert.equal(match('a',false,CHAT_HISTORY_MS),false);
 assert.equal(matchesChat('tea',['Nell','Tea?'],0,1,'speaker:a',false,'b'),false);
});
