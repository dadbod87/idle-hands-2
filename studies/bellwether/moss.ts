import {newMarket,trade,deliverProduce,type Market,type Trade} from './market.ts';
import {fieldTotal} from './field-notes.ts';
export const places=['Mill','Bracken','Apiary','Spire','Spring','Old oak','Hollow','Falls','Cairn','Arch','Fen','Nursery'];
export const trees=[
 ['Copper maple','#cf5938','#ffb24c'],['Frost willow','#479698','#acfff0'],
 ['Rose birch','#a7426c','#ffacb3'],['Lemon ash','#83a441','#fae67c'],
 ['Violet gum','#74588b','#e6acff'],['Star pine','#254a74','#6ac6ef']
] as const;
export type Forest={market:Market;sketches:number[];owl:boolean;runs:number;path:number[];seeds:number[];planted:number|null;dry:number;best:number;last:number|null};
export const forest=():Forest=>({market:newMarket(),sketches:[],owl:false,runs:0,path:[0],seeds:[],planted:null,dry:0,best:0,last:null});
export type WoodlandMove=Trade|{type:'owl';show:boolean}|{type:'trail'|'plant';id:number}|{type:'rewind'|'restart'}|{type:'deliver';round:number;roll:number};
const pairs=[[1,6],[4,9],[2,7],[5,10],[3,8],[9,7],[4,3],[8,6],[1,10],[2,9]];
export const targets=(round:number)=>pairs[round%pairs.length];
export const adjacent=(a:number,b:number)=>Number.isInteger(b)&&b>=0&&b<12&&
 Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
export const fog=(round:number,step:number,id:number)=>id!==0&&id!==11&&
 (id*7+Math.floor(id/4)+round*3+step)%5<2;
export function trailCost(round:number,path:number[]){
 return path.slice(1).reduce((n,id,i)=>n+(fog(round,i,id)?2:1),0);
}
export const arrived=(path:number[],round:number)=>path.at(-1)===11&&targets(round).every(i=>path.includes(i));
// Search in ascending light spent. Fog advances per step, so its phase is part of the state.
export function route(round:number,start=[0]){
 const seen=new Set<string>(),queue=[start],goals=targets(round);
 while(queue.length){
  queue.sort((a,b)=>trailCost(round,a)-trailCost(round,b));
  const path=queue.shift()!,at=path.at(-1)!;
  if(arrived(path,round))return path;
  const key=[at,path.length%5,...goals.map(i=>path.includes(i))].join('/');
  if(seen.has(key))continue;
  seen.add(key);
  for(let i=0;i<12;i++)if(adjacent(at,i))queue.push([...path,i]);
 }
 throw Error('Unreachable nursery');
}
const optimal=pairs.map((_,r)=>trailCost(r,route(r)));
export const par=(r:number)=>optimal[r%pairs.length];
export const budget=(r:number)=>par(r)+(r<2?3:r<5?2:1);
export function sightings(f:Forest){
 return [...new Set(f.path.filter(id=>id>0&&id<11&&!targets(f.runs).includes(id)&&!f.sketches.includes(id)))];
}
export function woodland(f:Forest,m:WoodlandMove):boolean{
 const {runs:r,path}=f;
 switch(m.type){
  case 'market':return trade(f.market,m,r);
  case 'trail':
   if(!adjacent(path.at(-1)!,m.id)||trailCost(r,[...path,m.id])>budget(r)||arrived(path,r))return false;
   path.push(m.id);return true;
  case 'rewind':if(path.length<2)return false;path.pop();return true;
  case 'restart':if(path.length<2)return false;f.path=[0];return true;
  case 'plant':
   if((m.id!==-1&&!f.seeds.includes(m.id))||f.planted===(m.id===-1?null:m.id))return false;
   f.planted=m.id===-1?null:m.id;return true;
  case 'owl':
   if(f.sketches.length!==fieldTotal||typeof m.show!=='boolean'||f.owl===m.show)return false;
   f.owl=m.show;return true;
  case 'deliver':{
   if(m.round!==r||!arrived(path,r)||!Number.isInteger(m.roll)||m.roll<0||m.roll>=100)return false;
   const perfect=trailCost(r,path)===par(r);
   if(perfect)f.best++;
   const finds=sightings(f);
   f.sketches.push(...finds);
   if(finds.length&&f.sketches.length===fieldTotal)f.owl=true;
   f.last=null;
   if(f.seeds.length<trees.length){
    if(!r||m.roll<(perfect?50:25)||f.dry>=3){
     const pool=trees.map((_,i)=>i).filter(i=>!f.seeds.includes(i));
     f.last=pool[r%pool.length];f.seeds.push(f.last);f.dry=0;
     if(!r)f.planted=f.last;
    }else f.dry++;
   }
   deliverProduce(f.market,path);
   f.runs++;f.path=[0];return true;
  }
  default:return false;
 }
}
