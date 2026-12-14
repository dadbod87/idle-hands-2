import {driftLight,gardenVisitors} from '../art/garden-lights.ts';
import {TILE,type Point} from '../game/world.ts';
import {SparrowFlight,BIRD_FRAME,YARD_BIRD_TEXTURE,baseBirdPose,writeBirdPose,type BirdPose} from '../art/yard-bird.ts';
import type Phaser from 'phaser';
import {writeSmokePose,type SmokePose} from '../art/residential.ts';
export type ChimneyAnchor={garden?:{x:number;y:number;prop:string|null};plotId:string;slot:number;x:number;y:number;depth:number};
export type BirdAnchor={plotId:string;slot:number;x:number;y:number;depth:number};
type Bird={flight:SparrowFlight;anchor:BirdAnchor;image:Phaser.GameObjects.Image;pose:BirdPose};
type Puff={anchor:ChimneyAnchor;image:Phaser.GameObjects.Image;phase:number;pose:SmokePose};
/** Only public house projection changes allocate quads; frame updates reuse every pose. */
export class ResidentialLife {
 private puffs:Puff[]=[];
 private birds:Bird[]=[];
 private generation=0;
 private glow:Phaser.GameObjects.Graphics;
 private beds:Array<{slot:number;x:number;y:number;count:number;cool:boolean}>=[];
 private frame=-1;
 private lit=0;
 private pose={x:0,y:0,alpha:0};
 constructor(private scene:Phaser.Scene){
  this.glow=scene.add.graphics().setDepth(-.1).setVisible(false);
 }
 private dusk(milliseconds:number,strength:number){
  const frame=strength>0&&this.beds.length?Math.floor(milliseconds/80):-1;
  if(this.frame===frame)return;
  this.frame=frame;
  this.lit=0;
  const ink=this.glow.clear().setVisible(false);
  if(frame<0)return;
  const view=this.scene.cameras.main.worldView,p=this.pose;
  for(const bed of this.beds){
   if(bed.y<view.top-54||bed.y>view.bottom+46||bed.x<view.left-136||bed.x>view.right+136)continue;
   for(let i=0;i<bed.count;i++){
    driftLight(p,frame*.08,bed.slot,i);
    const x=bed.x+p.x,y=bed.y+p.y,a=strength*p.alpha;
    if(x<view.left-14||x>view.right+14||y<view.top-14||y>view.bottom+14)continue;
    const hue=bed.cool?0x86fbe9:0xffdf62;
    ink.fillStyle(hue,a*.1).fillCircle(x,y,12);
    ink.fillStyle(hue,a*.26).fillCircle(x,y,6);
    ink.fillStyle(bed.cool?0xd6ffff:0xffffb4,a).fillCircle(x,y,2.5);
    this.lit++;
   }
  }
  ink.setVisible(this.lit>0);
 }
 replace(anchors:ReadonlyArray<ChimneyAnchor>,roomBirds:ReadonlyArray<BirdAnchor>=[]){
  this.beds=[];
  for(const {slot,garden} of anchors)if(garden)this.beds.push({slot,x:garden.x,y:garden.y,...gardenVisitors(garden.prop)});
  this.frame=-2;
  for(const bird of this.birds)bird.image.destroy();
  this.birds=[];
  if(roomBirds.length&&this.scene.textures.exists(YARD_BIRD_TEXTURE)){
   const texture=this.scene.textures.get(YARD_BIRD_TEXTURE);
   if(!texture.has('0'))this.scene.textures.addSpriteSheet('',texture,{frameWidth:BIRD_FRAME.width,frameHeight:BIRD_FRAME.height});
   this.birds=roomBirds.map(anchor=>({anchor,flight:new SparrowFlight(),pose:baseBirdPose(),image:this.scene.add.image(anchor.x,anchor.y,YARD_BIRD_TEXTURE,0)
     .setOrigin(.5,1).setScale(.75).setDepth(anchor.depth).setVisible(false)}));
  }
  for(const puff of this.puffs)puff.image.destroy();this.puffs=[];this.generation++;
  if(anchors.length>24)throw new Error('Residential life exceeds one authored block.');
  for(const anchor of anchors)for(let i=0;i<3;i++)this.puffs.push({anchor:{...anchor},image:this.scene.add.image(anchor.x,anchor.y,'residential-chimney-smoke').setDepth(anchor.depth).setAlpha(0).setVisible(false),phase:anchor.slot*.173+i/3,pose:{x:0,y:0,scale:.55,alpha:0}});
 }
 update(milliseconds:number,enabled:boolean,birdsAwake=false,visitor?:Point,light=0){
  this.dusk(milliseconds,enabled?light:0);
  const bounds=this.scene.cameras.main.worldView;
  for(const bird of this.birds){
   const {anchor,pose,image}=bird;
   const visible=birdsAwake&&anchor.x>bounds.left-66&&anchor.x<bounds.right+66&&anchor.y>bounds.top-22&&anchor.y<bounds.bottom+64;
   if(image.visible!==visible)image.setVisible(visible);
   if(!visible){
    bird.flight.reset();
    continue;
   }
   writeBirdPose(pose,milliseconds,anchor.slot,enabled);
   if(visitor)bird.flight.update(pose,milliseconds,(visitor.x+.5)*TILE-anchor.x,(visitor.y+.5)*TILE-anchor.y-33,enabled);
   const x=anchor.x+pose.x,y=anchor.y+pose.y;
   if(image.x!==x||image.y!==y)image.setPosition(x,y);
   if(String(image.frame.name)!==String(pose.frame))image.setFrame(pose.frame);
   if(image.flipX!==pose.flip)image.setFlipX(pose.flip);
  }
  for(const puff of this.puffs){const a=puff.anchor,active=enabled&&a.x>bounds.left-80&&a.x<bounds.right+80&&a.y>bounds.top-80&&a.y<bounds.bottom+80;
   writeSmokePose(puff.pose,milliseconds,puff.phase,active);puff.image.setVisible(active).setPosition(a.x+puff.pose.x,a.y+puff.pose.y).setScale(puff.pose.scale).setAlpha(puff.pose.alpha);
  }
 }
 snapshot(){return{gardenLights:this.lit,gardenFrame:this.frame,birds:this.birds.map(({anchor,image})=>({plotId:anchor.plotId,x:image.x,y:image.y,visible:image.visible,frame:image.frame.name})),generation:this.generation,allocated:this.puffs.length,puffs:this.puffs.map(p=>({plotId:p.anchor.plotId,slot:p.anchor.slot,anchorX:p.anchor.x,anchorY:p.anchor.y,x:p.image.x,y:p.image.y,scale:p.image.scaleX,alpha:p.image.alpha,visible:p.image.visible}))};}
}
