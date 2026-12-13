import {dyeOf} from '../game/dye-tub.ts';
import type Phaser from 'phaser';
import {paintStyle} from '../art/traveler-style.ts';
import {ART,type Facing} from '../art/kit.ts';
import {residentArt} from '../art/variety.ts';
import {SLOTS,type Dress} from '../game/traveler-style.ts';

export class Outfit{
 private layers:Partial<Record<typeof SLOTS[number],Phaser.GameObjects.Image>>={};
 destroy(){for(const image of Object.values(this.layers))image.destroy();}
 paint(scene:Phaser.Scene,d:Dress|undefined,id:string,facing:Facing,x:number,y:number,frame:number,busy:boolean){
  const rig=residentArt(id);
  const phase=frame?(frame-1)*Math.PI/3:0;
  for(const slot of SLOTS){
   let image=this.layers[slot];
   if(!d||d[slot]==='plain'||(slot==='hand'&&busy)){
    if(image?.visible)image.setVisible(false);
    continue;
   }
   const key=['dress',slot,d[slot],rig,facing,slot==='hand'?'':dyeOf(d,slot)].join('-');
   if(!scene.textures.exists(key)){
    const texture=scene.textures.createCanvas(key,160,208);
    if(!texture)continue;
    const c=texture.getContext();
    c.save();c.scale(2,2);c.translate(40,24);
    paintStyle(c,rig,facing,d,slot);
    c.restore();texture.refresh();
   }
   if(!image){
    image=scene.add.image(x,y,key).setOrigin(.5,96/104).setScale(ART.actorScale/2);
    this.layers[slot]=image;
   }
   if(image.texture.key!==key)image.setTexture(key);
   if(!image.visible)image.setVisible(true);
   const depth=y+(slot==='head'?.88:slot==='coat'?.6:facing==='north'?-.1:.92);
   const top=y-Math.abs(Math.sin(phase))*ART.actorScale;
   const left=x+(slot==='hand'?Math.sin(phase)*1.6:0);
   if(image.x!==left||image.y!==top)image.setPosition(left,top);
   if(image.depth!==depth)image.setDepth(depth);
  }
 }
}
