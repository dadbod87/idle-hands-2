import {CHAT_HISTORY_LIMIT,CHAT_HISTORY_MS,type ChatInput,type NearbyMessage} from '../src/game/nearby-chat.ts';

const RECENT_SENDS=6;
const RATE_WINDOW=60_000;
const SEND_GAP=2_000;

type ChatResult=
 | {ok:true;replayed:boolean;entry:NearbyMessage}
 | {ok:false;status:409|429;message:string};

/** In-process practice journal scoped to the original, connected audience. */
export class NearbyChat {
 private order=0;
 private lastClock=0;
 private receipts=new Map<string,NearbyMessage[]>();
 private journals=new Map<string,NearbyMessage[]>();

 private time(now:number){
  this.lastClock=Math.max(this.lastClock,now);
  return this.lastClock;
 }
 private unexpired(entries:NearbyMessage[]|undefined,now:number){
  return entries?.filter(entry=>now-entry.sentAt<CHAT_HISTORY_MS)??[];
 }
 expire(receivedAt:number){
  const at=this.time(receivedAt);
  for(const records of [this.receipts,this.journals])for(const [id,entries] of records){
   const current=this.unexpired(entries,at);
   if(current.length)records.set(id,current);
   else records.delete(id);
  }
 }
 history(residentId:string,receivedAt:number){
  const entries=this.unexpired(this.journals.get(residentId),this.time(receivedAt));
  this.journals.set(residentId,entries);
  return entries;
 }
 submit(sender:{id:string;name:string},input:ChatInput,now:number,audience:()=>Set<string>):ChatResult{
  const at=this.time(now);
  const receipts=this.unexpired(this.receipts.get(sender.id),at);
  this.receipts.set(sender.id,receipts);
  const earlier=receipts.find(entry=>entry.id===input.id);
  if(earlier){
   if(earlier.room!==input.room||earlier.text!==input.text)
    return {ok:false,status:409,message:'That message already has different text or a different location.'};
   return {ok:true,replayed:true,entry:earlier};
  }
  const previous=receipts.at(-1);
  if(previous&&at-previous.sentAt<SEND_GAP||
     receipts.filter(entry=>at-entry.sentAt<RATE_WINDOW).length>=RECENT_SENDS)
   return {ok:false,status:429,message:'Give the conversation a moment, then try again.'};
  const listeners=audience();
  if(!listeners.has(sender.id))
   return {ok:false,status:409,message:'Reconnect to nearby chat at your confirmed location before sending.'};
  const entry={id:input.id,senderId:sender.id,senderName:sender.name,room:input.room,text:input.text,sentAt:at,sequence:++this.order};
  receipts.push(entry);
  for(const id of listeners)
   this.journals.set(id,[...this.history(id,at),entry].slice(-CHAT_HISTORY_LIMIT));
  return {ok:true,replayed:false,entry};
 }
}
