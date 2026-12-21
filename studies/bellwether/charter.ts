import {kits} from './dive-kit.ts';
// Optional mastery objectives. Only advertise a contract if an escape route exists.
import type {Room,Dive} from './coast.ts';
export const challenges=[
 'Recover the star',
 'Open two caches',
 'Leave with 3 air',
 'Recover the star and a cache',
 'Open three caches',
 'Find a cache without using a vent',
 'Find a cache and leave with 2 air'
];
export function qualifies(id:number,caches:number,star:boolean,vent:boolean,air:number){
 switch(id){
  case 0:return star;
  case 1:return caches>=2;
  case 2:return air>=3;
  case 3:return star&&caches>=1;
  case 4:return caches>=3;
  case 5:return !vent&&caches>=1;
  case 6:return caches>=1&&air>=2;
  default:return false;
 }
}
export function achieved(d:Dive,rooms:Room[]){
 const seen=d.visited.map(i=>rooms[i]);
 return qualifies(d.charter,seen.filter(k=>k==='cache').length,d.relic,seen.includes('air'),d.air);
}
export function offer(rooms:Room[],air:number,seed:number,kit=0){
 // Dominance pruning: for the same room and picked-up items more air always wins.
 const best=new Map<number,number>(),possible=new Set<number>();
 function visit(at:number,mask:number,left:number,seals:number,caches:number,star:boolean,vent:boolean){
  const key=mask*16+at;
  if((best.get(key)??-1)>=left)return;
  best.set(key,left);
  if(at===3){
   if(seals===2)for(let id=0;id<challenges.length;id++)if(qualifies(id,caches,star,vent,left))possible.add(id);
   return;
  }
  if(left===0)return;
  for(const n of [at+1,at-1,at+4,at-4]){
   if(n<0||n>15||Math.abs(n%4-at%4)>1)continue;
   const tile=rooms[n],remaining=left-(tile==='surge'?kits[kit].wave:1);
   if(remaining<0)continue;
   const bit=1<<n;
   const fresh=!(mask&bit)&&['seal','cache','relic','air'].includes(tile);
   visit(n,fresh?mask|bit:mask,remaining+Number(fresh&&tile==='air')*kits[kit].vent,
    seals+Number(fresh&&tile==='seal'),caches+Number(fresh&&tile==='cache'),
    star||tile==='relic',vent||tile==='air');
  }
 }
 visit(12,0,air,0,0,false,false);
 const options=[...possible].sort((a,b)=>a-b);
 if(!options.length)throw Error('No reachable charter');
 return options[(seed>>>8)%options.length];
}
