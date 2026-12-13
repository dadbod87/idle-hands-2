import type {WickGarden,WickPlace} from './wick-garden.ts';
import {MARKET_SHELTER} from './market-shelter.ts';
import {COMMONS_STOPS} from './town-expansion.ts';

export type PostBook={cards:number;seals:number;letters:number;albums:number;garland:boolean};
export const POST_ACTIONS=['press-card','send-pair','send-album','buy-garland','warm-soil'] as const;
export type PostAction=typeof POST_ACTIONS[number];
export const postBook=(g:WickGarden):PostBook=>g.post??{cards:0,seals:0,letters:0,albums:0,garland:false};
const willow=COMMONS_STOPS.find(s=>s.id==='commons-west')!;
const bench={id:'bench',name:'Work bench',point:{x:5,y:5}};
export const albumSeals=(level:number)=>level>=3?10:level>=1?9:8;
export function postOptions(g:WickGarden,p:WickPlace,level=0){
 if(!g.lantern||g.memories<3)return [];
 const b=postBook(g);
 function offer(action:PostAction,label:string,stop:typeof bench,enabled:boolean){
  const room=stop===bench?'workshop' as const:'square' as const;
  const near=p.room===room&&Math.hypot(stop.point.x-p.position.x,stop.point.y-p.position.y)<=2;
  return {action,label,stop,room,enabled,near};
 }
 return [
  offer('press-card','Press a keepsake · 1 bloom',bench,g.flowers>0&&b.cards<6),
  offer('send-pair','Two letters · 2 cards for 2 seals',MARKET_SHELTER,b.cards>=2),
  offer('send-album','Family album · 6 cards for '+albumSeals(level)+' seals',MARKET_SHELTER,b.cards>=6),
  offer('buy-garland','Willow lantern garland · 6 seals',MARKET_SHELTER,!b.garland&&b.seals>=6),
  offer('warm-soil','Warm the next planting · 1 seal',willow,!g.warmSoil&&b.seals>=1)
 ];
}
export function nightPost(g:WickGarden,p:WickPlace,action:PostAction,level=0):WickGarden|null{
 if(!postOptions(g,p,level).some(o=>o.action===action&&o.enabled&&o.near))return null;
 const b={...postBook(g)};
 const next={...g,revision:g.revision+1,post:b};
 switch(action){
  case 'press-card':next.flowers--;b.cards++;break;
  case 'send-pair':b.cards-=2;b.seals+=2;b.letters+=2;break;
  case 'send-album':b.cards-=6;b.seals+=albumSeals(level);b.albums++;break;
  case 'buy-garland':b.seals-=6;b.garland=true;break;
  case 'warm-soil':b.seals--;next.warmSoil=true;break;
 }
 return next;
}
