import type { Point, Room } from '../game/world.ts';

export const SCORE_RATE = 22050;
export const SCORE_FRAMES = { battle: 529200, town: 569230, woodland: 667915, home: 649049, orchard: 480060, lodging: 593460, mossbank: 481091, pumpworks: 588000, 'hidden-valley': 423360 } as const;
export type PlaceScore = keyof typeof SCORE_FRAMES;
export const SCORE_NAMES: Record<PlaceScore, string> = {
  battle: 'The brass watch',
  town: 'Business as unusual',
  woodland: 'The trees have seniority',
  home: 'Furniture, finally',
  orchard: 'Little brass labels',
  lodging: 'The second blanket',
  mossbank: 'The grain runs downstream',
  pumpworks: 'Pressure within reason',
  'hidden-valley': 'Minutes from the orchard',
};

export function scoreForRoom(room: Room): PlaceScore {
  if (room === 'lodging') return 'lodging';
  if (room === 'pumpworks-depths' || room === 'pumpworks-sluice') return 'pumpworks';
  if (room === 'mossbank' || room === 'pumpworks' || room === 'hidden-valley') return room;
  if (room === 'moonpool' || room === 'trail' || room === 'glasshouse' || room === 'briar-hollow') return 'woodland';
  if (room === 'home' || room === 'home-expanded') return 'home';
  return 'town';
}

export function scoreForLocation(room:Room,position?:Point,previous?:PlaceScore):PlaceScore {
 if(room==='square'&&position){
  const padding=previous==='orchard'?3:0;
  if(position.x>=93-padding&&position.x<=110+padding&&position.y>=32-padding&&position.y<=54+padding)return 'orchard';
 }
 return scoreForRoom(room);
}

export function isPlaceScore(value: unknown): value is PlaceScore {
  return typeof value === 'string' && Object.hasOwn(SCORE_FRAMES, value);
}

// Keep the regional score underneath a short combat hold. A door always clears it.
export function scoreJourney(room:Room,position?:Point){
 let location=scoreForLocation(room,position);
 let releaseAt=0;
 let fighting=false;
 return {
  get score():PlaceScore{return fighting?'battle':location;},
  move(next:Room,point?:Point){
   if(next!==room){fighting=false;releaseAt=0;room=next;}
   location=scoreForLocation(next,point,location);
  },
  combat(active:boolean,now:number){
   if(active)releaseAt=now+2400;
   fighting=active||now<releaseAt;
  }
 };
}
