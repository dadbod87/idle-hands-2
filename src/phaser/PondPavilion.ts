import type Phaser from 'phaser';
import {moorhen,picnicFloor,picnicRoof} from '../art/pond-pavilion.ts';
import {pavilion,boards,type PavilionSong} from '../game/pond-pavilion.ts';
import {TILE} from '../game/world.ts';

function painted(scene:Phaser.Scene,key:string,width:number,height:number,x:number,y:number,paint:(c:CanvasRenderingContext2D)=>void){
 if(scene.textures.exists(key))return key;
 const tex=scene.textures.createCanvas(key,width*2,height*2);
 if(!tex)return '__MISSING';
 const c=tex.context;
 c.save();c.scale(2,2);c.translate(x,y);paint(c);c.restore();
 tex.refresh();return key;
}
export function picnicShelter(scene:Phaser.Scene,x:number,y:number){
 const layer=(key:string,art:typeof picnicRoof,depth:number)=>{
  const texture=painted(scene,key,240,216,24,72,art);
  return scene.add.image(x-24,y-72,texture).setOrigin(0).setDisplaySize(240,216).setDepth(depth);
 };
 layer('pavilion-floor',picnicFloor,y+31);
 return layer('pavilion-roof',picnicRoof,y+pavilion.height*TILE);
}
export function pondGuest(scene:Phaser.Scene,x:number,y:number){
 const key=painted(scene,'picnic-moorhen',60,48,30,24,moorhen);
 return scene.add.image(x,y,key).setScale(.5);
}

export class PicnicPerformance{
 private readonly bird:Phaser.GameObjects.Image;
 private readonly lights:Phaser.GameObjects.Graphics;
 private readonly x=pavilion.x*TILE;
 private readonly y=pavilion.y*TILE;
 private shown=-1;
 private tune='';
 private harmony=0;
 private hitAt=-1;
 constructor(scene:Phaser.Scene){
  this.bird=pondGuest(scene,this.x+96,this.y-4).setDepth(this.y+33).setVisible(false);
  this.lights=scene.add.graphics().setPosition(this.x,this.y).setDepth(this.y+32);
 }
 update(song:PavilionSong,ms:number,motion:boolean,harmony:number){
  if(!song.active){
   if(this.shown!==-1){this.shown=-1;this.lights.clear();this.bird.setVisible(false);}
   return;
  }
  if(song.custom!==this.tune||song.played!==this.shown||harmony!==this.harmony){
   this.tune=song.custom;
   if(song.played!==this.shown||(harmony&~this.harmony))this.hitAt=ms;
   this.shown=song.played;this.harmony=harmony;
   const g=this.lights.clear();
   for(let i=0;i<song.size;i++){
    const x=96+(i-(song.size-1)/2)*16;
    g.fillStyle(0x232336).fillCircle(x,27,6);
    g.fillStyle(i<song.played?0xffde84:0x736054).fillCircle(x,27,4);
   }
   for(let i=0;i<boards.length;i++){
    const u=57+39*i;
    if(harmony&(1<<i)){
     g.fillStyle(0x5be5f9,.29).fillCircle(u,60,21);
     g.lineStyle(2,0x94ffff).strokeEllipse(u,64,30,13);
     // The bass clef of the pond is, by decree, a pair of duck eggs.
     g.fillStyle(0x16364b).fillCircle(u,101,11);
     g.lineStyle(1.5,0x89f8ff).strokeCircle(u,101,10);
     g.fillStyle(0xc7ffff).fillEllipse(u-4,105,5,4).fillEllipse(u+3,103,5,4);
     g.lineStyle(2,0xc7ffff).beginPath().moveTo(u-2,105).lineTo(u-2,98)
      .lineTo(u+5,96).lineTo(u+5,103).strokePath();
    }
    if(song.next!==undefined&&song.next!==i)continue;
    g.fillStyle(0xffe694,.22).fillCircle(u,59,24);
    g.lineStyle(5,0x362739).strokeRoundedRect(u-17,41,34,36,6);
    g.lineStyle(3,0xffed9b).strokeRoundedRect(u-17,41,34,36,6);
    g.fillStyle(0x402532).fillTriangle(u-8,78,u+8,78,u,89);
    g.fillStyle(0xffefad).fillTriangle(u-6,79,u+6,79,u,87);
   }
  }
  const progress=motion?Math.min(1,Math.max(0,(ms-this.hitAt)/380)):1;
  const hop=Math.sin(progress*Math.PI);
  this.bird.setVisible(true).setFlipX(song.next===0)
   .setPosition(this.x+96,this.y-4-10*hop)
   .setRotation(hop*.16+(motion?.04*Math.sin(ms*.004):0));
 }
}
