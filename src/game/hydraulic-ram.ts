import {springKey,springState,working} from './willow-spring.ts';
import type {Point} from './world.ts';

export const ramKey=springKey+':fleece';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function ramMark(s:Store){
 try{
  if(!working(springState(s)))return null;
  const raw=s.getItem(ramKey);
  return raw===null?'tangled':raw==='free'?'free':null;
 }catch{return null;}
}
export type Ram={
 phase:'scout'|'paw'|'run'|'miss'|'hold'|'bump'|'pluck'|'slip';
 ms:number;feet:Point;dir:Point;from:Point;grip?:Point;
 caught:number;bumps:number;cool:number;
};
export const ramStart=():Ram=>({
 phase:'scout',ms:0,feet:{x:39.5,y:73.15},from:{x:39.5,y:73.15},dir:{x:0,y:-1},caught:0,bumps:0,cool:0,
});
export const ramDone=(r:Ram)=>r.caught>=2||r.bumps>=3;
export const inYard=(p:Point)=>p.x>=35.8&&p.x<=43.2&&p.y>=69.85&&p.y<=75;
const limit=(n:number,a:number,b:number)=>Math.min(b,Math.max(n,a));
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
function move(a:Point,d:Point,n:number){
 return {x:limit(a.x+d.x*n,36.1,42.9),y:limit(a.y+d.y*n,70.06,74.8)};
}
export const pawTime=1400,runTime=690,pullTime=2450;
export const ramReady=(r:Ram,p:Point)=>{
 if(!inYard(p)||r.cool||ramDone(r))return false;
 if(r.phase==='miss')return gap(p,r.feet)<=1.95;
 if(!(r.phase==='paw'&&r.ms>=pawTime-380||r.phase==='run'))return false;
 const x=p.x-r.feet.x,y=p.y-r.feet.y;
 return x*r.dir.x+y*r.dir.y>0&&Math.abs(x*r.dir.y-y*r.dir.x)<.88&&gap(p,r.feet)<=2.7;
};
const phase=(r:Ram,phase:Ram['phase']):Ram=>({...r,phase,ms:0,from:r.feet,grip:undefined});
export function snag(r:Ram,p:Point):Ram{
 if(r.cool||!inYard(p)||!['run','paw','miss'].includes(r.phase))return r;
 if(!ramReady(r,p))return {...r,cool:620};
 return {...phase(r,'hold'),grip:{...p}};
}
// Across the line, either hand. Backing straight up just stretches the yarn.
export function tension(r:Ram,p:Point){
 return r.grip?((p.x-r.grip.x)*r.dir.y-(p.y-r.grip.y)*r.dir.x)/1.21:0;
}
// Offer a reachable pull on each clear side. A straight cardinal move
// also works on keyboard for any bearing, including a diagonal charge.
export function grips(r:Ram){
 if(!r.grip)return [];
 const across=Math.abs(r.dir.y)>=Math.abs(r.dir.x);
 return [-1,1].map(sign=>({
  x:r.grip!.x+(across?sign*1.86:0),y:r.grip!.y+(across?0:sign*1.86),
 })).filter(inYard);
}
export function ramStep(state:Ram,p:Point,elapsed:number):Ram|null{
 if(!inYard(p))return null;
 const dt=limit(elapsed,0,65);
 const r={...state,ms:state.ms+dt,cool:Math.max(0,state.cool-dt)};
 switch(r.phase){
  case 'scout':{
   const d=gap(p,r.feet);
   if(d>.1)r.dir={x:(p.x-r.feet.x)/d,y:(p.y-r.feet.y)/d};
   if(d>2.25)r.feet=move(r.feet,r.dir,Math.min(d-2.25,.0028*dt));
   if(r.ms>=780&&gap(p,r.feet)<=2.26)return phase(r,'paw');
   return r;
  }
  case 'paw':
   return r.ms>=pawTime?phase(r,'run'):r;
  case 'run':{
   const u=Math.min(1,r.ms/runTime);
   r.feet=move(r.from,r.dir,3.95*u*u);
   // Sweep the segment so low frame rates cannot skip contact.
   const x=r.feet.x-state.feet.x,y=r.feet.y-state.feet.y;
   const a=limit(((p.x-state.feet.x)*x+(p.y-state.feet.y)*y)/(x*x+y*y||1),0,1);
   if(gap(p,{x:state.feet.x+a*x,y:state.feet.y+a*y})<.73)
    return {...phase(r,'bump'),bumps:r.bumps+1};
   return u===1?phase(r,'miss'):r;
  }
  case 'miss':return r.ms>=1650?phase(r,'scout'):r;
  case 'hold':
   if(r.ms>pullTime||gap(p,r.feet)>3.9)return phase(r,'slip');
   if(Math.abs(tension(r,p))>=1)return {...phase(r,'pluck'),caught:r.caught+1};
   return r;
  case 'pluck':case 'slip':case 'bump':{
   // Back off before aiming again. Keep the meadow stall and road clear.
   r.feet=move(r.from,r.dir,-Math.min(1.65,r.ms*.003));
   if(r.ms<960)return r;
   return ramDone(r)?null:phase(r,'scout');
  }
 }
}
export function freeRam(s:Store,r:Ram){
 if(r.phase!=='pluck'||r.caught!==2||r.bumps>=3||ramMark(s)!=='tangled')return false;
 try{s.setItem(ramKey,'free');return ramMark(s)==='free';}catch{return false;}
}
