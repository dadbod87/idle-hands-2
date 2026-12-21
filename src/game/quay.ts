import type {Stop,World} from './world.ts';

// This is the public footpath. The standalone coastal study has its own
// logbook, inventory and economy. Nothing is imported from a local profile.
export const QUAY_ENTRY={x:15.5,y:4.55};
export const QUAY_FORK={x:44.6,y:20.2};
export const QUAY_ROAD={
 id:'mossbank-quay',name:'Bellwether Quay',point:QUAY_FORK,transition:'quay',
 arrival:QUAY_ENTRY,doorArea:[43.55,17.7,3.9,3.25],
 text:'Follow the striped pennant downhill. A safe shore walk leads back here.',
} satisfies Stop;
export const STEPS={
 id:'quay-steps',name:'Tide steps · Mossbank',point:{x:15.5,y:2.55},transition:'mossbank',
 arrival:QUAY_FORK,doorArea:[13.6,.25,5,3.25],text:'Up the steps to the fork. The Inkwood road leads home.',
} satisfies Stop;

export const MARKS=['wall','rope','lamp'] as const;
export type Mark=typeof MARKS[number];
export const TIDE_MARKS={
 wall:{id:'quay-wall',name:'High-water line',point:{x:3.05,y:9.65},doorArea:[0,6.2,5,3.2],
  text:'A red line above three rows of barnacles. “The tide came up to here. It declined to sign.”'},
 rope:{id:'quay-rope',name:'Striped mooring',point:{x:27.5,y:12.45},doorArea:[27.75,8.2,3.75,4.15],
  text:'The green band is dry. A crab has tied a perfect bow around the only loose end.'},
 lamp:{id:'quay-lamp',name:'Iona · lamp shop',point:{x:16,y:12.35},doorArea:[11.75,6.25,8.5,5.85],
  text:'Iona angles the brass hood toward the bay. “It used to point at my kitchen. Very safe for the soup.”'},
} satisfies Record<Mark,Stop>;
const beachPoint={x:18.25,y:14.35};
export const BEACH={
 id:'quay-beach',name:'Signal beach',point:beachPoint,standAt:beachPoint,
 doorArea:[15.65,15.22,6.2,4.55],
 text:'Two waves bring the Secretary of Seals. He accepts all official sandwiches.',
} satisfies Stop;
export const QUAY_WORLD:World={
 width:32,height:22,
 blocked:[
  [0,0,13.7,3.2],[18.3,0,13.7,3.2], // banks either side of the tide steps
  [0,16.6,32,5.4], // dry sand ends just above the foam
  [0,7.5,4.65,1.55],[28.1,10.6,3.9,1.45],
  [11.9,8.45,8.2,3.1],[14,11.55,1.35,.48],
 ],
 stops:[STEPS,...MARKS.map(id=>TIDE_MARKS[id]),BEACH],
};
export const TIDE_AWARDS={
 wall:'quay-wall-v1',rope:'quay-rope-v1',lamp:'quay-lamp-v1',
} as const;
export function tideMarks(awards:unknown){
 if(!Array.isArray(awards))return [];
 return MARKS.filter(mark=>awards.includes(TIDE_AWARDS[mark]));
}
export function ownsQuayPrint(awards:unknown){return tideMarks(awards).length===MARKS.length;}
export function markAt(id:string){return MARKS.find(mark=>TIDE_MARKS[mark].id===id);}

// A brief shared greeting. The server pairs two distinct, present residents.
// A visit never earns another player's readings or changes the workshop.
export const CALL_MS=15_000;
export const VISIT_MS=10_000;
type Feet={x:number;y:number};
type Walker={id:string;room:string;position:Feet};
export function onSignalBeach(feet:Feet){
 return Math.hypot(feet.x-BEACH.point.x,feet.y-BEACH.point.y)<=1.85;
}
export function beachApproach(id:string,peers:readonly Walker[]){
 const {x,y}=BEACH.point;
 const near=peers.filter(p=>p.id!==id&&p.room==='quay'&&Math.hypot(p.position.x-x,p.position.y-y)<5);
 if(!near.length)return;
 // Choose an open side when a coworker is already standing on the sand.
 // Residents approaching together break a tie by their stable IDs.
 const other=near.find(p=>onSignalBeach(p.position));
 const left=other?other.position.x>=x:near.every(p=>p.id>id);
 return {x:x+(left?-1.16:1.16),y};
}
export class ShoreGreetings{
 private waiting=new Map<string,number>();
 leave(id:string){this.waiting.delete(id);}
 wave(id:string,now:number,here:ReadonlySet<string>){
  this.leave(id);
  if(!here.has(id))return;
  for(const [peer,end] of this.waiting){
   this.leave(peer);
   if(end>now&&here.has(peer))return peer;
  }
  this.waiting.set(id,now+CALL_MS);
 }
}
