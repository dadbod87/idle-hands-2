import {CHAT_HISTORY_LIMIT,CHAT_HISTORY_MS,type NearbyMessage} from '../game/nearby-chat.ts';

// Only local sequence numbers and deadlines. Never persist message content.
export class ChatUnread{
 private deadlines=new Map<number,number>();
 clear(){this.deadlines.clear();}
 receive(message:NearbyMessage,now:number,resident:string,muted:boolean,reading:boolean){
  if(!resident||reading||muted||message.senderId===resident||message.sentAt+CHAT_HISTORY_MS<=now)return;
  this.deadlines.set(message.sequence,message.sentAt+CHAT_HISTORY_MS);
 }
 check(now:number,entries:readonly NearbyMessage[]){
  const visible=new Set(entries.slice(-CHAT_HISTORY_LIMIT).map(row=>row.sequence));
  for(const [sequence,deadline] of this.deadlines)
   if(now>=deadline||!visible.has(sequence))this.deadlines.delete(sequence);
  return {count:this.deadlines.size,until:this.deadlines.size?Math.min(...this.deadlines.values()):null};
 }
}
