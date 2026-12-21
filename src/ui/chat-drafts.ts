import {CHAT_MAX_LENGTH,CHAT_HISTORY_MS,type NearbyMessage,type ChatRoom} from '../game/nearby-chat.ts';

// An invitation is ordinary editable chat. Only exact, locally authored
// text can offer a trip, never an arbitrary player-supplied route.
export const meetings={
 square:[
  {id:'cafe',place:'the café',line:'Meet me at the café? I’ve booked a table for two and a radish.'},
  {id:'bridge',place:'the bridge committee',line:'Meet me at the bridge committee? We can cross that meeting when we get to it.'},
 ],
 quay:[
  {id:'quay-lamp',place:'the lamp shop',line:'Meet me under Iona’s lamp? We can wave to the soup.'},
  {id:'quay-rope',place:'the striped mooring',line:'Meet me by the green stripe? The crab has saved us a spot.'},
 ],
 mossbank:[
  {id:'mossbank-mill',place:'the sawmill',line:'Meet me at the sawmill? I think Wren saw us coming.'},
  {id:'mossbank-flume',place:'the flume landing',line:'Meet me at the flume landing? Bring your second-best socks.'},
 ],
 'hidden-valley':[
  {id:'valley-overlook',place:'the terrace overlook',line:'Meet me at the terrace overlook? The view has agreed to be spectacular.'},
  {id:'valley-cider-court',place:'the cider court',line:'Meet me at the cider court? I have a pressing question.'},
 ],
} as const;

export function meetingFor(entry:NearbyMessage,room:string,now:number){
 if(entry.room!==room||entry.sentAt+CHAT_HISTORY_MS<=now)return;
 return meetings[entry.room].find(stop=>entry.text===stop.line);
}

const meetingPlaces={
 square:'Meet me in the town square?',
 quay:'Meet me at Bellwether Quay?',
 mossbank:'Meet me at Mossbank?',
 'hidden-valley':'Meet me in Hidden Valley?',
};
export function chatDrafts(room:ChatRoom){
 return [
  ['Meet up',meetingPlaces[room]],
  ...meetings[room].map(stop=>['Meet at '+stop.place,stop.line] as const),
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
