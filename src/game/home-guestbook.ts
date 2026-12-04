import {paperDuckSchema} from './paper-duck.ts';
import {z} from 'zod';
import type {Stop} from './world.ts';

export const HOME_GUESTBOOK_PROP={x:4.85,y:12.6};
export const HOME_GUESTBOOK_STOP:Stop={
 id:'home-guestbook',
 name:'Guestbook',
 point:{x:6,y:12.6},
 doorArea:[4.1,11.55,1.5,1.85],
 text:'Leave a note if your host has opened the guestbook.',
};

export const HOME_NOTE_LIMIT=12;
export const HOME_NOTE_STAMPS={
  welcome:'Felt right at home.',
  decor:'Five stars for the decorating.',
  clipboard:'Would visit again. Brought no clipboard.',
  tea:'Officially approved for tea.',
} as const;
export const HOME_NOTE_IDS=['welcome','decor','clipboard','tea'] as const;
export const HOME_NOTE_LABELS={welcome:'Warm welcome',decor:'Great decor',clipboard:'No clipboard',tea:'Tea approved'} as const;

const guestId=z.string().regex(/^[A-Za-z0-9_-]{1,32}$/);
const plotId=z.string().regex(/^[1-9][0-9]{0,17}$/);
const entry={
  guestId,stamp:z.enum(HOME_NOTE_IDS),at:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
};
const entries=z.array(z.object(entry).strict()).max(HOME_NOTE_LIMIT)
  .refine(notes=>new Set(notes.map(note=>note.guestId)).size===notes.length);
export const homeGuestbookNotesSchema=entries;
export const homeGuestbookSchema=z.object({
  plotId,open:z.boolean(),mine:z.boolean(),
  duck:paperDuckSchema.optional(),
  notes:z.array(z.object({...entry,name:z.string().min(1).max(64)}).strict()).max(HOME_NOTE_LIMIT)
    .refine(notes=>new Set(notes.map(note=>note.guestId)).size===notes.length),
}).strict();
export type HomeGuestbook=z.infer<typeof homeGuestbookSchema>;

export const homeGuestbookActionSchema=z.discriminatedUnion('kind',[
  z.object({kind:z.literal('set-open'),open:z.boolean()}).strict(),
  z.object({kind:z.literal('sign'),stamp:z.enum(HOME_NOTE_IDS)}).strict(),
  z.object({kind:z.literal('remove'),guestId}).strict(),
  z.object({kind:z.literal('ducks-open'),enabled:z.boolean()}).strict(),
  z.object({kind:z.literal('leave-duck')}).strict(),
  z.object({kind:z.literal('remove-duck')}).strict(),
]);
export type HomeGuestbookAction=z.infer<typeof homeGuestbookActionSchema>;
