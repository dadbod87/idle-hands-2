import type Phaser from 'phaser';

// Stroke width alone omits both round caps, including the contact point
// when a creature attacks without traveling. All inputs are world pixels.
export function chargeLane(g:Phaser.GameObjects.Graphics,x:number,y:number,tx:number,ty:number,r:number){
 const angle=Math.atan2(ty-y,tx-x),start=angle-Math.PI/2,end=angle+Math.PI/2;
 g.fillStyle(0xb34025,.54).lineStyle(2,0xffe6a0,1);
 if(x===tx&&y===ty){g.fillCircle(x,y,r).strokeCircle(x,y,r);return;}
 g.beginPath().moveTo(tx+r*Math.cos(start),ty+r*Math.sin(start))
  .arc(tx,ty,r,start,end).arc(x,y,r,end,start+2*Math.PI)
  .closePath().fillPath().strokePath();
}
