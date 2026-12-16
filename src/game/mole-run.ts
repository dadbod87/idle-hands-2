import type {Point} from './world.ts';
import {readParcel} from './unclaimed-parcel.ts';
import {hasRootglass,rootglassKey} from './toll-mole.ts';

// On the open bend below the inspection stump. Subsurface travel can go
// under the path, never through the ford or out of this private challenge.
export const seams=[{x:8.05,y:19.6},{x:6.15,y:21.45}] as const;
const start={x:5.18,y:18.38};
export type MoleRun={
 phase:'listen'|'coil'|'dig'|'surface'|'won'|'lost'|'left';
 age:number;from:Point;feet:Point;target:Point;
 turns:readonly {sound:Point;landed:Point}[];
 broken:number;bumps:number;result:'none'|'hit'|'glass'|'miss';
};
type Store=Pick<Storage,'getItem'|'setItem'>;
export const insideDig=(p:Point)=>p.x>=4.35&&p.x<=11.35&&p.y>=17.35&&p.y<=23.25;
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function beginRun():MoleRun{
 return {phase:'listen',age:0,from:start,feet:start,target:start,broken:0,bumps:0,result:'none',turns:[]};
}

// Snap only the sound, never the resident. A shot is good if the first
// unbroken outcrop lies between the mole and the source of the noise.
export function lineUp(s:MoleRun,aim:Point){
 const feet=s.phase==='dig'?s.from:s.feet,dx=aim.x-feet.x,dy=aim.y-feet.y,d=Math.hypot(dx,dy);
 if(!d)return -1;
 let first=-1,nearest=d;
 for(let i=0;i<seams.length;i++){
  if(s.broken&(1<<i))continue;
  const x=seams[i].x-feet.x,y=seams[i].y-feet.y;
  const along=(x*dx+y*dy)/d;
  if(along>=0&&along<nearest&&along<=d-.22&&Math.abs(x*dy-y*dx)<=.79*d){
   first=i;nearest=along;
  }
 }
 return first;
}
export function stomp(s:MoleRun,at:Point):MoleRun{
 if(s.phase!=='listen'||!insideDig(at))return s;
 return {...s,phase:'coil',from:s.feet,target:{...at},age:0,result:'none'};
}
export const coilMs=510;
export function tickMole(s:MoleRun,at:Point,dt:number):MoleRun{
 if(s.phase==='won'||s.phase==='lost'||s.phase==='left')return s;
 if(!insideDig(at))return {...s,phase:'left'};
 if(s.phase==='listen'||!Number.isFinite(dt)||dt<=0||dt>450)return s;
 const age=s.age+Math.min(100,dt);
 if(s.phase==='coil')return age<coilMs?{...s,age}:{...s,phase:'dig',age:0};
 if(s.phase==='surface'){
  if(age<750)return {...s,age};
  return {...s,phase:s.broken===3?'won':s.bumps>=2?'lost':'listen',age:0};
 }
 const hit=lineUp(s,s.target);
 const end=seams[hit]??s.target;
 const t=Math.min(1,age/Math.max(290,distance(s.from,end)*145));
 const feet={x:s.from.x+(end.x-s.from.x)*t,y:s.from.y+(end.y-s.from.y)*t};
 // The mole travels underground. Only the eruption at the locked end hits.
 if(t<1)return {...s,feet,age};
 const glass=hit!==-1,bump=!glass&&distance(at,end)<.97;
 return {...s,turns:[...s.turns,{sound:s.target,landed:{...at}}],phase:'surface',age:0,feet:end,result:glass?'glass':bump?'hit':'miss',
  broken:glass?s.broken|(1<<hit):s.broken,bumps:s.bumps+Number(bump)};
}
export function moleHint(s:MoleRun){
 if(s.phase==='left')return 'Off the dig site. The mole has no jurisdiction here.';
 if(s.phase==='coil'||s.phase==='dig')return 'He heard you! Move away from the sound.';
 if(s.bumps>=2)return 'Two bumps. The mole calls that a quorum.';
 if(s.result==='hit')return 'One bump left. Stand beyond a crystal before stomping.';
 if(s.result==='miss')return 'Missed. Put a green crystal between you and his goggles.';
 if(s.broken===3)return 'Both cracked! Stand by for an itemized complaint.';
 if(s.broken)return 'One cracked! Lure him through the other green crystal.';
 return 'Stand beyond a green crystal. Stomp to draw the mole through it.';
}

// Replay the committed sound and the feet at eruption. An asserted win or
// a duplicate seam cannot substitute for two separate breaks. No new save key.
export function fileRun(store:Store,run:MoleRun){
 if(run.phase!=='won'||run.broken!==3||run.bumps>=2||!readParcel(store)?.has('receipt'))return false;
 let feet=start,broken=0,bumps=0;
 const idle=beginRun();
 for(const {sound,landed} of run.turns){
  if(broken===3||bumps>=2||!insideDig(sound)||!insideDig(landed))return false;
  const hit=lineUp({...idle,feet,broken},sound);
  feet=seams[hit]??sound;
  if(hit>=0)broken|=1<<hit;
  else if(distance(landed,sound)<.97)bumps++;
 }
 if(broken!==3||bumps!==run.bumps)return false;
 try{
  if(store.getItem(rootglassKey)===null)store.setItem(rootglassKey,'1');
  return hasRootglass(store);
 }catch{return false;}
}
