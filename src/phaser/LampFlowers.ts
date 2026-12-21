import type Phaser from 'phaser';
import {cuts,type Cut} from '../game/moon-mica.ts';

export type Flowers='none'|'briar'|'keeper';

// Each branch follows the lamp, not the player. A single retained drawing
// changes only when the player crosses one of the twelve opening steps.
export class LampFlowers{
 private art:Phaser.GameObjects.Graphics;
 private finish:Flowers='none';
 private color=0;
 private last=-1;
 constructor(lamp:Phaser.GameObjects.Image){
  this.art=lamp.scene.add.graphics().setPosition(lamp.x,lamp.y).setDepth(lamp.depth+.1);
 }
 fit(cut:Cut|null,finish:Flowers){
  this.finish=cut?finish:'none';
  this.art.setVisible(this.finish!=='none');
  if(cut)this.color=parseInt(cuts[cut].color.slice(1),16);
  this.last=-1;
 }
 get openness(){return this.art.visible?this.last:0;}
 get visible(){return this.art.visible?this.finish:'none';}
 update(x:number,y:number,animate:boolean){
  const g=this.art;
  if(!g.visible)return;
  const gap=Math.hypot(x-g.x,y-g.y-28);
  const step=animate?Math.max(0,Math.min(12,Math.round((185-gap)/9))):12;
  if(step===this.last)return;
  this.last=step;
  const t=step/12,keeper=this.finish==='keeper',ink=0x1c3431;
  for(const side of [-1,1]){
   const x=side*(33+6*t),y=-20-11*t;
   for(const [weight,color] of [[6,ink],[2,keeper?0xffc968:0x98c271]]){
    g.lineStyle(weight,color).beginPath().moveTo(15*side,35).lineTo(31*side,24)
     .lineTo(38*side,6).lineTo(x,y).strokePath();
   }
   for(let i=0;i<4;i++){
    const a=side*(i%2?1:-1),u=side*(i<2?34:37),v=23-i*10;
    g.fillStyle(ink).fillTriangle(u,v,u+13*a,v-14,u+2*a,v-11);
    g.fillStyle(i%2?0x88b65d:0x4ba488).fillTriangle(u,v-2,u+9*a,v-11,u+3*a,v-9);
   }
   g.fillStyle(this.color,.10+.14*t).fillCircle(x,y,12+t*10);
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const u=x+Math.cos(a)*(3+6*t),v=y+Math.sin(a)*(4+5*t);
    g.fillStyle(ink).fillCircle(u,v,4+2*t);
    g.fillStyle(i%2?this.color:0xfff2c0).fillCircle(u,v,2.7+2*t);
    g.fillStyle(0xffffff,.83).fillCircle(u-1,v-1,1.3);
   }
   g.fillStyle(ink).fillCircle(x,y,5.3).fillStyle(0xffbf49).fillCircle(x,y,3.8);
   if(keeper){
    const v=y-15-5*t;
    g.fillStyle(ink).fillTriangle(x-10*side,v-5,x,v+7,x+10*side,v-5);
    g.fillStyle(0xffc558).fillTriangle(x-7*side,v-3,x,v+5,x+7*side,v-3)
     .fillTriangle(x-4,v+3,x,v-9,x+4,v+3);
    g.fillStyle(0xfffee0).fillCircle(x,v-6,2);
   }
  }
 }
}
