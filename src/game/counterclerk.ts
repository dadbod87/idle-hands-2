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
export type Duel={turn:number;stone:Stone;shells:number;hearts:number;dash:boolean;reverse:boolean};
export function startDuel(reverse:boolean):Duel{
 return {turn:0,stone:1,shells:4,hearts:3,dash:true,reverse};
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
export const turnLimit=docket.length;
export function outcome(d:Duel){
 return d.shells===0?'won':d.hearts===0||d.turn>=turnLimit?'lost':'playing';
}
export function warning(d:Duel,ahead:0|1=0):Wave|null{
 if(outcome(d)!=='playing'||d.turn+ahead>=turnLimit)return null;
 const wave=docket[d.turn+ahead];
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
export function awardPearl(store:Store,reverse:boolean,route:readonly Stone[]){
 let d=startDuel(reverse);
 for(const s of route){
  const move=land(d,s);
  if(!move)return false;
  d=move.next;
 }
 if(outcome(d)!=='won'||!qualified(store))return false;
 try{
  if(store.getItem(pearlKey)===null)store.setItem(pearlKey,'1');
  return pearlEarned(store);
 }catch{return false;}
}
