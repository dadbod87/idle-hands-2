import type {Point} from './world.ts';
import {BROWSER_ORCHARD_KEY, orchardStateSchema, readOrchard, SNACK_CAP} from './orchard.ts';

export const lift=880, fall=1550, bounce=740;
export type Rally={
 phase:'lift'|'fall'|'return'|'drop'; ms:number; hits:number; missed:number;
 target:Point; cooldown:number; contact?:number;
};
export const winner=(r:Rally)=>r.hits===3;
export function serve(feet:Point,hits=0,missed=0):Rally{
 // Commit to the far hand before releasing. The player can read the wing and run early.
 const side=feet.x>=104?-1:1;
 return {phase:'lift',ms:0,hits,missed,target:{x:104+side*1.65,y:45},cooldown:0};
}
export function inReach(r:Rally,feet:Point){
 return r.phase==='fall'&&r.ms>=fall-610&&Math.hypot(feet.x-r.target.x,feet.y-r.target.y)<.96;
}
export function swing(r:Rally,feet:Point):Rally{
 if(r.cooldown||r.phase!=='fall')return r;
 if(!inReach(r,feet))return {...r,cooldown:510};
 return {...r,phase:'return',contact:r.ms/fall,ms:0,hits:r.hits+1};
}
export function advanceRally(r:Rally,feet:Point,elapsed:number):Rally|null{
 const dt=Math.min(80,Math.max(0,elapsed)),ms=r.ms+dt;
 if(r.phase==='lift'&&ms>=lift)return {...r,phase:'fall',ms:0};
 if(r.phase==='fall'&&ms>=fall)return {...r,phase:'drop',ms:0,missed:r.missed+1,cooldown:0};
 if((r.phase==='return'||r.phase==='drop')&&ms>=bounce){
  return winner(r)||r.missed===2?null:serve(feet,r.hits,r.missed);
 }
 return {...r,ms,cooldown:Math.max(0,r.cooldown-dt)};
}

// Under the same exclusive Web Lock as ordinary packing. Only this parcel
// finishes early. Never advance the orchard clock or change a branch deadline.
export function finishVolley(storage:Pick<Storage,'getItem'|'setItem'>,expected:string,r:Rally,now:number){
 if(!winner(r)||r.phase!=='return'||r.missed>=2)return false;
 const read=readOrchard(storage);
 if(read.status!=='ready'||read.raw!==expected)return false;
 const s=read.state;
 if(!s.parcel||s.snacks>=SNACK_CAP||now<s.observedAt)return false;
 const result=orchardStateSchema.safeParse({...s,parcel:null,observedAt:now,snacks:s.snacks+1,packed:s.packed+1});
 if(!result.success)return false;
 try{storage.setItem(BROWSER_ORCHARD_KEY,JSON.stringify(result.data));return true;}
 catch{return false;}
}
