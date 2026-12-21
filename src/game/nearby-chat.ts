import {z} from 'zod';
import type {Point} from './world.ts';

export const CHAT_ROOMS=['square','quay','mossbank','hidden-valley'] as const;
export const CHAT_MAX_LENGTH=180;
export const CHAT_HISTORY_LIMIT=40;
export const CHAT_HISTORY_MS=30*60_000;
export const CHAT_BUBBLE_MS=7_000;
export const CHAT_NEARBY_TILES=10;

const roomSchema=z.enum(CHAT_ROOMS);
export type ChatRoom=z.infer<typeof roomSchema>;
const residentSchema=z.string().regex(/^[a-z][a-z0-9-]{0,31}$/);
const idSchema=z.uuid();
const textSchema=z.string().max(CHAT_MAX_LENGTH)
 .transform(value=>value.trim())
 .refine(value=>value.length>0&&!/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/u.test(value),'Use one line of ordinary text.');
export const chatInputSchema=z.object({id:idSchema,room:roomSchema,text:textSchema,serverInstance:idSchema}).strict();
export type ChatInput=z.infer<typeof chatInputSchema>;
export const nearbyChatMessageSchema=z.object({
 id:idSchema,
 senderId:residentSchema,
 senderName:z.string().min(1).max(40),
 room:roomSchema,
 text:textSchema,
 sentAt:z.number().int().nonnegative(),
 sequence:z.number().int().positive(),
}).strict();
export type NearbyMessage=z.infer<typeof nearbyChatMessageSchema>;
export function chatRoom(room:unknown):room is ChatRoom{
 return room==='square'||room==='mossbank'||room==='quay'||room==='hidden-valley';
}
export function canHearChat(sender:{room:string;position:Point},listener:{room:string;position:Point}){
 return chatRoom(sender.room)&&sender.room===listener.room&&
  Math.hypot(sender.position.x-listener.position.x,sender.position.y-listener.position.y)<=CHAT_NEARBY_TILES;
}
