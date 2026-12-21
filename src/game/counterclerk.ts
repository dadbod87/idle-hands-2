import {lightKey} from './moonpool.ts';

// One optional contest after both routes through the mirror puzzle.
// A player may leave at any time. Only the earned finish persists.
export const pearlKey=lightKey+'counterclerk';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function qualified(store:Store){
 try{return store.getItem(lightKey+'mica')==='1'&&store.getItem(lightKey+'letter')==='1';}
 catch{return false;}
}
export function pearlEarned(store:Store){
 try{return qualified(store)&&store.getItem(pearlKey)==='1';}catch{return false;}
}
export const stones=['West','Middle','East'] as const;
export type Stone=0|1|2;
export type Shift=0|1|2;
export type Duel={shift:Shift;turn:number;stone:Stone;shells:number;hearts:number;dash:boolean;reverse:boolean};
export function startDuel(reverse:boolean,shift:Shift=0):Duel{
 return {shift,turn:0,stone:1,shells:4,hearts:shift?1:3,dash:true,reverse};
}
type Wave={moon:Stone;claws:readonly Stone[]};
const docket:readonly Wave[]=[
 {moon:0,claws:[1]},
 {moon:2,claws:[2]},
 {moon:2,claws:[0]},
 {moon:0,claws:[1,2]},
 {moon:1,claws:[0,1]},
 {moon:2,claws:[0,1]},
 {moon:1,claws:[0,2]},
 {moon:0,claws:[1,2]},
 {moon:2,claws:[0,1]},
];
// The night shift trades the extra hearts for a short, exact route.
// Four safe moons, two decoys. The forecast shows when to bank a leap.
const overtime:readonly (readonly Wave[])[]=[
 docket,
 [{moon:0,claws:[1]},{moon:2,claws:[2]},{moon:2,claws:[0,1]},
  {moon:2,claws:[0,2]},{moon:0,claws:[1,2]},{moon:2,claws:[0,1]}],
 [{moon:2,claws:[0]},{moon:0,claws:[1,2]},{moon:2,claws:[2]},
  {moon:2,claws:[0,1]},{moon:0,claws:[0,2]},{moon:0,claws:[1,2]}],
];
export function lastTurn(d:Duel){return overtime[d.shift].length;}
export function outcome(d:Duel){
 return d.shells===0?'won':d.hearts===0||d.turn>=lastTurn(d)?'lost':'playing';
}
export function warning(d:Duel,ahead:0|1=0):Wave|null{
 if(outcome(d)!=='playing'||d.turn+ahead>=lastTurn(d))return null;
 const wave=overtime[d.shift][d.turn+ahead];
 const flip=(s:Stone):Stone=>s===0?2:s===2?0:1;
 return d.reverse?{moon:flip(wave.moon),claws:wave.claws.map(flip)}:wave;
}
export function land(d:Duel,dest:Stone){
 const w=warning(d);
 const leap=Math.abs(dest-d.stone)>1;
 if(!w||!Number.isInteger(dest)||dest<0||dest>2||(leap&&!d.dash))return null;
 const hit=w.claws.includes(dest);
 const reflected=!hit&&dest===w.moon;
 const next:Duel={...d,turn:d.turn+1,stone:dest,hearts:d.hearts-Number(hit),
  shells:d.shells-Number(reflected),dash:!leap&&(d.dash||!hit&&!reflected)};
 return {next,result:hit?'pinched':reflected?'reflected':'rested'} as const;
}
// Replay the exact route before accepting a victory. A stale or interrupted
// attempt can never spend the mica, change the moth or refit a displayed lamp.
function wonRoute(reverse:boolean,route:readonly Stone[],shift:Shift){
 let d=startDuel(reverse,shift);
 for(const s of route){
  const move=land(d,s);
  if(!move)return false;
  d=move.next;
 }
 return outcome(d)==='won';
}
export function awardPearl(store:Store,reverse:boolean,route:readonly Stone[]){
 if(!qualified(store)||!wonRoute(reverse,route,0))return false;
 try{
  if(store.getItem(pearlKey)===null)store.setItem(pearlKey,'1');
  return pearlEarned(store);
 }catch{return false;}
}

export const capKey=lightKey+'deputy';
export function capState(store:Store){
 try{
  if(!pearlEarned(store))return null;
  const value=store.getItem(capKey);
  return value==='worn'||value==='stored'?value:null;
 }catch{return null;}
}
export function awardCap(store:Store,reverse:boolean,route:readonly Stone[],shift:Shift){
 if((shift!==1&&shift!==2)||!pearlEarned(store)||!wonRoute(reverse,route,shift))return false;
 try{
  if(store.getItem(capKey)===null)store.setItem(capKey,'stored');
  return capState(store)!==null;
 }catch{return false;}
}
export function changeCap(store:Store,previous:'worn'|'stored'){
 if(!['worn','stored'].includes(previous)||capState(store)!==previous)return false;
 const next=previous==='stored'?'worn':'stored';
 try{store.setItem(capKey,next);return capState(store)===next;}catch{return false;}
}
