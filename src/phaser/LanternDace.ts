import type Phaser from 'phaser';
import {glints,stillMs,type DaceTrail} from '../game/lantern-dace.ts';
import {TILE} from '../game/world.ts';

const ink=0x142438,cream=0xfff9c6,apricot=0xffad50,coral=0xdb5542;
type Pen=Phaser.GameObjects.Graphics;
function glow(g:Pen,x:number,y:number,r:number){
 for(let i=6;i;i--)g.fillStyle(apricot,.075).fillCircle(x,y,r*i/6);
}

// A body turns independently of the forked tail. Keep the silhouette readable
// without motion. The lantern and its matching mark both stay on the south side.
export class LanternDace{
 private x:number=glints[0].fishX;
 private y:number=glints[0].fishY;
 private last=-1;
 private changedAt=0;
 private startX=this.x;
 private startY=this.y;
 draw(g:Pen,trail:DaceTrail,frame:number,reduced:boolean){
  const spot=glints[trail.step];
  const t=frame*.28;
  const target=spot??glints[0]!;
  if(this.last!==trail.step){
   this.startX=this.x;this.startY=this.y;this.changedAt=frame;
   this.last=trail.step;
  }
  const travel=reduced?1:Math.min(1,Math.max(0,frame-this.changedAt)/6);
  const mix=travel*travel*(3-2*travel);
  this.x=this.startX+(target.fishX-this.startX)*mix;
  this.y=this.startY+(target.fishY-this.startY)*mix;
  const x=this.x+Math.sin(t*.52)*6,y=this.y+Math.sin(t)*3+Math.sin(Math.PI*mix)*12;
  const dir=spot?-1:1,tail=Math.sin(t*2)*4;
  g.fillStyle(ink,.47).fillEllipse(x+4,y+8,41,11);
  glow(g,x,y,37);
  for(const side of [-1,1]){
   g.fillStyle(ink).fillTriangle(x-dir*9,y,x-dir*27,y+tail+side*11,x-dir*22,y+tail);
   g.fillStyle(coral).fillTriangle(x-dir*12,y,x-dir*24,y+tail+side*8,x-dir*21,y+tail);
  }
  g.fillStyle(ink).fillEllipse(x,y,35,19);
  g.fillStyle(apricot).fillEllipse(x,y-1,31,14);
  g.fillStyle(cream).fillEllipse(x+dir*3,y-4,20,6);
  g.fillStyle(coral).fillTriangle(x,y+3,x-dir*10,y+12+tail*.36,x-dir*8,y+2);
  g.fillStyle(ink).fillCircle(x+dir*9,y-1,3);
  g.fillStyle(cream).fillCircle(x+dir*10,y-2,1.2);
  g.lineStyle(1.5,0xd3fff3,.68).lineBetween(x-18,y+7,x+4,y+7).lineBetween(x+8,y+6,x+18,y+6);
  if(!spot)return;
  const u=(spot.x+.5)*TILE,v=(spot.y+.5)*TILE;
  for(let i=1;i<=5;i++){
   const a=(i+frame%5/5)/7;
   g.fillStyle(cream,.7).fillCircle(x+(u-x)*a+3*Math.sin(t+i),y+(v-y)*a,i%2?1.8:1.2);
  }
  glow(g,u,v,31);
  g.fillStyle(ink,.78).fillCircle(u,v,15);
  g.lineStyle(2,apricot).strokeCircle(u,v,15);
  g.fillStyle(cream).fillTriangle(u-9,v,u+9,v,u,v-4).fillTriangle(u-9,v,u+9,v,u,v+4)
   .fillTriangle(u,v-11,u,v+11,u-4,v).fillTriangle(u,v-11,u,v+11,u+4,v);
  if(trail.held>0)g.lineStyle(4,cream).beginPath().arc(u,v,18,-Math.PI/2,Math.PI*(2*trail.held/stillMs-.5)).strokePath();
 }
}
