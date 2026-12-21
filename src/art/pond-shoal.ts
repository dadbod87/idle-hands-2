import type {Point} from '../game/world.ts';
import {COMMONS_PONDS} from '../game/town-expansion.ts';

type Ripple={near:boolean;start:number;dx:number;dy:number};
const idle=():Ripple=>({near:false,start:-Infinity,dx:0,dy:0});
export class PondSchool{
 private response=idle();
 sample(index:number,time:number,player?:Point,motion=true){
  const [left,top,width,height]=COMMONS_PONDS[index];
  const x=left+width/2,y=top+height/2;
  const dx=x-(player?.x??x),dy=y-(player?.y??y);
  const gap=Math.hypot(Math.max(0,Math.abs(dx)-width/2),Math.max(0,Math.abs(dy)-height/2));
  const len=Math.hypot(dx,dy)||1;
  if(!motion)this.response=idle();
  else if(!player||gap>3)this.response.near=false;
  else if(!this.response.near&&gap<1.6&&time-this.response.start>3500)
   this.response={near:true,start:time,dx:dx/len,dy:dy/len};
  const r=this.response;
  const pose=(i:number,at:number)=>{
   const age=at-r.start-i*55;
   const flee=age>0&&age<3250?(1-Math.exp(-age/180))*Math.pow(1-age/3250,2):0;
   const t=at/3600+index*2+i*.43;
   return {
    x:(x+width*(.22*Math.sin(t)+.045*Math.cos(t*2+i)+.18*flee*r.dx))*32,
    y:(y+height*(.185*Math.sin(t*2+i*.34)+.035*Math.sin(t+i)+.19*flee*r.dy))*32,
    flee
   };
  };
  const at=motion?time:0;
  return Array.from({length:index?4:5},(_,i)=>{
   const point=pose(i,at),previous=pose(i,at-90);
   const angle=Math.atan2(point.y-previous.y,point.x-previous.x);
   const flick=Math.sin(at/135+i*2)*(.2+.42*point.flee);
   return {...point,angle,flick,size:i===0?1.1:.72+i*.04};
  });
 }
}
