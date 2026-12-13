import type Phaser from 'phaser';
import {confirmedFall,fallFrame} from '../art/lower-fall.ts';
import type {LowerView} from '../game/lower-pumpworks.ts';
import {TILE} from '../game/world.ts';

type Fall=NonNullable<ReturnType<typeof confirmedFall>>;

export class LowerFall{
 private shell?:Fall&{start:number};
 private ink?:Phaser.GameObjects.Graphics;
 private frame=-1;
 private readonly scene:Phaser.Scene;
 constructor(scene:Phaser.Scene){this.scene=scene;}
 paint(before:LowerView|null,after:LowerView|null,reduced:boolean,now=performance.now()){
  const next=before!==after&&confirmedFall(before,after);
  if(next){
   this.shell={...next,start:now};
   this.frame=-1;
  }
  if(!this.shell)return;
  const {id,point,start}=this.shell;
  const age=now-start;
  const frame=fallFrame(age,reduced);
  if(!frame||!after||after.enemy||after.collectorChallenge?.status==='armed'){
   this.shell=undefined;
   this.ink?.clear().setVisible(false);
   return;
  }
  const key=reduced?-2:Math.floor(Math.min(460,age)/33);
  const g=this.ink??=this.scene.add.graphics();
  g.setAlpha(frame.opacity);
  if(this.frame===key)return;
  this.frame=key;
  const x=(point.x+.5)*TILE,y=(point.y+.5)*TILE;
  g.clear().setPosition(x,y).setDepth(y-30).setVisible(true);
  const {drop,spread,turn}=frame;
  const dark=0x293733,brass=0xd79a56;
  const boss=id==='collector';
  const h=-(1-drop)*(boss?31:14)-3;
  g.fillStyle(dark,.36).fillEllipse(0,2,boss?76:48,14);
  if(id==='mite'){
   for(const side of [-1,1])for(let i=0;i<3;i++){
    const toe=side*(20-8*drop+i*2);
    g.lineStyle(3,dark).lineBetween(side*10,h,toe,-3-8*spread-i*4);
   }
   g.fillStyle(dark).fillEllipse(0,h,38,21);
   g.fillStyle(0x738e64).fillEllipse(0,h-1,32,16);
   for(const side of [-1,1])g.lineStyle(2,dark).lineBetween(side*3,h,side*9,h);
   return;
  }
  const radius=boss?16:10;
  g.fillStyle(dark).fillRoundedRect(boss?-31:-21,h-11,boss?62:42,20,5);
  g.fillStyle(boss?0x58675d:0x7e9d91).fillRoundedRect(boss?-28:-18,h-8,boss?56:36,12,3);
  const wheel=drop*(boss?24:17),top=h-15*spread-4;
  g.fillStyle(dark).fillCircle(wheel,top,radius+3);
  g.fillStyle(brass).fillCircle(wheel,top,radius);
  for(const a of [turn,turn+Math.PI/2]){
   const dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
   g.lineStyle(3,dark).lineBetween(wheel-dx,top-dy,wheel+dx,top+dy);
  }
  g.fillStyle(0xffda85).fillCircle(wheel,top,3);
  if(boss){
   // Even in pieces the Collector supplies an itemized receipt.
   g.fillStyle(0xffedbb).fillRect(-19,h-6,14,18);
   for(const offset of [-2,2,6])g.lineStyle(1,0x72442e).lineBetween(-16,h+offset,-8,h+offset);
   if(spread>0)for(let i=0;i<3;i++)
    g.fillStyle(0xffedbb,.55*spread).fillCircle(-16-i*6,h-14-spread*(10+i*7),4+i*2);
  }
 }
}
