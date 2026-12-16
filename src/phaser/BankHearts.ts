import type Phaser from 'phaser';
import type {BankRun} from '../game/bank-run.ts';

const ink=0x182037,cream=0xffefbc,coral=0xff6750;
type Graphics=Phaser.GameObjects.Graphics;

// A missed return costs time, not health. A spent sash catches only the
// current strike. Never replay a red damage burst during either recovery.
export function bankDamage(r:BankRun){
 return (r.phase==='impact'||r.phase==='recover')&&!r.dodged&&r.guard!=='caught';
}
function heart(f:Graphics,x:number,y:number,size:number,color:number){
 const r=size*.53;
 f.fillStyle(color).fillCircle(x-r*.9,y-r*.52,r).fillCircle(x+r*.9,y-r*.52,r)
  .fillTriangle(x-size*.95,y,x+size*.95,y,x,y+size);
}
export function bankHearts(f:Graphics,r:BankRun,x:number,y:number,t:number,reduced:boolean){
 const hurt=bankDamage(r);
 const struck=r.phase==='impact';
 const row=Math.max(12,y-72);
 f.fillStyle(ink,.95).fillRoundedRect(x-21,row-10,42,20,9);
 for(let i=0;i<2;i++){
  const px=x-9+i*18;
  heart(f,px,row,8,cream);
  heart(f,px,row,6.4,i<r.hearts?coral:ink);
  if(i<r.hearts)f.fillStyle(0xffd9ae).fillCircle(px-3,row-2,1.5);
  else if(hurt&&i===r.hearts){
   f.lineStyle(2,coral).beginPath().moveTo(px+2,row-6).lineTo(px-2,row).lineTo(px+1,row+1).lineTo(px-2,row+6).strokePath();
  }
 }
 if(r.guard==='ready')sashKnot(f,x-29,row);
 if(!hurt)return;
 const fade=struck?1:1-t*t;
 // A sharp, broken contour at the shoulders. Keep the face, feet and
 // collision point unobscured. With reduced motion only the fade remains.
 for(const sign of [-1,1]){
  const d=reduced?0:struck?t*5:5+t*10;
  const u=x+sign*(21+d),v=y-30;
  for(const [width,color] of [[7,ink],[4,coral],[1,cream]]){
   f.lineStyle(width,color,fade).beginPath().moveTo(u,v-15)
    .lineTo(u+sign*6,v-5).lineTo(u+sign*1,v-3)
    .lineTo(u+sign*8,v+8).strokePath();
  }
  if(!reduced&&struck)for(let i=0;i<3;i++){
   const sx=u+sign*(8+t*18),sy=v+(i-1)*16*t;
   f.lineStyle(3,i===1?cream:coral,1-t).lineBetween(sx,sy,sx+sign*7,sy+(i-1)*5);
  }
 }
}

// A tied knot means the cloth still has one catch. Untie it immediately
// on contact, even though the green threads linger through recovery.
function sashKnot(f:Graphics,x:number,y:number){
 f.fillStyle(ink).fillCircle(x,y,11);
 for(const side of [-1,1]){
  f.lineStyle(4,0x71dca6).beginPath().moveTo(x,y).lineTo(x+side*6,y-4)
   .lineTo(x+side*6,y+1).lineTo(x,y).lineTo(x+side*4,y+6).strokePath();
 }
 f.fillStyle(0xf6bc55).fillCircle(x,y,3).fillStyle(cream).fillCircle(x-1,y-1,1.5);
}
