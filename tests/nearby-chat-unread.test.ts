import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ChatUnread} from '../src/ui/chat-unread.ts';
import {CHAT_HISTORY_MS,type NearbyMessage} from '../src/game/nearby-chat.ts';
test('nearby badge ignores self, mutes, open journal, repeated delivery and expired or displaced messages',()=>{
 const unread=new ChatUnread();
 const msg=(sequence:number):NearbyMessage=>({sequence,id:crypto.randomUUID(),senderId:'nell',senderName:'Nell',sentAt:sequence,room:'square',text:'Hello'});
 const rows=[1,2,3,4,5,6].map(msg);
 unread.receive(rows[0],7,'nell',false,false);
 unread.receive(rows[1],7,'box',true,false);
 unread.receive(rows[2],7,'box',false,true);
 for(const row of [rows[3],rows[3],rows[4],rows[5]])unread.receive(row,7,'box',false,false);
 assert.deepEqual(unread.check(7,rows),{count:3,until:4+CHAT_HISTORY_MS});
 assert.equal(unread.check(4+CHAT_HISTORY_MS,rows).count,2);
 assert.equal(unread.check(4+CHAT_HISTORY_MS,rows.slice(-1)).count,1);
 unread.clear();
 assert.deepEqual(unread.check(9,rows),{count:0,until:null});
});
