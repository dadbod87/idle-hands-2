import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';

// White double chevrons distinguish a run from the paired counter soles.
// The outer teal disc is drawn outside the splash's damage circle.
export function splashSign(ink:Phaser.GameObjects.Graphics,center:Point,spot:Point){
 const a=Math.atan2(spot.y-center.y,spot.x-center.x);
 const x=(spot.x+.5)*TILE,y=(spot.y+.5)*TILE;
 const c=Math.cos(a),s=Math.sin(a);
 ink.fillStyle(0x103633,.97).fillCircle(x,y,12);
 ink.lineStyle(1.7,0x86f8d7,1).strokeCircle(x,y,11);
 ink.lineStyle(2.5,0xfffee5,1);
 for(const n of [-5,1]){
  ink.beginPath().moveTo(x+n*c-5*s,y+n*s+5*c)
   .lineTo(x+(n+4)*c,y+(n+4)*s)
   .lineTo(x+n*c+5*s,y+n*s-5*c).strokePath();
 }
}
