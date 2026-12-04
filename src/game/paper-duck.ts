import {z} from 'zod';

export const PAPER_DUCK_MINUTES=30;
export const PAPER_DUCK_MS=PAPER_DUCK_MINUTES*60_000;
export const PAPER_DUCK_COOLDOWN=12*60*60_000;
export const PAPER_DUCK_ART='/art/homes/guestbook-paper-duck.svg';
export const paperDuckSchema=z.object({
 readyAt:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
 active:z.object({
  name:z.string().min(1).max(40),
  until:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
 }).strict().optional(),
}).strict();
export type PaperDuck=z.infer<typeof paperDuckSchema>;
