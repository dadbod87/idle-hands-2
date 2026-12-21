import type Phaser from 'phaser';
import {center,reflections,meadowCue,surfaceLight} from '../art/storm-weather.ts';
import {COMMONS_PONDS} from '../game/town-expansion.ts';

type Ink=Phaser.GameObjects.Graphics;
export function paintWater(g:Ink,ms:number,mask:number,scene:object){
 const light=surfaceLight(scene);
 for(const [i,[x,y,w,h]] of COMMONS_PONDS.entries()){
  if(!(mask&(1<<i)))continue;
  for(const r of reflections(ms,x,y,w,h,light))
   g.lineStyle(1.7,r.color,r.alpha).lineBetween(r.x,r.y,r.x+r.width,r.y-.6);
  if(light.rain)for(let drop=0;drop<11;drop++){
   const t=ms/1080+drop*.618,cycle=Math.floor(t),p=t-cycle;
   const cx=(x+1.5+((cycle*17+drop*7)%31)/31*(w-3))*32;
   const cy=(y+1.5+((cycle*11+drop*13)%29)/29*(h-3))*32;
   g.lineStyle(1,0xd0efef,(1-p)*.6).strokeEllipse(cx,cy,3+p*19,1+p*8);
  }
 }
}
// One layout anchors the static slate and the changing inlay.
const cairns=[[-180,-65,36],[-90,-79,48],[166,-72,43],[196,77,29],[-37,86,26]] as const;
export function paintStorm(g:Ink,cue:ReturnType<typeof meadowCue>,ms:number){
 if(cue==='none')return;
 const {x,y}=center;
 const surge=cue==='surge',warning=cue==='warning',calm=cue==='calm';
 const color=surge?0xffab54:warning?0xffdf86:calm?0xc9ee96:0x96eee2;

 for(const [dx,dy,h] of cairns){
  const a=x+dx,b=y+dy-h+13;
  const glow=.75+Math.sin(ms*.003+dx)*.14;
  for(let i=1;i<=3;i++)g.fillStyle(color,(surge?.14:.07)*glow).fillCircle(a,b,5+i*5);
  g.fillStyle(color,.95).fillTriangle(a-3,b-3,a+3,b-3,a,b+1);
  if(surge||warning)g.fillStyle(color,.9).fillCircle(a,b-7,2);
 }
 if(surge||warning||cue==='clear'){
  for(let r=0;r<5;r++)g.fillStyle(0x1b3650,.045).fillEllipse(x+36,y-20,490-60*r,305-37*r);
  for(let j=0;j<25;j++){
   const a=j*2.4+ms*.00048;
   const px=x+32+Math.cos(a)*(110+j%5*18),py=y+Math.sin(a)*60-(j%7)*12;
   g.lineStyle(1.6,color,.52).lineBetween(px,py,px-6,py+4);
  }
 }
 if(calm){
  for(let j=0;j<15;j++){
   const a=j*2.4+ms*.00045;
   g.fillStyle(0xffed9c,.85).fillCircle(x+Math.cos(a)*74,y-25+Math.sin(a)*45,2.3);
  }
 }
 // During a fight the only closed ring is the personal counter.
 if(cue==='waiting'){
  g.fillStyle(0x1e3e49,.18).fillEllipse(x,y,115,50);
  g.lineStyle(4,0x183f48,.75).strokeEllipse(x,y,111,47);
  g.lineStyle(2,color,.88).strokeEllipse(x,y,111,47);
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const dx=x+64*Math.cos(a),dy=y+64*Math.sin(a);
  g.fillStyle(color,.75).fillCircle(dx,dy,2.3);
  if(surge)g.lineStyle(2,color,.9).lineBetween(dx,dy,dx+5,dy-8).lineBetween(dx+5,dy-8,dx-2,dy-7).lineBetween(dx-2,dy-7,dx+3,dy-15);
  if(calm||warning)g.fillStyle(color,.67).fillCircle(dx+Math.cos(i+ms*.002)*5,dy-12-Math.sin(a+ms*.002)*7,1.8);
 }
}

// Low cairns, split slate, and grassy verges frame the existing walking lane.
export function meadowStones(g:Ink){
 const {x,y}=center;
 for(const [dx,dy,h] of cairns){
  const a=x+dx,b=y+dy;
  for(let j=0;j<3;j++)g.fillStyle(0x283933,.13).fillEllipse(a+10-j*3,b+3,71-j*13,18-j*3);
  g.fillStyle(0x364342).fillRoundedRect(a-17,b-9,35,12,3);
  g.fillStyle(0x858977).fillRoundedRect(a-15,b-9,30,6,2);
  g.fillStyle(0x293f42).fillRoundedRect(a-13,b-h,26,h-4,5);
  g.fillStyle(0x546565).fillRoundedRect(a-10,b-h+2,21,h-9,4);
  g.fillStyle(0x85988d).fillRoundedRect(a-11,b-h+3,16,h-12,3);
  g.fillStyle(0xc5c6a3).fillTriangle(a-11,b-h+4,a+6,b-h+3,a-11,b-h+12);
  g.lineStyle(2,0x455454,.8).lineBetween(a+4,b-12,a-1,b-15).lineBetween(a-1,b-15,a+2,b-18);
  g.fillStyle(0x223c40).fillTriangle(a-8,b-h+8,a+8,b-h+8,a,b-h+21);
  g.lineStyle(2,0xb7d6ba).lineBetween(a-5,b-h+10,a,b-h+17).lineBetween(a,b-h+17,a+5,b-h+10);
  for(let j=0;j<5;j++){
   const px=a+j*9-18,py=b-j%2*3,r=4+(j*3+h)%4;
   g.fillStyle(0x435145).fillEllipse(px,py,r*2+2,r+4);
   g.fillStyle(j%2?0x8d9d7c:0x718957).fillEllipse(px,py-2,r*2,r+1);
   g.fillStyle(0xd3c795,.7).fillEllipse(px-2,py-3,5,2);
  }
 }
 for(let j=0;j<60;j++){
  const angle=j*2*Math.PI/60,a=x+Math.cos(angle)*146,b=y+Math.sin(angle)*63;
  if(Math.abs(b-y)<44)continue;
  g.fillStyle(0x778364,.8).fillEllipse(a,b,11,7);
  g.fillStyle(j%3?0xd4cda9:0xe5debb).fillEllipse(a,b-2,10,6);
 }
}
