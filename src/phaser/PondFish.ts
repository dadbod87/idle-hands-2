import type Phaser from 'phaser';
import type {PondSchool} from '../art/pond-shoal.ts';

export function drawFish(ink:Phaser.GameObjects.Graphics,shoal:ReturnType<PondSchool['sample']>,wetland:boolean){
 for(const [i,{x,y,flick,angle,size,flee}] of shoal.entries()){
  const ux=Math.cos(angle)*size,uy=Math.sin(angle)*size;
  const tint=wetland?0x334f4c:i===0?0xce7540:0x315d60;
  const tailX=x-12*ux+uy*8*flick,tailY=y-12*uy-ux*8*flick;
  ink.fillStyle(0x14393d,.17).fillEllipse(x+2,y+4,19*size,7*size);
  ink.fillStyle(tint,.77).fillTriangle(x-5*ux,y-5*uy,tailX-uy*4,tailY+ux*4,tailX+uy*4,tailY-ux*4);
  ink.lineStyle(5*size,tint,.8).lineBetween(x-4*ux,y-4*uy,x+4*ux,y+4*uy);
  ink.fillStyle(tint,.85).fillCircle(x+2*ux,y+2*uy,3.6*size);
  ink.lineStyle(1.4,wetland?0x97c8a9:0xffe8a2,.76).lineBetween(x-ux,y-uy,x+3*ux,y+3*uy);
  if(flee>.15)ink.lineStyle(1,0xdbffed,flee).strokeEllipse(tailX,tailY,12+flee*15,5+flee*8);
 }
}
