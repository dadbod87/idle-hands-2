import type Phaser from 'phaser';
import {hive} from '../game/hollow-hive.ts';
import type {SoloHollow} from '../game/solo-hollow.ts';
import {TILE,type Point} from '../game/world.ts';

// The wall is already solid. Hang the straw shelter on the near face,
// behind both combatants. Only bees and chips can fly above the actors.
export class HollowHive{
 private basket;
 private swarm;
 private frame=-1;
 private pose=-1;
 constructor(scene:Phaser.Scene){
  const x=(hive.x-.74)*TILE,y=(hive.y+.29)*TILE;
  const g=this.basket=scene.add.graphics().setPosition(x,y).setDepth(y-3);
  g.fillStyle(0x322638,.38).fillEllipse(2,1,42,12);
  g.fillStyle(0x372932).fillRoundedRect(-19,-5,38,7,3);
  g.fillStyle(0xc4834c).fillRect(-17,-4,34,3);
  for(let i=0;i<5;i++){
   const w=[16,16,14,11,7][i]!,h=-10-5*i;
   g.fillStyle(0x492d28).fillRoundedRect(-w,h,w*2,8,4)
    .fillStyle(0xb9612a).fillRoundedRect(1-w,h+1,w*2-2,5,3)
    .fillStyle(0xf4ae44).fillRoundedRect(1-w,h+1,w*2-5,3,2)
    .fillStyle(0xffdf82).fillRect(4-w,h+1,w-2,1);
  }
  g.fillStyle(0x452728).fillCircle(-2,-10,5).fillRect(-7,-10,10,5);
  g.fillStyle(0x201c29).fillCircle(-2,-10,3);
  this.swarm=scene.add.graphics().setPosition(x,y).setDepth(y+98);
 }
 approach(p:Point,round:SoloHollow){
  const f=round.view?.field;
  if(!f?.health||f.foe.variant||f.rematch||round.picnic||Number.isFinite(round.crashAt)||
     (f.foe.phase!=='patrol'&&f.foe.phase!=='chase'))return;
  if(Math.hypot((p.x-this.basket.x)/23,(p.y-this.basket.y+16)/23)>1)return;
  // Walk beside the hive. No lure, dodge or hit is submitted by this tap.
  return {x:hive.x+.08,y:hive.y+.72};
 }
 paint(round:SoloHollow,reduced:boolean){
  const v=round.view;
  const live=!!v&&!v.field.foe.variant&&!v.field.rematch;
  const t=v?.serverAt??0,aim=round.hiveLinedUp,age=t-round.crashAt;
  const pose=!live?0:aim?1:age<760?2:age<2550?3:4;
  const frame=live&&!reduced?Math.floor(t/42):0;
  if(this.frame===frame&&this.pose===pose)return;
  this.frame=frame;this.pose=pose;
  const g=this.swarm;
  this.basket.setVisible(live);g.clear().setVisible(live);
  if(!live)return;
  const jolt=Math.max(0,1-age/580);
  const f=reduced?0:t*.004;
  this.basket.setRotation((reduced||!jolt?0:jolt*.56*Math.sin(age*.038))+(age<2550?-.31:0));
  if(aim){
   for(const side of [-1,1])for(const n of [0,1,2]){
    const d=side*(18+Math.sin(f*3)*2),h=-27+n*9;
    g.lineStyle(3,0x634228).lineBetween(d,h,d*1.44,h-6+6*n)
     .lineStyle(2,0xffea78).lineBetween(d,h,d*1.44,h-6+6*n);
   }
  }
  if(age<760)for(let i=0;i<12;i++){
   const a=i*2.4,r=(reduced?.48:age/760)*(37+i%3*14);
   g.fillStyle(0xffd355).fillCircle(Math.cos(a)*r,Math.sin(a)*r*.69-14,2+i%2);
  }
  const busy=age<2550;
  for(let i=0;i<(busy?7:3);i++){
   const a=f+i*2.4,r=busy?40:22;
   const drift=busy?(reduced?1:Math.min(1,age/360)):0;
   const x=Math.sin(a)*r+drift*35,y=-24+drift*23+Math.sin(i*4+f*1.7)*(busy?23:9);
   g.fillStyle(0xfff9dc,.94).fillEllipse(x+1,y-3,5,4)
    .fillStyle(0x36291d).fillEllipse(x,y,8,6)
    .fillStyle(0xffc034).fillRect(x-1,y-2,3,4);
  }
  if(!reduced&&!busy&&!aim&&!round.picnic&&!Number.isFinite(round.crashAt)&&
     (v?.field.foe.phase==='patrol'||v?.field.foe.phase==='chase')){
   // A scout runs between the entrance and the open side of the wall.
   const u=(1-Math.cos(t*.0022))*.5;
   const x=u*41+Math.sin(u*6)*6,y=-13+u*37;
   g.fillStyle(0xfff3ca,.9).fillEllipse(x-2,y-3,4,4).fillEllipse(x+2,y-3,4,4)
    .fillStyle(0x352426).fillEllipse(x,y,9,6).fillStyle(0xffc141).fillRect(x-1,y-2,3,4);
  }
  if(busy){
   const y=-46-(reduced?0:Math.min(16,age*.034));
   for(const [x,h] of [[-6,y],[6,y],[0,y-10]]){
    g.fillStyle(0x67361c).fillCircle(x,h,7).fillStyle(0xffb72e).fillCircle(x,h,5)
     .fillStyle(0xfff3b3).fillCircle(x-1,h-2,2);
   }
  }
 }
}
