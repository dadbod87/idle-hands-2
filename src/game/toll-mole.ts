import {readParcel} from './unclaimed-parcel.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const rootglassKey='ih2:solo:rootglass:v1';
export const burrowNames=['Northwest','North','Northeast','West','Center','East','Southwest','South','Southeast'];
export type Burrow={at:number;row:boolean;glass:readonly number[];hearts:number;turn:number};
export const digLimit=7;
export function beginBurrow(seed:number):Burrow{
 return {at:4,row:!!(seed&1),glass:seed&2?[2,4,6]:[0,4,8],hearts:2,turn:0};
}
const x=(at:number)=>at%3;
const y=(at:number)=>Math.floor(at/3);
export function digResult(b:Burrow){
 return !b.glass.length?'won':b.hearts===0||b.turn>=digLimit?'lost':'playing';
}
export function rumble(b:Burrow,at:number){
 return b.row?y(at)===y(b.at):x(at)===x(b.at);
}
export function inStep(b:Burrow,at:number){
 return Number.isInteger(at)&&at>=0&&at<9&&Math.max(Math.abs(x(at)-x(b.at)),Math.abs(y(at)-y(b.at)))===1;
}
// The mole follows the sound of the previous step. Commit to the visible
// line first. Only after it erupts can the mole turn to intercept a runner.
export function sidestep(b:Burrow,at:number){
 if(digResult(b)!=='playing'||!inStep(b,at))return null;
 const hit=rumble(b,at);
 const cracked=!hit&&b.glass.includes(b.at);
 const next:Burrow={at,row:y(at)===y(b.at)||x(at)!==x(b.at)&&!b.row,
  glass:cracked?b.glass.filter(s=>s!==b.at):b.glass,
  hearts:b.hearts-Number(hit),turn:b.turn+1};
 return {next,hit,cracked};
}
export function hasRootglass(store:Store){
 try{return !!readParcel(store)?.has('receipt')&&store.getItem(rootglassKey)==='1';}
 catch{return false;}
}
// A repeat win unlocks the same finish. Replaying a route cannot multiply stock.
export function fileRootglass(store:Store,seed:number,route:readonly number[]){
 if(!Number.isInteger(seed)||seed<0||seed>3||route.length>digLimit||!readParcel(store)?.has('receipt'))return false;
 let b=beginBurrow(seed);
 for(const at of route){
  const moved=sidestep(b,at);if(!moved)return false;
  b=moved.next;
 }
 if(digResult(b)!=='won')return false;
 try{
  if(store.getItem(rootglassKey)===null)store.setItem(rootglassKey,'1');
  return hasRootglass(store);
 }catch{return false;}
}
