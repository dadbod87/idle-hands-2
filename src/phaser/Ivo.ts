import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';
import type {Call} from '../game/second-cup.ts';

type G=Phaser.GameObjects.Graphics;
const ink=0x372635,wood=0x864628,gold=0xe4a241,light=0xffedaf,moss=0x215453;
function round(g:G,x:number,y:number,r:number,c:number){
 g.fillStyle(c).fillCircle(x,y,r).lineStyle(1.4,ink).strokeCircle(x,y,r);
}
function plank(g:G,x:number,y:number,w:number,h:number,c:number){
 g.fillStyle(c).fillRoundedRect(x,y,w,h,2).lineStyle(1.6,ink).strokeRoundedRect(x,y,w,h,2);
 g.lineStyle(1,light,.52).lineBetween(x+1,y+2,x+w-2,y+2);
}
function bell(g:G,x:number,y:number,s:number,color=gold){
 round(g,x,y+s*.77,s*.31,ink);
 g.fillStyle(color).fillRoundedRect(x-s*.79,y-s,1.58*s,s*1.74,s*.7);
 g.lineStyle(1.35,ink).strokeRoundedRect(x-s*.79,y-s,1.58*s,s*1.74,s*.7);
 g.lineStyle(1.8,light).lineBetween(x-s*.46,y-s*.48,x-s*.46,y+s*.43);
 plank(g,x-s,y+s*.38,2*s,3,color);
}
export class Ivo{
 private art:G;
 private arrivedAt=0;
 private seen=false;
 private frame='';
 constructor(private scene:Phaser.Scene){this.art=scene.add.graphics();}
 paint(via:Call|null,time:number,motion:boolean,feet:Point){
  if(via&&!this.seen)this.arrivedAt=time;
  const arriving=via&&motion&&this.seen&&this.arrivedAt>=0;
  if(!via)this.seen=true;
  if(!via){this.art.setVisible(false);this.frame='';return;}
  // Only the first summons makes the cart walk in. Re-entering a loaded
  // district or turning motion back on must not repeat a homecoming.
  if(!arriving||time-this.arrivedAt>=3270){this.arrivedAt=-1;this.seen=false;}
  const u=this.arrivedAt<0?1:Math.min(1,(time-this.arrivedAt)/3270);
  const x=TILE*(42.28+(1-u)*4.56),y=TILE*(69.61+.64*Math.min(1,(1-u)*5));
  const view=this.scene.cameras.main.worldView;
  const visible=view.right>x-34&&view.left<x+55&&view.bottom>y-96&&view.top<y+9;
  const g=this.art.setVisible(visible);
  if(!visible)return;
  g.setDepth(y-.5).setPosition(x,y);
  g.setAlpha(Math.abs((feet.x+.5)*TILE-x-9)<48&&(feet.y+.5)*TILE<y&&(feet.y+.5)*TILE>y-95?.26:1);
  const frame=via+':'+(motion?Math.floor(time/60):'still');
  if(frame===this.frame)return;
  this.frame=frame;
  const stride=u<1?Math.sin(time*.02):0;
  const wave=motion?Math.sin(time*.0035):0;
  g.clear().fillStyle(ink,.25).fillEllipse(9,-1,91,17);
  // A handcart of turned chestnut, brass and green felt.
  plank(g,-3,-25,50,17,wood);plank(g,-8,-29,59,7,0xc87836);
  plank(g,35,-71,6,45,wood);plank(g,5,-71,44,6,moss);
  round(g,36,-73,4,gold);
  for(let i=0;i<3;i++){
   const bx=10+i*11,by=-49-i*4;
   g.lineStyle(1.5,ink).lineBetween(bx,-66,bx+wave,by);
   bell(g,bx+wave,by,6-i*.6,i===1?0xce6938:gold);
  }
  for(const cx of [9,36]){
   round(g,cx,-9,10,wood);round(g,cx,-9,8,0xb66a39);
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3+x/10;
    g.lineStyle(1.3,ink).lineBetween(cx,-9,cx+7*Math.cos(a),-9+7*Math.sin(a));
   }
   round(g,cx,-9,3,light);
  }
  // Ivo keeps his sister's copper hair under a green cap.
  for(const s of [-1,1])plank(g,-17+s*6+stride*5*s,-12,10,11,wood);
  const lift=Math.abs(stride)*3;
  plank(g,-25,-34-lift,24,23,moss);plank(g,-19,-34-lift,13,19,0xb86833);
  const head=-43-lift;
  round(g,-15,head,14,0xf1b67f);
  for(const i of [-1,0,1])round(g,-15+i*7,head+8-Math.abs(i)*2,6,0x99492f);
  for(const s of [-1,1])round(g,-17+s*5,head-2,1.6,ink);
  round(g,-18,head+3,3,0xe89461);
  plank(g,-29,head-18,28,9,moss);plank(g,-34,head-12,34,5,0x367e68);
  round(g,-7,head-14,3,gold);
  const cup=-28-lift+(u===1?wave*4:stride*4);
  round(g,-26,cup,5,0xf6bc81);plank(g,-33,cup-7,10,9,light);
  if(via==='stamp'){
   g.fillStyle(light).fillEllipse(14,-74+wave*2,8,11).fillEllipse(22,-74+wave*2,8,11);
   round(g,18,-73+wave*2,2,gold);
  }else bell(g,16,-35,5);
 }
}
export function workshopSong(g:G,song:string,active:number){
 g.clear();
 if(!song)return;
 g.fillStyle(ink,.26).fillEllipse(3,-2,84,13);
 for(const side of [-1,1]){
  const cx=side*33;
  plank(g,cx-3,-49,6,46,wood);
  plank(g,cx-8,-7,16,7,moss);
  round(g,cx,-48,4,gold);
 }
 plank(g,-39,-45,78,6,wood);
 for(const x of [-33,33])round(g,x,-42,2,gold);
 for(const [i,note] of [...song].entries()){
  const x=-21+i*14,y=-13-Number(note)*7;
  if(active===i){
   for(let radius=21;radius>=6;radius-=3)g.fillStyle(0xffda72,.16).fillCircle(x,y,radius);
   g.lineStyle(1.6,light).strokeCircle(x,y,10);
  }
  g.lineStyle(1.6,ink).lineBetween(x,-39,x,y);
  bell(g,x,y,6,[0xcf7031,gold,0x8ee3ce][Number(note)]);
 }
}
