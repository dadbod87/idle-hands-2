import type Phaser from 'phaser';
import {cuts} from '../game/moon-mica.ts';
import type {Lens} from '../game/lampwright.ts';
import type {Point} from '../game/world.ts';

export type MossLight={lens:Lens|null;flashAt:number;focused:boolean};

// A pair of buds opens toward the lamp. Use the lens's own cut color.
// Keep the reflected beam below the eyes, with no full-screen flash.
export function lightLeaves(g:Phaser.GameObjects.Graphics,light:MossLight|undefined,
 now:number,reduced:boolean,bloom:boolean,foe:Point,feet:Point){
 const age=now-(light?.flashAt??-Infinity);
 const fired=age>=0&&age<420;
 if(!light?.lens||!bloom&&!fired){
  if(g.visible)g.setVisible(false);
  return false;
 }
 const shade=Number.parseInt(cuts[light.lens.cut].color.slice(1),16);
 const {x,y}=foe,sign=feet.x<x?-1:1;
 const from=feet.x-sign*9,top=feet.y-18,to=x+sign*24,end=y-29;
 const awake=fired||light.focused;
 const glow=reduced?1:.85+.15*Math.sin(now/83);
 g.clear().setVisible(true).setDepth(Math.max(feet.y,y)+5);
 if(awake){
  const progress=fired?(reduced?1:Math.min(1,age/120)):0;
  const strength=fired?1-age/480:.64*glow;
  g.lineStyle(fired?11:4,shade,strength*.6).lineBetween(from,top,to,end);
  g.lineStyle(fired?3:1.4,0xfff9cd,strength).lineBetween(from,top,to,end);
  if(fired){
   const u=from+(to-from)*progress,v=top+(end-top)*progress;
   g.fillStyle(0xfff8c8,strength).fillCircle(u,v,6);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,t=reduced?18:age*.09;
    g.fillStyle(i%2?shade:0xfff4cc,strength).fillEllipse(u+Math.cos(a)*t,v+Math.sin(a)*t,4,7);
   }
  }
 }
 if(!fired){
  for(const side of [-1,1]){
   const u=x+side*24,v=y-29,on=awake&&side===sign;
   const r=on?6:2;
   if(on)g.fillStyle(shade,.35*glow).fillCircle(u,v,17);
   for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5-.3;
    const px=u+r*Math.cos(a),py=v+r*Math.sin(a);
    g.fillStyle(0x264338).fillCircle(px,py,5).fillStyle(on?0xfff2ac:0x70a54e).fillCircle(px,py,3.7);
   }
   g.fillStyle(0x654536).fillCircle(u,v,4.6).fillStyle(shade).fillCircle(u,v,3.5);
   g.fillStyle(0xffffde).fillCircle(u-1,v-1,1.4);
  }
 }
 g.fillStyle(0x352835).fillCircle(from,top,5).fillStyle(shade).fillCircle(from,top,4)
  .fillStyle(0xfffbe2).fillCircle(from-1,top-1,1.6);
 return fired;
}
