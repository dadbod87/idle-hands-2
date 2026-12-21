import {z} from 'zod';
import {HOLLOW_HEALTH,HOLLOW_FOE_HEALTH} from './briar-hollow-room.ts';

const point=z.object({x:z.number().finite(),y:z.number().finite()}).strict();
const rush=z.object({kind:z.enum(['lunge','sweep']),from:point,target:point}).strict();
export const briarIntentSchema=z.object({
 id:z.uuid(),encounter:z.uuid(),action:z.enum(['strike','eat','press-print','restart','practice-mossward']),
}).strict();
export type BriarIntent=z.infer<typeof briarIntentSchema>;

export const briarPracticeViewSchema=z.object({
 encounter:z.uuid(),sequence:z.number().int().positive(),serverAt:z.number().finite(),
 field:z.object({
  player:point,health:z.number().int().min(0).max(HOLLOW_HEALTH),snack:z.boolean(),
  foe:z.object({
   variant:z.literal('mossward').optional(),
   position:point,health:z.number().int().min(0).max(HOLLOW_FOE_HEALTH),
   phase:z.enum(['patrol','returning','chase','warning','opening','cleared']),until:z.number().finite(),warning:rush.nullable(),
  }).strict(),
  pairStep:z.union([z.literal(1),z.literal(2)]).optional(),rematch:z.literal(true).optional(),readyAt:z.number().finite().optional(),
  effectUntil:z.number().finite(),message:z.string().max(100),
 }).strict(),
}).strict();
export const briarEnvelopeSchema=z.object({
 playerId:z.string().min(1).max(32),serverInstance:z.uuid(),view:briarPracticeViewSchema.nullable(),
}).strict();
export type BriarPracticeView=z.infer<typeof briarPracticeViewSchema>;
export type BriarPracticeReply={ok:boolean;message:string;view:BriarPracticeView|null;replayed?:true};
