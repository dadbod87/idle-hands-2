import type Phaser from 'phaser';
import {HOLLOW_NORTH,HOLLOW_POSTS} from '../game/briar-hollow-room.ts';
import {TILE} from '../game/world.ts';

type Ink=Phaser.GameObjects.Graphics;
export function briarBoundary(ink:Ink){
 const x=(HOLLOW_POSTS.left+.5)*TILE,end=(HOLLOW_POSTS.right+.5)*TILE;
 const y=(HOLLOW_POSTS.y+.5)*TILE,top=(HOLLOW_NORTH+.5)*TILE;
 // Worn grass along the three unfenced edges. Leave the combat layer above it.
 const edge=(a:number,b:number,c:number,d:number)=>{
  ink.lineStyle(3.5,0x677b4d,.38).lineBetween(a,b,c,d);
  ink.lineStyle(1.4,0xe6db9e,.65).lineBetween(a,b,c,d);
 };
 for(let u=x;u<end-8;u+=24)edge(u,top,u+10,top);
 for(const u of [x,end])for(let v=top;v<y-28;v+=24)edge(u,v,u,v+10);
 // Short outside rails lead to the open center. Do not suggest a solid barrier.
 for(const side of [-1,1]){
  const start=side===1?x:end;
  ink.fillStyle(0x39432f,.18).fillEllipse(start+side*33+6,y+5,94,11);
  for(let radius=46;radius>=6;radius-=5){
   ink.fillStyle(0xffce69,.055).fillCircle(start,y-30,radius);
  }
  for(const offset of [-9,0]){
   ink.lineStyle(6,0x553e2d,1).lineBetween(start,y+offset,start+side*68,y+offset);
   ink.lineStyle(3,0xb87b44,1).lineBetween(start,y+offset-1,start+side*68,y+offset-1);
  }
  for(const gap of [0,68]){
   const post=start+gap*side;
   ink.fillStyle(0x414c35,.4).fillEllipse(post+2,y+5,24,8);
   ink.lineStyle(12,0x52372d).lineBetween(post,y+4,post,y-21);
   ink.lineStyle(8,0xaa6a38).lineBetween(post,y+3,post,y-20);
   ink.lineStyle(2,0xeaa967).lineBetween(post-2,y+2,post-2,y-20);
   ink.fillStyle(0xf4c67b).fillEllipse(post,y-21,11,5);
   ink.fillStyle(0x97613e).fillEllipse(post,y-21,6,2);
   for(const k of [-14,-11])ink.lineStyle(2,0xf9da91).lineBetween(post-6,y+k,post+6,y+k-1);
   if(!gap){
    ink.fillStyle(0x393935).fillRoundedRect(post-7,y-39,14,18,3);
    ink.fillTriangle(post-9,y-37,post+9,y-37,post,y-45);
    ink.fillStyle(0xb27b41).fillTriangle(post-6,y-39,post+2,y-39,post,y-44);
    ink.fillStyle(0xf7bd58).fillRect(post-5,y-35,10,11);
    ink.fillStyle(0xffefa8).fillRect(post-4,y-34,6,8);
    ink.fillStyle(0x72452c).fillRect(post,y-35,1,11);
   }
   if(gap){
    ink.fillStyle(0x285646).fillTriangle(post-7,y-14,post+7,y-14,post,y-2);
    ink.fillStyle(0xf8cf68).fillCircle(post,y-10,2.2);
   }
  }
 }
 for(let u=x+81;u<end-78;u+=18)edge(u,y,u+8,y);
 // Seed heads and sorrel bunches grow outside the sparring lane.
 for(let i=0;i<23;i++){
  const px=i<18?(i%2?x-1:end+1)+(i%2?-1:1)*(13+(i*37)%62):x+37+(i-18)*68;
  const py=i<18?top+10+Math.floor(i/2)*28+5*Math.cos(i):top-12-(i*11)%27;
  ink.fillStyle(0x536946,.43).fillEllipse(px,py+1,23,7);
  if(i%4===0){
   ink.fillStyle(0x7d825b,.84).fillEllipse(px,py-3,15,9);
   ink.fillStyle(0xb9b785,.94).fillEllipse(px-1,py-5,13,6);
   ink.fillStyle(0xc8cb94,.88).fillEllipse(px+9,py-1,6,4);
   continue;
  }
  for(const n of i%3===0?[-1,0,1]:[-1,1]){
   const tip=py-6-(i+3*n+6)%7;
   ink.lineStyle(1.5,0x526b40).lineBetween(px+n*3,py,px+n*7,tip);
   ink.fillStyle(0x71874c,.9).fillTriangle(px+n*3-3,py,px+n*3+3,py,px+n*10,tip);
   if(i%3!==1||n===1){
    ink.fillStyle(n===0?0xe7be61:i%3?0xf7e4a7:0xc57945).fillEllipse(px+n*7,tip,5,4);
    ink.fillStyle(0xf9d36e).fillCircle(px+n*7,tip,1.3);
   }
  }
 }
}

// A carved return arrow and a leaf fan distinguish the posts even without color.
export function practiceMarker(g:Ink,fan:boolean){
 const y=fan?-23:-28;
 g.fillStyle(0x384533,.2).fillEllipse(7,3,39,10).fillEllipse(1,1,20,7);
 g.fillStyle(0x463932).fillRoundedRect(-5,y,10,2-y,2);
 g.fillStyle(0x96613f).fillRect(-3,y,6,-y);
 g.fillStyle(0xd49558).fillRect(-3,y,2,-y);
 g.fillStyle(0x4c342b,.7).fillRect(-3,y+10,6,5);
 g.fillStyle(0x433932).fillRoundedRect(-20,y-12,40,26,5);
 g.fillStyle(0x805335).fillRoundedRect(-18,y-10,36,22,4);
 g.fillStyle(0xe5b376).fillRoundedRect(-18,y-11,36,20,4);
 g.fillStyle(0x553c31).fillRoundedRect(-17,y-9,34,18,3);
 g.fillStyle(fan?0x556635:0x274e46).fillRoundedRect(-15,y-8,30,15,2);
 g.lineStyle(1,0xffdc8e).lineBetween(-15,y-11,12,y-11);
 for(const x of [-16,16]){
  g.fillStyle(0x402e26).fillCircle(x,y,2.1);
  g.fillStyle(0xf6c875).fillCircle(x,y-1,1.45);
 }
 if(fan){
  for(const side of [-1,0,1]){
   g.lineStyle(2.5,0xf4e4a8).lineBetween(0,y+5,side*9,y-(side?3:6));
   g.fillStyle(0xfceabe).fillCircle(side*9,y-(side?3:6),1.7);
  }
  g.fillStyle(0xd78a42).fillCircle(0,y+4,2);
 }else{
  g.lineStyle(2.4,0xffe8ac).beginPath().arc(-1,y,6,.1,Math.PI*1.6).strokePath();
  g.fillStyle(0xffe8ac).fillTriangle(-1,y-10,6,y-5,-2,y-2);
 }
 for(const side of [-1,1]){
  g.fillStyle(0x526444).fillTriangle(side*5,2,side*11,2,side*14,-6);
  g.fillStyle(0xa5b667).fillTriangle(side*5,2,side*9,1,side*7,-7);
 }
}
