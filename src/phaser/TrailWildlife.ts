import type Phaser from 'phaser';
import {illustrate} from '../art/inkwood-wildlife.ts';
import {sightings,type Animal} from '../game/inkwood-wildlife.ts';
import {TILE} from '../game/world.ts';

// Small, fixed set of frames. Never rasterize a face during the ambient loop.
export class TrailWildlife{
 private image:Phaser.GameObjects.Image;
 private baseX:number;
 private y:number;
 constructor(scene:Phaser.Scene,readonly id:Animal,point:{x:number;y:number}){
  const key='inkwood-visitor-'+id,w=288,h=240;
  if(!scene.textures.exists(key)){
   const sheet=scene.textures.createCanvas(key,w*3,h)!;
   for(let i=0;i<3;i++){
    const c=sheet.context;c.save();c.translate(i*w,0);c.scale(2,2);
    illustrate(c,id,i);c.restore();
    sheet.add(String(i),0,i*w,0,w,h);
   }
   sheet.refresh();
  }
  const stump=sightings[id].site==='trailhead';
  this.baseX=(point.x+(stump?3.4:-2.4))*TILE;
  this.y=point.y*TILE-4;
  this.image=scene.add.image(this.baseX,this.y,key,'0').setOrigin(.5,.85).setScale(id==='snail'?.19:.235).setDepth(this.y);
 }
 // Aim at the moving portrait, independent of the underlying stop.
 hit(point:{x:number;y:number}){
  return this.image.visible&&Math.hypot((point.x-this.image.x)/27,(point.y-this.image.y+19)/23)<=1;
 }
 update(ms:number,animate:boolean){
  const time=animate?ms%5400:0;
  const frame=time>4000&&time<4140?'2':time>1100&&time<2100?'1':'0';
  if(this.image.frame.name!==frame)this.image.setFrame(frame);
  const step=this.id==='owl'?0:Math.sin(time*Math.PI/2700);
  this.image.x=this.baseX+step*(this.id==='fox'?12:6);
  this.image.flipX=this.id==='fox'&&animate&&(time<1350||time>=4050);
  this.image.y=this.y-(this.id==='fox'?Math.abs(Math.sin(time*Math.PI/450))*2:0);
 }
 destroy(){this.image.destroy();}
}
