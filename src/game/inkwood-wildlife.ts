import type {TownPhase,TownWeather} from './town-climate.ts';
import {readParcel} from './unclaimed-parcel.ts';

export const wildlifeKey='ih2:solo:field-sketches:v1';
export const animals=['fox','owl','snail'] as const;
export type Animal=typeof animals[number];
export type Site='trailhead'|'old-sign'|'lookout';
export type Sketchbook={active:Animal|null;pages:Animal[]};
type Store=Pick<Storage,'getItem'|'setItem'>;

export const sightings={
 fox:{name:'Inkbrush fox',site:'trailhead',trail:'Little black socks have stamped four neat commas on the stump paperwork.',
  cue:'The fox leans out to sniff your sleeve. Both ears flatten every time the pencil scratches.',
  action:'Put the pencil down and wait',miss:'Offer a signed autograph',
  wrong:'The fox declines to sign anything without a vole present.',
  note:'Wait for the ears to stand up. The tail writes its own signature in the leaves.'},
 owl:{name:'Lamplighter owl',site:'old-sign',trail:'A gold feather is caught between two arrows pointing in opposite directions.',
  cue:'An owl is trying to read both arrows at once. It blinks and turns away from the lantern.',
  action:'Shield the lantern',miss:'Hold the light up high',
  wrong:'Both eyes close. The owl would like a smaller sun.',
  note:'One eye on each road. Neither eye on the clock. Still somehow early.'},
 snail:{name:'Raincoat snail',site:'trailhead',trail:'A silver ribbon winds through the sawdust. It ends at a very small inspection desk.',
  cue:'A snail inches toward a strip of bare gravel. The damp moss is just out of reach.',
  action:'Bridge the gap with a wet leaf',miss:'Draw a faster route in the dust',
  wrong:'The snail has filed your route under “Unnecessarily gritty.”',
  note:'Crossed a whole leaf in one sitting. The roads committee is looking into it.'},
} as const;

// Climate changes the odds of a sighting, never economic output. An outstanding
// trail stays put through weather changes. Each sketch needs a new lookout trip.
export function findTrack(book:Sketchbook,sky:{phase:TownPhase;weather:TownWeather},roll:number){
 if(book.active||!Number.isFinite(roll)||roll<0||roll>=1)return null;
 const dark=sky.phase==='night'||sky.phase==='dusk';
 const weights={fox:dark?1:7,owl:dark?10:1,snail:sky.weather==='drizzle'?18:sky.weather==='overcast'?4:1};
 const choices=animals.filter(id=>!book.pages.includes(id));
 let draw=roll*choices.reduce((sum,id)=>sum+weights[id],0);
 for(const id of choices)if((draw-=weights[id])<0)return id;
 return null;
}
function animal(id:unknown):id is Animal{return animals.some(a=>a===id);}
export function readSketches(store:Store):Sketchbook|null{
 try{
  if(!readParcel(store)?.has('receipt'))return null;
  const raw=store.getItem(wildlifeKey);
  if(raw===null)return {active:null,pages:[]};
  const book=JSON.parse(raw);
  if(!book||Object.keys(book).length!==2||!Array.isArray(book.pages)||
   !book.pages.every(animal)||new Set(book.pages).size!==book.pages.length||
   !(book.active===null||animal(book.active)&&!book.pages.includes(book.active)))return null;
  return book;
 }catch{return null;}
}
export function markSketch(store:Store,prior:Sketchbook,id:Animal,site:Site){
 const current=readSketches(store);
 if(!current||JSON.stringify(current)!==JSON.stringify(prior)||!animal(id)||current.pages.includes(id))return false;
 if(site==='lookout'){
  if(current.active)return false;
  current.active=id;
 }else{
  if(current.active!==id||sightings[id].site!==site)return false;
  current.pages.push(id);current.active=null;
 }
 try{store.setItem(wildlifeKey,JSON.stringify(current));return true;}catch{return false;}
}
