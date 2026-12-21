import type Phaser from 'phaser';
import type {pantry} from '../game/hollow-preserves.ts';

type Ink=Phaser.GameObjects.Graphics;
type Stock=ReturnType<typeof pantry>;

function honeyMoth(scene:Phaser.Scene){
 const g=scene.add.graphics().setDepth(522).setVisible(false);
 for(const r of [23,16,11])g.fillStyle(0xffcd48,.1).fillCircle(0,0,r);
 for(const s of [-1,1]){
  g.fillStyle(0x463031).fillEllipse(s*6,-2,10,13).fillCircle(s*4,4,5);
  g.fillStyle(0xf7a439).fillEllipse(s*6,-2,8,10).fillCircle(s*4,4,3);
  g.fillStyle(0xffec8b).fillEllipse(s*7,-4,5,6);
  g.fillStyle(0x7b442c).fillCircle(s*5,-1,2);
  g.lineStyle(1.5,0x463031).lineBetween(0,-3,s*4,-9);
 }
 g.fillStyle(0x482d24).fillEllipse(0,0,5,14).fillStyle(0xffdd83).fillEllipse(0,1,2,7);
 return g;
}
export class HoneyMoths{
 private taper?:Ink;
 private fire?:Ink;
 private moths:Ink[]=[];
 private frame=-1;
 constructor(private scene:Phaser.Scene,private inside:boolean){}
 set(stock:Stock){
  const on=stock.candle==='lit';
  this.frame=-1;
  if(this.inside&&stock.candle&&stock.candle!=='comb'&&!this.taper){
   const g=this.taper=this.scene.add.graphics().setPosition(288,122).setDepth(126);
   g.fillStyle(0x352728,.4).fillEllipse(2,6,51,13);
   for(const x of [-16,12])g.fillStyle(0x39262a).fillRoundedRect(x,5,6,9,2)
    .fillStyle(0xecaf5c).fillRect(x+2,8,2,3);
   g.fillStyle(0x39262a).fillRoundedRect(-25,0,50,9,3)
    .fillStyle(0xba7843).fillRect(-23,2,46,5).fillStyle(0xffcc7a).fillRect(-23,2,46,2);
   g.fillStyle(0x36282a,.4).fillEllipse(2,1,39,12);
   g.fillStyle(0x392b32).fillEllipse(0,0,32,11);
   g.fillStyle(0xe69d45).fillEllipse(0,-1,28,7).fillCircle(15,-6,6);
   g.fillStyle(0x703e29).fillEllipse(0,-2,24,5).fillCircle(15,-6,3);
   g.fillStyle(0x503126).fillRoundedRect(-9,-26,18,26,4).fillRect(-1,-33,2,11);
   g.fillStyle(0xcc8030).fillRoundedRect(-7,-25,14,23,3);
   g.fillStyle(0xffd76b).fillRoundedRect(-7,-24,10,21,2).fillEllipse(0,-24,14,5);
   g.fillStyle(0xfff0ac).fillRect(-5,-24,3,9).fillRect(2,-24,3,5);
   const f=this.fire=this.scene.add.graphics().setPosition(288,92).setDepth(127);
   for(let r=62;r>=10;r-=6)f.fillStyle(0xffad36,.056).fillCircle(0,-4,r);
   f.fillStyle(0xff9738).fillEllipse(0,-6,12,18).fillTriangle(-5,-9,2,-20,5,-8);
   f.fillStyle(0xfffdbe).fillEllipse(0,-4,7,12);
  }
  this.taper?.setVisible(on||stock.candle==='cool');
  this.fire?.setVisible(on);
  if(on&&!this.moths.length){
   this.moths.push(honeyMoth(this.scene));
   if(!this.inside)this.moths.push(honeyMoth(this.scene));
  }
  this.moths.forEach((m,i)=>m.setVisible(on&&(this.inside||!(i?stock.plum:stock.berry))));
 }
 atWick(x:number,y:number){
  return !!this.taper?.visible&&Math.abs(x-this.taper.x)<=22&&Math.abs(y-this.taper.y+18)<=25;
 }
 guide(x:number,y:number){
  if(this.inside)return -1;
  return this.moths.findIndex(g=>g.visible&&Math.hypot(x-g.x,y-g.y)<=23);
 }
 fly(now:number,motion:boolean){
  if(!this.moths.length)return;
  const frame=motion?Math.floor(now/50):0;
  if(frame===this.frame)return;
  this.frame=frame;
  const t=frame*.05;
  if(this.fire?.visible)this.fire.setScale(1+.06*Math.sin(t*11),1+.08*Math.cos(t*8));
  for(const [i,g] of this.moths.entries()){
   if(!g.visible)continue;
   const u=motion?(1-Math.cos(t*1.45))*.5:.43;
   if(this.inside)g.setPosition(301+Math.cos(t*1.8)*14,94+Math.sin(t*3.6)*12);
   else g.setPosition(416+(i?1:-1)*(133+u*29),546-u*2+Math.sin(t*6)*2);
   g.setScale(motion?.76+Math.sin(t*14)*.24:1,1).setRotation(Math.sin(t*3.6)*.33);
  }
 }
}
