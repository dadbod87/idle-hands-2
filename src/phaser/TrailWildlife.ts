import type Phaser from 'phaser';
import {illustrate} from '../art/inkwood-wildlife.ts';
import {sightings,type Animal} from '../game/inkwood-wildlife.ts';
import {TILE} from '../game/world.ts';

// Small, fixed set of frames. Never rasterize a face during the ambient loop.
export class TrailWildlife{
 private image:Phaser.GameObjects.Image;
 private baseX:number;
 private y:number;
 private alert=false;
 private callAt=Infinity;
 private noticedAt=-Infinity;
 private lookLeft=false;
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
 // A short intake of breath lets the first walking gesture wake audio.
 // Use game time, independent of reduced-motion poses. Drop late sounds.
 callDue(time:number){
  if(time<this.callAt)return false;
  const fresh=time-this.callAt<280;
  this.callAt=Infinity;
  return fresh;
 }
 notice(player:{x:number;y:number},ms:number,time:number){
  const x=(player.x+.5)*TILE,y=(player.y+.5)*TILE;
  const gap=Math.hypot(x-this.image.x,y-this.image.y);
  if(gap>5*TILE){this.alert=false;this.callAt=Infinity;}
  if(this.alert||gap>3*TILE)return;
  this.alert=true;this.noticedAt=ms;this.lookLeft=x<this.image.x;this.callAt=time+110;
 }
 update(ms:number,animate:boolean){
  const time=animate?ms%5400:0;
  const age=ms-this.noticedAt;
  const listen=animate&&age>=0&&age<1000;
  const frame=listen?(age<160?'2':'1'):time>4000&&time<4140?'2':time>1100&&time<2100?'1':'0';
  if(this.image.frame.name!==frame)this.image.setFrame(frame);
  const step=this.id==='owl'?0:Math.sin(time*Math.PI/2700);
  this.image.x=this.baseX+step*(this.id==='fox'?12:6);
  this.image.flipX=this.id==='fox'&&animate&&(listen?this.lookLeft:time<1350||time>=4050);
  const lift=listen&&age<360?Math.sin(Math.PI*age/360)*(this.id==='snail'?1:this.id==='owl'?3:5):0;
  this.image.y=this.y-lift-(this.id==='fox'?Math.abs(Math.sin(time*Math.PI/450))*2:0);
 }
 destroy(){this.image.destroy();}
}
