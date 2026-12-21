import {HollowScout} from './HollowScout.ts';
import {HollowHive} from './HollowHive.ts';
import type Phaser from 'phaser';
import type {Point} from '../game/world.ts';
import type {SoloHollow} from '../game/solo-hollow.ts';
import {hampers,type Side} from '../game/hollow-picnic.ts';

function hamper(scene:Phaser.Scene,p:Point){
 const g=scene.add.graphics().setPosition((p.x+.5)*32,(p.y+.5)*32).setDepth((p.y+.5)*32-1);
 g.fillStyle(0x4d3a31,.33).fillEllipse(3,1,45,11);
 const ink=0x422e31;
 for(const width of [7,3])g.lineStyle(width,width===7?ink:0xe8a752).beginPath().arc(0,-13,11,Math.PI,Math.PI*2).strokePath();
 g.fillStyle(ink).fillRoundedRect(-17,-15,34,17,5);
 g.fillStyle(0xa04e2f).fillRoundedRect(-15,-14,30,14,4);
 for(let row=0;row<3;row++)for(let i=-1;i<=1;i++){
  const x=i*9+(row===1?1:-1),y=-10+row*3;
  g.fillStyle(row===2?0xc3793d:0xf4b658).fillRoundedRect(x-4,y,8,2,1);
 }
 g.fillStyle(ink).fillRoundedRect(-20,-18,40,8,4);
 g.fillStyle(0xf2c373).fillRoundedRect(-18,-16,36,4,2);
 g.fillStyle(0xb1364c).fillTriangle(-14,-16,4,-16,-6,-4);
 g.fillStyle(0xffefd2).fillRect(-11,-16,4,4).fillRect(-7,-12,4,4).fillRect(-3,-16,4,4);
 return g.setVisible(false);
}

export class HollowPicnic{
 readonly skep;
 readonly scout;
 private baskets;
 private glints;
 private cake;
 private syrup;
 private stain;
 private crumbs;
 constructor(scene:Phaser.Scene){
  this.skep=new HollowHive(scene);
  this.scout=new HollowScout(scene);
  this.baskets=hampers.map(p=>hamper(scene,p));
  this.glints=this.baskets.map(g=>{
   const glow=scene.add.graphics().setPosition(g.x,g.y-34).setDepth(g.depth+.5).setVisible(false);
   glow.fillStyle(0x4b302e).fillTriangle(-9,-4,9,-4,0,6);
   glow.fillStyle(0xffdf73).fillTriangle(-6,-3,6,-3,0,3);
   glow.fillStyle(0xffffcb).fillRect(-4,-3,8,1);
   return glow;
  });
  const cake=this.cake=scene.add.graphics().setVisible(false);
  cake.fillStyle(0x4e302a).fillEllipse(0,0,24,17);
  cake.fillStyle(0xda8544).fillEllipse(0,-1,21,14);
  cake.fillStyle(0xffda85).fillEllipse(0,-3,20,11);
  cake.fillStyle(0x993552).fillEllipse(0,-4,15,8).fillCircle(4,-1,3);
  cake.fillStyle(0xffc1af).fillEllipse(-3,-6,5,2);
  this.syrup=scene.add.graphics().setVisible(false);
  for(let j=0;j<13;j++){
   const a=j*Math.PI*2/13;
   this.syrup.fillStyle(0x613a27).fillCircle(Math.cos(a)*36,Math.sin(a)*13,3.8)
    .fillStyle(0xffce53).fillCircle(Math.cos(a)*36,Math.sin(a)*13-1,2.9)
    .fillStyle(0xfff5ab).fillCircle(Math.cos(a)*36-1,Math.sin(a)*13-2,1.2);
  }
  this.crumbs=scene.add.graphics().setVisible(false);
  const stain=this.stain=scene.add.graphics().setDepth(.3).setVisible(false);
  stain.fillStyle(0x71354e,.78).fillEllipse(0,1,62,20);
  for(let i=0;i<13;i++){
   const x=Math.cos(i*2.4)*(29+i%4*4),y=Math.sin(i*2.4)*15;
   stain.fillStyle(0x972f58,.89).fillCircle(x,y,2+i%3);
   stain.fillStyle(0xffaf8e).fillCircle(x-1,y-1,1);
  }
 }
 hit(point:Point,round:SoloHollow):Side|undefined{
  for(const i of [0,1] as const){
   const g=this.baskets[i];
   if(g.visible&&round.offer(i)&&Math.abs(point.x-g.x)<=24&&Math.abs(point.y-g.y+15)<=22)return i;
  }
 }
 paint(round:SoloHollow,reduced:boolean,following:boolean){
  this.scout.paint(round,reduced,following);
  this.skep.paint(round,reduced);
  const v=round.view,bait=round.picnic,t=v?.serverAt??0;
  const live=v&&v.field.health>0&&!v.field.rematch&&!v.field.foe.variant&&round.healing>2&&v.field.snack;
  for(const i of [0,1] as const){
   const basket=this.baskets[i],glow=this.glints[i];
   basket.setVisible(!!live||!!bait&&!bait.stuck&&bait.side===i);
   const lit=live&&round.offer(i);
   glow.setVisible(!!lit);
   if(lit)glow.y=basket.y-34+(reduced?0:Math.sin(t*.012)*3);
  }
  this.crumbs.setVisible(false);
  this.syrup.setVisible(false);
  this.stain.setVisible(!!bait?.stuck);
  this.cake.setVisible(!!bait&&!bait.stuck);
  if(!bait)return;
  const basket=this.baskets[bait.side];
  if(bait.stuck){
   const phase=Math.min(1,Math.max(0,(t-bait.land)/410));
   if(round.glazed)this.syrup.setPosition(basket.x,basket.y).setDepth(.31).setVisible(true)
    .setScale(reduced?1:.8+.2*phase);
   this.stain.setPosition(basket.x,basket.y).setScale(reduced?1:.78+Math.min(.22,phase));
   if(!reduced&&phase<1){
    const ink=this.crumbs.clear().setPosition(basket.x,basket.y).setDepth(basket.y+.4)
     .setAlpha(Math.min(1,3*(1-phase))).setVisible(true);
    for(let j=0;j<12;j++){
     const x=(j%2?1:-1)*(19+phase*(12+j*2.7));
     const y=-6+(j%4)*3-(18+7*(j%5))*4*phase*(1-phase);
     ink.fillStyle(0x502839).fillCircle(x,y,3.6).fillStyle(j%3?0xc63455:0xffcf79).fillCircle(x,y,2.6);
     ink.fillStyle(0xfff2c7).fillCircle(x-1,y-1,1);
    }
   }
   return;
  }
  const f=reduced?1:Math.min(1,(t-bait.start)/360);
  const x=(bait.from.x+.5)*32,y=(bait.from.y+.5)*32;
  this.cake.setPosition(x+(basket.x-x)*f,y-18+(basket.y-y)*f-42*Math.sin(f*Math.PI))
   .setDepth(Math.max(y,basket.y)+4).setRotation(f===1?0:f*6.28);
 }
}
