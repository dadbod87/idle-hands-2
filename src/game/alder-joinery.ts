import {z} from 'zod';
import type {Stop} from './world.ts';

export const ALDER_RACK={
 id:'mossbank-alder-rack',name:'Alder drying rack',point:{x:19.6,y:24.5},
 text:'Wren keeps offcuts here. The straighter pieces are drying for small projects.',
} as const satisfies Stop;
export const ALDER_DRY_MS=24*60*60_000;
export const BIRD_BOX_MS=45*60_000;
export const BIRD_BOX_SUPPLIES=1;
export const BIRD_BOX={
 id:'alder-bird-box',name:'Alder bird box',art:'/art/mossbank/alder-bird-box.svg',
 story:'Vacancy. Seeded applicants preferred.',
} as const;
export const ALDER_ACTIONS=['take-offcut','start-bird-box','collect-bird-box'] as const;
export type AlderAction=typeof ALDER_ACTIONS[number];
const timestamp=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const alderJoinerySchema=z.object({
 first:timestamp.nullable(),second:timestamp.nullable(),
 started:timestamp.nullable(),collected:timestamp.nullable(),
}).strict().refine(s=>
 (s.second===null||s.first!==null&&s.second>=s.first+ALDER_DRY_MS)&&
 (s.started===null||s.second!==null&&s.started>=s.second&&s.started<=Number.MAX_SAFE_INTEGER-BIRD_BOX_MS)&&
 (s.collected===null||s.started!==null&&s.collected>=s.started+BIRD_BOX_MS),
);
export type AlderJoinery=z.infer<typeof alderJoinerySchema>;
export const emptyAlder:Readonly<AlderJoinery>={first:null,second:null,started:null,collected:null};

export const alderOffcuts=(state:AlderJoinery)=>state.started===null?Number(state.first!==null)+Number(state.second!==null):0;
export const alderDryAt=(state:AlderJoinery)=>state.first!==null&&state.second===null?state.first+ALDER_DRY_MS:null;
export const birdBoxReadyAt=(state:AlderJoinery)=>state.started===null?null:state.started+BIRD_BOX_MS;

export function alderReturnDeadline(state:AlderJoinery|undefined){
 if(!state||state.collected!==null)return null;
 return birdBoxReadyAt(state)??alderDryAt(state);
}
export function readyAlderTitle(state:AlderJoinery|undefined,now:number){
 const due=alderReturnDeadline(state);
 return due===null||due>now?null:state?.started==null?'An alder offcut is dry':'Your alder bird box is ready';
}

type Change={next:AlderJoinery;supplies:number;message:string}|{message:string};
export function workAlder(before:AlderJoinery,action:AlderAction,now:number,supplies:number):Change{
 if(!timestamp.safeParse(now).success||now<Math.max(before.first??0,before.second??0,before.started??0,before.collected??0))
  return {message:'The workshop clock moved backwards. Your work is safe.'};
 if(before.collected!==null)return {message:'Your alder bird box is already packed.'};
 if(action==='take-offcut'){
  if(before.started!==null||before.second!==null)return {message:'You already have the alder for this box.'};
  const drying=alderDryAt(before);
  if(drying!==null&&now<drying)return {message:'The next offcut is still drying.'};
  if(now>Number.MAX_SAFE_INTEGER-ALDER_DRY_MS)return {message:'The drying deadline could not be set.'};
  const next=before.first===null?{...before,first:now}:{...before,second:now};
  return {next,supplies:0,message:before.first===null?'First alder offcut packed. Wren will have another tomorrow.':'Second alder offcut packed.'};
 }
 if(action==='start-bird-box'){
  if(before.started!==null)return {message:'Wren is already building your bird box.'};
  if(alderOffcuts(before)<2||supplies<BIRD_BOX_SUPPLIES)return {message:'Bring two alder offcuts and one Supply.'};
  if(now>Number.MAX_SAFE_INTEGER-BIRD_BOX_MS)return {message:'The building deadline could not be set.'};
  return {next:{...before,started:now},supplies:BIRD_BOX_SUPPLIES,message:'Bird box ordered. The alder and Supply are reserved.'};
 }
 const ready=birdBoxReadyAt(before);
 if(ready===null||now<ready)return {message:'The bird box is still at the rack.'};
 return {next:{...before,collected:now},supplies:0,message:'Alder bird box packed. Wren will be expecting a tenant.'};
}
