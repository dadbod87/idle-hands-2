import type Phaser from 'phaser';
import {residentFrame} from '../art/variety.ts';
import {paintStyle} from '../art/traveler-style.ts';
import type {Dress} from '../game/traveler-style.ts';
import type {Facing} from '../art/kit.ts';

// Copy only the three poses used by the encounter. The renderer can then
// move the resident without reading the world camera or changing its pose.
export type EncounterActor=Record<'ready'|'left'|'right',HTMLCanvasElement>;
export function encounterActor(rig:string,base:Phaser.Textures.Texture,dress:Dress|undefined,
 layers:readonly (Phaser.GameObjects.Image|undefined)[]):EncounterActor{
 function pose(facing:Facing,step:number){
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=208;
  const c=canvas.getContext('2d')!;
  c.scale(2,2);c.translate(40,24);
  const index=residentFrame(facing,step);
  const draw=(texture:Phaser.Textures.Texture)=>{
   if(!texture.has(String(index)))return;
   const frame=texture.get(index);
   c.drawImage(frame.source.image as CanvasImageSource,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,-32,0,64,80);
  };
  draw(base);
  for(const layer of layers)if(layer?.visible)draw(layer.texture);
  // Both hands carry the mirror during a hearing.
  if(dress)for(const slot of ['coat','head'] as const){
   if(dress[slot]==='plain')continue;
   c.save();paintStyle(c,rig,facing,dress,slot);c.restore();
  }
  return canvas;
 }
 return {ready:pose('north',0),left:pose('west',2),right:pose('east',2)};
}
