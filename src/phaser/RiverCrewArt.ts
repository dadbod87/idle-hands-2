import {wayplate} from './Wayplate.ts';
import type Phaser from 'phaser';
import {CREW_SIDES,RIVER_GAUGES,type CrewSide,type RiverCrew} from '../game/river-crew.ts';
import {TILE} from '../game/world.ts';

export class RiverCrewArt {
 private flags:Partial<Record<CrewSide,Phaser.GameObjects.Graphics>>={};
 constructor(scene:Phaser.Scene){
  for(const side of CREW_SIDES){
   const point=RIVER_GAUGES[side].point,x=(point.x+.5)*TILE,y=point.y*TILE;
   const dock=scene.add.graphics().setPosition(x,y).setDepth(y);
   dock.fillStyle(0x53614b,.21).fillEllipse(0,4,56,19);
   dock.lineStyle(2,0x33483c).fillStyle(0xaf875c).fillRoundedRect(-19,-8,38,12,3).strokeRoundedRect(-19,-8,38,12,3);
   dock.lineStyle(4,0x4c5643).lineBetween(-10,-8,-10,-65).lineBetween(10,-8,10,-32);
   dock.fillStyle(0xe4d8a8).fillRect(-5,-41,21,28).lineStyle(2,0x3d4a3d).strokeRect(-5,-41,21,28);
   for(let index=0;index<5;index++)dock.lineStyle(1,0x647b6b).lineBetween(4,-37+index*4,12,-37+index*4);
   dock.fillStyle(0x62452f).fillRect(-17,-2,34,4);
   dock.lineStyle(2,0xffdb93).lineBetween(-16,-6,15,-6).lineBetween(-10,-62,-10,-10);
   dock.fillStyle(0xf6be63).fillCircle(-10,-65,4).lineStyle(1.5,0x463e2b).strokeCircle(-10,-65,4);
   dock.fillStyle(0x326b6c).fillRect(-3,-39,6,24);
   dock.fillStyle(0x8bd9cb).fillRect(-2,-28,4,12);
   dock.fillStyle(0xb95435).fillTriangle(0,-27,-6,-30,-6,-24);
   dock.lineStyle(2,0x855438).lineBetween(-4,-42,16,-42);
   const flag=scene.add.graphics().setPosition(x-12,y-65).setDepth(y+.1).setVisible(false);
   flag.fillStyle(0xb76e55).fillTriangle(0,0,-25,6,0,13).lineStyle(1.5,0x3d4a3d).strokeTriangle(0,0,-25,6,0,13);
   this.flags[side]=flag;
   wayplate(scene,x,y+17,RIVER_GAUGES[side].name);
  }
 }
 paint(hold:RiverCrew['hold'],now:number){
  for(const side of CREW_SIDES){
   const flag=this.flags[side]!;
   const visible=hold?.side===side&&hold.until>now;
   if(flag.visible!==visible)flag.setVisible(visible);
  }
 }
}
