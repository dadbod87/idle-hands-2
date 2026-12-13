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
