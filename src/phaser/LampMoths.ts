import type Phaser from 'phaser';
import {mothPath} from '../game/lamp-trail.ts';
import {cuts,type Cut} from '../game/moon-mica.ts';
import {TILE} from '../game/world.ts';

// A procession down the path, under actors and signs. Draw once per trail
// visit, then only transform the tiny shapes while motion is enabled.
export function lampMoths(scene:Phaser.Scene,cut:Cut){
 const tone=parseInt(cuts[cut].color.slice(1),16);
 const line=mothPath(cut);
 const swarm=line.map(({x,y},i)=>{
  const g=scene.add.graphics().setDepth(1);
  for(const r of [15,10,7])g.fillStyle(tone,.18).fillCircle(0,0,r);
  for(const side of [-1,1]){
   g.fillStyle(0x2a292e,.92).fillTriangle(0,0,side*7,-5,side*4,4);
   g.fillStyle(tone).fillTriangle(0,0,side*5.5,-3,side*3,3);
   g.fillStyle(0xfffbe3).fillCircle(side*3,-1,1.4);
  }
  g.fillStyle(0xfff5b7).fillEllipse(0,0,2.5,7);
  const target=line[i+1]??line[i],origin=line[i-1]??{x:9,y:22};
  const angle=Math.atan2(target.x-origin.x,origin.y-target.y);
  g.setPosition(x*TILE,y*TILE-5).setRotation(angle);
  return {g,x:g.x,y:g.y,angle};
 });
 let last=-1;
 return {cut,destroy(){for(const {g} of swarm)g.destroy();},update(ms:number,moving:boolean){
  const tick=moving?Math.floor(ms/55)+1:0;
  if(tick===last)return;
  last=tick;
  swarm.forEach(({g,x,y,angle},i)=>{
   const phase=tick*.18-i*1.15;
   const flight=moving?Math.sin(phase)*5:0;
   g.setPosition(x+flight*Math.sin(angle),y-flight*Math.cos(angle))
    .setScale(moving?.8+.25*Math.cos(phase*3):1,1)
    .setAlpha(moving?.8+.2*Math.cos(phase):1);
  });
 }};
}
