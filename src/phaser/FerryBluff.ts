import type Phaser from 'phaser';
import {bluff,drawBluff} from '../art/ferry-bluff.ts';
import {TILE,type Point} from '../game/world.ts';

const key='post-bluff';
const edge=3*TILE;
// A three-tile lead for walking. A fresh scene may still have the previous
// camera bounds, so include the arriving feet and the current viewport.
export function nearBluff(camera:Pick<Phaser.Cameras.Scene2D.Camera,'width'|'height'|'zoom'>,feet:Point){
 const x=(feet.x+.5)*TILE,y=(feet.y+.5)*TILE;
 const half=camera.width/(2*camera.zoom);
 return x+half>=bluff.left-edge&&x-half<=bluff.left+bluff.width+edge&&
  y-camera.height/(2*camera.zoom)<=bluff.height+edge;
}
export function approachBluff(scene:Phaser.Scene,feet:Point){
 let image:Phaser.GameObjects.Image|undefined;
 const update=(p:Point)=>{
  if(image||!nearBluff(scene.cameras.main,p))return;
  if(!scene.textures.exists(key)){
   const t=scene.textures.createCanvas(key,bluff.width,bluff.height);
   if(!t)return;
   drawBluff(t.context);t.refresh();
  }
  image=scene.add.image(bluff.left,bluff.top,key).setOrigin(0).setDepth(-9.5);
 };
 update(feet);
 return update;
}
