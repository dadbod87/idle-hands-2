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
export function paintStorm(g:Ink,cue:ReturnType<typeof meadowCue>,ms:number){
 if(cue==='none')return;
 const {x,y}=center;
 const surge=cue==='surge',warning=cue==='warning',calm=cue==='calm';
 const color=surge?0xffab54:warning?0xffdf86:calm?0xc9ee96:0x96eee2;
 const pulse=Math.sin(ms/520);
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
 g.fillStyle(0x1e3e49,.18).fillEllipse(x,y,115,50);
 g.lineStyle(4,0x183f48,.75).strokeEllipse(x,y,111,47);
 g.lineStyle(2,color,.88).strokeEllipse(x,y,111,47);
 if(warning||surge)g.lineStyle(2,color,.62).strokeEllipse(x,y,135+pulse*7,57+pulse*3);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const dx=x+55*Math.cos(a),dy=y+23*Math.sin(a);
  g.fillStyle(color,.75).fillCircle(dx,dy,2.3);
  if(surge)g.lineStyle(2,color,.9).lineBetween(dx,dy,dx+5,dy-8).lineBetween(dx+5,dy-8,dx-2,dy-7).lineBetween(dx-2,dy-7,dx+3,dy-15);
  if(calm||warning)g.fillStyle(color,.67).fillCircle(dx+Math.cos(i+ms*.002)*5,dy-12-Math.sin(a+ms*.002)*7,1.8);
 }
}

// Low cairns, split slate, and grassy verges frame the existing walking lane.
export function meadowStones(g:Ink){
 const {x,y}=center;
 for(const [dx,dy,h] of [[-180,-65,36],[-90,-79,48],[166,-72,43],[196,77,29],[-37,86,26]]){
  const a=x+dx,b=y+dy;
  g.fillStyle(0x40533c,.24).fillEllipse(a,b,60,13);
  g.lineStyle(2,0x304841).fillStyle(0x6a8078).fillRoundedRect(a-12,b-h,24,h,7).strokeRoundedRect(a-12,b-h,24,h,7);
  g.fillStyle(0xa0ada0).fillRoundedRect(a-9,b-h+2,14,h-6,5);
  g.fillStyle(0x405953).fillTriangle(a-6,b-h+10,a+6,b-h+10,a,b-h+20);
  g.lineStyle(2,0xdaf8d9).lineBetween(a-4,b-h+9,a,b-h+15).lineBetween(a,b-h+15,a+5,b-h+7);
  for(let j=0;j<5;j++){
   const px=a+j*9-18,py=b-j%2*3;
   g.fillStyle(0x455f50).fillEllipse(px,py,12,8);
   g.fillStyle(j%2?0x8d9d7c:0x718957).fillEllipse(px,py-2,10,5);
  }
 }
 for(let j=0;j<60;j++){
  const angle=j*2*Math.PI/60,a=x+Math.cos(angle)*146,b=y+Math.sin(angle)*63;
  if(Math.abs(b-y)<44)continue;
  g.fillStyle(0x778364,.8).fillEllipse(a,b,11,7);
  g.fillStyle(j%3?0xd4cda9:0xe5debb).fillEllipse(a,b-2,10,6);
 }
}
