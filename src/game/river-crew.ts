import {z} from 'zod';
import type {SharedRiverSurvey} from './river-survey.ts';
import type {Point,Room,Stop} from './world.ts';

export const RIVER_CREW_AWARD='riverwalk-crew-v1';
export const RIVER_CREW_WINDOW=60_000;
export const CREW_SIDES=['upstream','downstream'] as const;
export type CrewSide=typeof CREW_SIDES[number];
export const RIVER_GAUGES={
 upstream:{id:'river-crew-upstream',name:'Upstream gauge',point:{x:65.9,y:14.8},
  text:'Hold this bank’s reading for a second resident at the downstream gauge.'},
 downstream:{id:'river-crew-downstream',name:'Downstream gauge',point:{x:75.7,y:14.8},
  text:'Take the second reading when someone signals from the upstream gauge.'},
} as const satisfies Record<CrewSide,Stop>;
export const CREW_CARD={
 id:'river-crew-card',
 name:'Two banks, one clipboard',art:'/art/river/river-crew-card.svg',
 alt:'River survey clipboard with two flagged gauges and a brass seal',
 story:'Both gauges agree. The clipboard is taking the credit.',
} as const;

export const ownsRiverCrewCard=(awards:unknown)=>Array.isArray(awards)&&awards.includes(RIVER_CREW_AWARD);

export const riverCrewSchema=z.object({
 own:z.enum(['unrecorded','ready','earned']),
 hold:z.object({
  side:z.enum(CREW_SIDES),
  until:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  mine:z.boolean(),
 }).strict().nullable(),
}).strict();
export type RiverCrew=z.infer<typeof riverCrewSchema>;
export const emptyCrew:Readonly<RiverCrew>={own:'unrecorded',hold:null};

export const canReadCrewGauge=(survey:SharedRiverSurvey|undefined)=>!!survey&&survey!=='unavailable'&&survey.recorded.length>0;
export const crewOther=(side:CrewSide):CrewSide=>side==='upstream'?'downstream':'upstream';
export function crewArea(position:{room:Room;position:Point}){
 const {x,y}=position.position;
 return position.room==='square'&&x>=60&&x<=82&&y>=12&&y<=20;
}
