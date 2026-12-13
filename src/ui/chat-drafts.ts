import {CHAT_MAX_LENGTH,type ChatRoom} from '../game/nearby-chat.ts';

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
  ['Thanks','Thanks! I’ll leave your name out of the incident report.'],
 ] as const;
}
export function appendDraft(current:string,line:string){
 const result=current+(current&&!/\s$/.test(current)?' ':'')+line;
 return result.length<=CHAT_MAX_LENGTH?result:null;
}
