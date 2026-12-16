import type Phaser from 'phaser';
import {NODE_CAPACITY,type ResourceId} from '../game/workshop.ts';

const ink=0x343c34,cream=0xffe6ac;

// Keep the authored full piles. Rebuild the smaller silhouette only on a
// stock change, using the same foot anchor and depth as the full bin.
export class DepotStock{
 private contents?:Phaser.GameObjects.Graphics;
 private count=NODE_CAPACITY;
 constructor(private readonly prop:Phaser.GameObjects.Image,private readonly kind:ResourceId){}
 get visibleStock(){return this.count;}

 show(stock:number){
  if(stock===this.count)return;
  this.count=stock;
  const full=stock>=NODE_CAPACITY;
  this.prop.setVisible(full);
  if(full){this.contents?.clear().setVisible(false);return;}
  const g=this.contents??=this.prop.scene.add.graphics().setPosition(this.prop.x,this.prop.y).setDepth(this.prop.depth);
  g.clear().setVisible(true);
  const polygon=(tone:number,...xy:number[])=>{
   g.fillStyle(tone).beginPath().moveTo(xy[0],xy[1]);
   for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
   g.closePath().fillPath();
  };
  g.fillStyle(0x3e3027,.18).fillEllipse(3,1,51,10);
  g.fillStyle(0x302b23,.28).fillEllipse(1,0,37,6);
  if(this.kind==='timber'){
   // Empty bearers, leather strap and two alternating runs of cedar.
   for(const x of [-15,6]){
    polygon(ink,x,2,x+7,4,x+19,-8,x+19,-12,x+12,-14,x,-4);
    polygon(0xa3764c,x+1,-4,x+13,-12,x+17,-11,x+6,0);
    polygon(0x694f36,x+1,-3,x+6,1,x+6,2,x+1,1);
   }
   for(let i=0;i<stock;i++){
    const x=(i%2)*13-23,y=-4-9*Math.floor(i/2);
    polygon(ink,x,y-8,x+19,y-18,x+33,y-14,x+33,y-6,x+14,y+5,x,y+1);
    polygon(0xecbe84,x+2,y-8,x+19,y-16,x+30,y-13,x+13,y-5);
    polygon(0x97613d,x+14,y-4,x+31,y-12,x+31,y-7,x+14,y+3);
    polygon(0xcc8956,x+2,y-6,x+12,y-3,x+12,y+2,x+2,y);
    g.lineStyle(1,0x865938).lineBetween(x+4,y-3,x+9,y-1);
   }
   if(!stock){
    g.lineStyle(4,0x31534a).lineBetween(-18,-4,-5,0).lineBetween(-5,0,9,-9);
    g.lineStyle(2,0xc8ac70).strokeRect(-8,-4,7,5);
   }
  }else{
   const scrap=this.kind==='scrap';
   polygon(ink,-24,-19,-15,-24,18,-24,24,-19,19,1,-19,1);
   polygon(scrap?0x719c93:0xd8ab79,-21,-19,-14,-22,17,-22,21,-19,17,-2,-17,-2);
   polygon(0x544334,-20,-18,-13,-21,16,-21,21,-18,16,-15,-17,-15);
   for(let i=0;i<stock;i++){
    const x=-12+(i%3)*12+(i>2?5:0),y=-20-Math.floor(i/3)*8-i%2*3;
    if(scrap){
     g.fillStyle(ink).fillCircle(x,y,7).fillStyle(i%2?0xb6c6b1:0xd19b53).fillCircle(x,y,5);
     g.fillStyle(0x474b3b).fillCircle(x,y,2);
     g.lineStyle(2,cream).lineBetween(x-3,y-3,x-1,y-4);
    }else{
     polygon(ink,x-6,y-7,x+6,y-9,x+7,y+5,x-5,y+7);
     polygon(cream,x-4,y-5,x+4,y-7,x+5,y+4,x-3,y+5);
     g.lineStyle(2,0xab5437).lineBetween(x-4,y-1,x+5,y-3);
    }
   }
   polygon(ink,-22,-17,23,-17,19,1,-19,1);
   polygon(scrap?0x739890:0xd4aa7c,-19,-15,20,-15,16,-1,-16,-1);
   polygon(scrap?0x4f746e:0xad7c53,11,-13,20,-15,16,-1,8,-1);
   g.lineStyle(2,cream).lineBetween(-18,-14,17,-14);
   for(const x of [-14,14])g.fillStyle(ink).fillCircle(x,-9,1.5);
   g.fillStyle(scrap?0x334f50:0x905032).fillRoundedRect(-10,-11,20,8,2);
   g.lineStyle(2,cream).lineBetween(-5,-7,5,-7);
  }
  // Six nail holes, one bright brass head per unit still on the rack.
  if(stock){
   g.fillStyle(ink).fillRoundedRect(-16,-6,32,7,3);
   for(let i=0;i<NODE_CAPACITY;i++)g.fillStyle(i<stock?0xffdf88:0x121f20).fillCircle(-12.5+i*5,-2.5,1.8);
  }
 }
}
