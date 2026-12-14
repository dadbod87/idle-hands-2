import {CHAT_MAX_LENGTH,CHAT_HISTORY_MS,type NearbyMessage,type ChatRoom} from '../game/nearby-chat.ts';

const meetingPlaces={
 square:'Meet me in the town square?',
 mossbank:'Meet me at Mossbank?',
 'hidden-valley':'Meet me in Hidden Valley?',
};
export function chatDrafts(room:ChatRoom){
 return [
  ['Meet up',meetingPlaces[room]],
  ['Need a hand','Anyone free to help with a quest?'],
  ['Find a crafter','Anyone here taking crafting orders?'],
  ['Briar Hollow','Who’s up for Briar Hollow? I owe the bear an apology.'],
  ['Workshop visit','Want to compare workshop layouts? I need a second opinion on a suspicious chair.'],
  ['Dodge practice','Anyone practicing dodges? The bear and I disagree about whose turn it was.'],
  ['Bow politely','*bows so low the hat stays behind*'],
  ['Applaud','*applauds with both idle hands*'],
  ['Thanks','Thanks! I’ll leave your name out of the incident report.'],
 ] as const;
}
export function appendDraft(current:string,line:string){
 const result=current+(current&&!/\s$/.test(current)?' ':'')+line;
 return result.length<=CHAT_MAX_LENGTH?result:null;
}

export function recentNames(entries:readonly NearbyMessage[],resident:string,room:ChatRoom,muted:ReadonlyMap<string,string>,now:number){
 const seen=new Set<string>();
 for(let index=entries.length-1;index>=0&&seen.size<4;index--){
  const entry=entries[index]!;
  if(entry.room!==room||entry.senderId===resident||muted.has(entry.senderId)||entry.sentAt+CHAT_HISTORY_MS<=now)continue;
  const name=entry.senderName.trim();
  if(name&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name))seen.add(name);
 }
 return [...seen];
}

export function addressDraft(current:string,name:string){
 const prefix=name+', ';
 if(current.startsWith(prefix))return current;
 const next=prefix+current;
 return next.length<=CHAT_MAX_LENGTH?next:null;
}
