import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';

// Paired soles mean a walkable dodge with a return in reach. Never promise
// that the player has arrived, or that their attack cooldown has expired.
export function chalkSteps(ink:Phaser.GameObjects.Graphics,steps:readonly Point[]){
 for(const step of steps){
  const x=(step.x+.5)*TILE,y=(step.y+.5)*TILE;
  ink.fillStyle(0x143c38,.9).fillCircle(x,y,11);
  ink.lineStyle(1.5,0xafffe3,1).strokeCircle(x,y,11);
  for(const d of [-1,1]){
   ink.fillStyle(0xddffe9,1).fillEllipse(x+d*3,y+d*1.5-2,4,6).fillCircle(x+d*3,y+d*1.5+3,1.7);
  }
 }
}
