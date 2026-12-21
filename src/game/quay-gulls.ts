import type {Point} from './world.ts';

// Street scenery belongs to the viewer. Neither bird is a collision body.
export const crumbs=[{x:21.82,y:25.9},{x:22.86,y:26.16}] as const;
const ledge=[{x:18.62,y:23.08},{x:17.91,y:23.16}] as const;
const near=(feet:Point,r:number)=>crumbs.some(p=>Math.hypot(feet.x-p.x,feet.y-p.y)<r);
const flight=1140,stagger=105;

export class QuayFlock {
 private launch=0;
 private phase:'feeding'|'out'|'rest'|'home'='feeding';
 private quietSince=0;
 get state(){return this.phase}
 update(time:number,feet:Point,moving:boolean){
  if(this.phase==='feeding'){
   if(moving&&near(feet,1.34)){
    this.launch=time;this.phase='out';
    return true;
   }
  }else if(this.phase==='out'&&time-this.launch>=flight+stagger){
   this.phase='rest';this.quietSince=time;
  }else if(this.phase==='rest'){
   if(near(feet,2.5))this.quietSince=time;
   if(time-this.quietSince>7600){
    this.phase='home';this.launch=time;
   }
  }else if(this.phase==='home'&&time-this.launch>=flight+stagger){
   this.phase='feeding';
  }
  return false;
 }
 pose(i:0|1,time:number){
  const from=crumbs[i],to=ledge[i],out=this.phase==='out';
  const air=out||this.phase==='home';
  const t=air?Math.min(1,Math.max(0,(time-this.launch-stagger*i)/flight)):0;
  const curve=t*t*(3-2*t);
  const f=out?curve:this.phase==='feeding'?0:this.phase==='rest'?1:1-curve;
  const arc=Math.sin(Math.PI*t);
  const x=from.x+(to.x-from.x)*f+.36*arc*(i?-1:1);
  const y=from.y+(to.y-from.y)*f;
  const flying=arc>.001;
  const peck=(time+1137*i)%3460;
  const frame=flying?[2,3,4,3][Math.floor(t*19)%4]:peck<170||peck>345&&peck<520?1:0;
  return {x,y,lift:(47+13*i)*arc,frame,left:flying?out:i===1};
 }
}
