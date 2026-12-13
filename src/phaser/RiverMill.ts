import type Phaser from 'phaser';
import {TILE} from '../game/world.ts';
import type {millSignal} from '../game/river-mill.ts';
export type MillView=ReturnType<typeof millSignal>;

export class RiverMill{
 private walls:Phaser.GameObjects.Graphics;
 private wheel:Phaser.GameObjects.Graphics;
 private beacon:Phaser.GameObjects.Graphics;
 private last='';
 constructor(scene:Phaser.Scene){
  const x=74*TILE,y=11.9*TILE;
  this.walls=scene.add.graphics().setPosition(x,y).setDepth(y);
  this.beacon=scene.add.graphics().setPosition(x-10,y-142).setDepth(y+2).setVisible(false);
  for(const radius of [38,26,18,10])this.beacon.fillStyle(0xffb137,.13).fillCircle(0,0,radius);
  this.beacon.fillStyle(0xfff3ae).fillEllipse(0,0,8,14);
  this.wheel=scene.add.graphics().setPosition(x+58,y-28).setDepth(y+1);
 }
 paint(data:MillView,now:number,reduced:boolean){
  const curing=data.deadline>now;
  const stage=Math.floor(data.total/6)-Number(curing);
  const level=stage===3?data.level??0:0;
  const key=stage+'-'+data.total+'-'+level;
  this.beacon.setVisible(level>=3);
  if(level>=3)this.beacon.setAlpha(reduced?1:.85+.1*Math.sin(now/385)+.05*Math.sin(now/83));
  if(key!==this.last){
   this.last=key;
   const g=this.walls.clear(),w=this.wheel.clear();
   const beam=(x:number,y:number,u:number,v:number)=>{
    g.lineStyle(8,0x302d2d).lineBetween(x,y,u,v).lineStyle(5,0x985838).lineBetween(x,y,u,v);
   };
   g.fillStyle(0x162d33,.36).fillEllipse(0,0,206,24);
   if(stage>=2)g.fillStyle(0xecc67e).fillRect(-65,-80,110,65);
   if(stage>=1){
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){
     const x=-67+i*19+(j%2)*3;
     g.fillStyle(0x394345).fillRect(x,-9-j*8,20,10).fillStyle((i+j)%2?0xa59c83:0x898e7a).fillRect(x+1,-8-j*8,17,7);
    }
   }else{
    for(let i=0;i<9;i++){
     const x=-72+i*14,y=-4-(i%3)*4;
     g.fillStyle(0x444b43).fillRoundedRect(x,y-5,19,13,3).fillStyle(0x978d72).fillRoundedRect(x+2,y-4,14,8,2);
    }
    beam(-56,-10,-38,-42);beam(-37,-42,-15,-27);
    beam(35,-10,32,-48);beam(32,-48,14,-60);
   }
   if(stage>=2){
    for(const x of [-64,-27,10,44])beam(x,-21,x,-78);
    beam(-65,-77,44,-77);beam(-66,-26,44,-26);
    g.fillStyle(0x453632).fillRoundedRect(-23,-41,30,42,6).fillStyle(0x815035).fillRoundedRect(-20,-38,24,38,5);
    g.fillStyle(0xfce088).fillCircle(-1,-17,2);
    for(const x of [-55,17]){
     g.fillStyle(0x3b3733).fillRect(x,-63,20,26).fillStyle(stage===3?0xffed95:0x59858b).fillRect(x+2,-61,16,22);
     g.lineStyle(2,0x493931).lineBetween(x+10,-62,x+10,-38).lineBetween(x,-51,x+20,-51);
    }
    g.fillStyle(0x352f30).fillTriangle(-81,-73,-10,-124,61,-73);
    g.fillStyle(0xa24c36).fillTriangle(-72,-77,-10,-119,52,-77);
    g.lineStyle(3,0xd77c48).lineBetween(-56,-85,36,-85).lineBetween(-39,-96,19,-96);
    g.fillStyle(0x48382f).fillCircle(-10,-93,10).fillStyle(0xd5a455).fillCircle(-10,-93,6);
   }
   if(stage===3){
    if(level>=1){
     // The bindery leans against the west gable, with an envelope on its sign.
     g.fillStyle(0x42332c).fillRoundedRect(-118,-53,54,53,3);
     g.fillStyle(0xc58b51).fillRect(-114,-48,46,43);
     g.fillStyle(0x44312b).fillRect(-109,-35,35,30).fillStyle(0xffdd87).fillRect(-105,-31,27,21);
     for(const x of [-99,-91,-83])g.fillStyle(0x50362e).fillRect(x,-32,2,24);
     g.fillStyle(0x263a3c).fillTriangle(-127,-44,-92,-75,-57,-44);
     g.fillStyle(0x457a71).fillTriangle(-120,-47,-92,-70,-64,-47);
     g.fillStyle(0x553731).fillRoundedRect(-106,-57,28,19,3).fillStyle(0xffebc9).fillRect(-103,-54,22,13);
     g.lineStyle(2,0x985340).lineBetween(-103,-54,-92,-46).lineBetween(-92,-46,-81,-54);
     g.fillStyle(0xba4632).fillCircle(-92,-46,3);
    }
    if(level>=2){
     for(const left of [-117,-57]){
      g.fillStyle(0x372d29).fillRoundedRect(left,-10,36,14,3).fillStyle(0x965333).fillRect(left+2,-8,32,10);
      for(let i=0;i<3;i++){
       const x=left+7+i*11,y=-12-(i%2)*4;
       g.fillStyle(0x275844).fillEllipse(x,-10,14,8).fillStyle(0x64a575).fillEllipse(x-3,-12,8,4);
       g.fillStyle(0xb9dcff).fillEllipse(x,y,10,5).fillEllipse(x,y-2,5,8).fillStyle(0xffd45f).fillCircle(x,y,2);
      }
     }
    }
    if(level>=3){
     g.fillStyle(0x452c29).fillRect(-22,-156,24,36).fillStyle(0xd69946).fillRect(-19,-152,18,26);
     g.fillStyle(0x65392a).fillRect(-26,-128,32,5).fillTriangle(-30,-154,-10,-173,10,-154);
     g.fillStyle(0x317a75).fillTriangle(-24,-156,-10,-169,4,-156);
     g.fillStyle(0xf0c06b).fillCircle(-10,-171,3);
    }
    for(let i=0;i<12;i++){
     const angle=i*Math.PI/6,x=Math.cos(angle),y=Math.sin(angle);
     w.lineStyle(4,0x583729).lineBetween(0,0,x*30,y*30);
     w.lineStyle(5,0xc5854d).lineBetween(x*33-y*5,y*33+x*5,x*33+y*5,y*33-x*5);
    }
    w.lineStyle(7,0x482e29).strokeCircle(0,0,27).lineStyle(3,0xb66c40).strokeCircle(0,0,27);
    w.fillStyle(0x523a31).fillCircle(0,0,8).fillStyle(0xdcc16e).fillCircle(0,0,4);
   }else{
    if(data.total){
     for(const x of [-78,-53])beam(x,1,x,-68);
     beam(-82,-55,-47,-55);beam(-78,-5,-53,-54);
     g.fillStyle(0xffda75).fillRect(-72,-51,7,11);
    }
    for(let i=0;i<(curing?6:data.total%6);i++){
     const x=51+(i%3)*13,y=-13-Math.floor(i/3)*13;
     g.fillStyle(0x4d382c).fillRect(x,y,13,13).fillStyle(0xc08b53).fillRect(x+1,y+1,11,11);
     g.lineStyle(2,0x855535).lineBetween(x+1,y+1,x+11,y+11);
    }
   }
  }
  if(stage===3)this.wheel.setRotation(reduced?0:(now%18000)*Math.PI/9000);
 }
 destroy(){this.walls.destroy();this.wheel.destroy();this.beacon.destroy();}
}
