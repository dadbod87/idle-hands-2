import {dyeOf,type Dye} from '../game/dye-tub.ts';
import type Phaser from 'phaser';
import {grip,paintStyle} from '../art/traveler-style.ts';
import {ART,type Facing} from '../art/kit.ts';
import {residentArt} from '../art/variety.ts';
import {SLOTS,type Dress,type Style} from '../game/traveler-style.ts';

type Slot=typeof SLOTS[number];
type Layer={
 image:Phaser.GameObjects.Image;texture:Phaser.Textures.CanvasTexture;
 style?:Style;dye?:Dye;rig?:string;facing?:Facing;
};
let serial=0;
export class Outfit{
 private layers:Partial<Record<Slot,Layer>>={};
 destroy(){for(const layer of Object.values(this.layers))layer.image.destroy();}
 paint(scene:Phaser.Scene,d:Dress|undefined,id:string,facing:Facing,x:number,y:number,frame:number,busy:boolean,armored=false){
  const rig=residentArt(id);
  const phase=frame?(frame-1)*Math.PI/3:0;
  const hand=grip(rig,facing);
  for(const slot of SLOTS){
   let layer=this.layers[slot];
   if(!d||d[slot]==='plain'||(slot==='hand'&&busy)){
    if(layer?.image.visible)layer.image.setVisible(false);
    continue;
   }
   // One recyclable surface per occupied slot. A color change never creates
   // a new texture, and scene shutdown releases the surfaces with the images.
   if(!layer){
    const key='dress-layer-'+(++serial);
    const texture=scene.textures.createCanvas(key,160,208);
    if(!texture)continue;
    const image=scene.add.image(x,y,key).setOrigin(.5,96/104).setScale(ART.actorScale/2);
    const manager=scene.textures;
    image.once('destroy',()=>{if(manager.exists(key))manager.remove(key);});
    layer={image,texture};this.layers[slot]=layer;
   }
   const dye=slot==='hand'?undefined:dyeOf(d,slot);
   if(layer.style!==d[slot]||layer.dye!==dye||layer.rig!==rig||layer.facing!==facing){
    const c=layer.texture.getContext();
    c.clearRect(0,0,160,208);
    c.save();c.scale(2,2);c.translate(40,24);
    paintStyle(c,rig,facing,d,slot);
    c.restore();layer.texture.refresh();
    if(slot==='hand')layer.image.setOrigin((40+hand.x)/80,(24+hand.y)/104);
    layer.style=d[slot];layer.dye=dye;layer.rig=rig;layer.facing=facing;
   }
   const {image}=layer;
   if(!image.visible)image.setVisible(true);
   const depth=y+(slot==='head'?.88:slot==='coat'?(armored?.44:.6):facing==='north'?-.1:.92);
   const swing=Math.sin(phase);
   let top=y-Math.abs(swing)*ART.actorScale,left=x;
   if(slot==='hand'){
    left+=hand.x*ART.actorScale+hand.sign*swing*1.6;
    top+=(hand.y-72)*ART.actorScale;
    const tilt=hand.sign*swing*(d.hand==='ranger'?-.18:d.hand==='warrior'?.04:.085);
    if(image.rotation!==tilt)image.setRotation(tilt);
   }
   if(image.x!==left||image.y!==top)image.setPosition(left,top);
   if(image.depth!==depth)image.setDepth(depth);
  }
 }
}
