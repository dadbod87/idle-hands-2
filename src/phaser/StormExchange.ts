import type Phaser from 'phaser';
import {center,currentCast} from '../art/storm-weather.ts';
import type {Point} from '../game/world.ts';

export class StormExchange{
 private effects:Phaser.GameObjects.Graphics;
 private enemy:Phaser.GameObjects.Text;
 private self:Phaser.GameObjects.Text;
 constructor(scene:Phaser.Scene){
  this.effects=scene.add.graphics().setDepth(center.y+140);
  const number=()=>scene.add.text(0,0,'',{fontFamily:'Georgia',fontStyle:'bold',fontSize:'19px',stroke:'#12212a',strokeThickness:4}).setOrigin(.5).setDepth(center.y+145).setVisible(false);
  this.enemy=number();this.self=number();
 }
 draw(player:Point|undefined,motion:boolean,now=performance.now()){
  const cast=currentCast(now),g=this.effects;
  this.enemy.setVisible(false);this.self.setVisible(false);g.clear();
  if(!player||!cast)return;
  const {age,change,move,dealt,won}=cast;
  const sx=(player.x+.5)*32,sy=(player.y+.5)*32-26,tx=center.x+90,ty=center.y-47;
  const phase=Math.min(1,age/420),fade=Math.max(0,1-age/850);
  const block=move==='shelter';
  if(age>=300&&age<1260){
   this.enemy.setText(dealt?'−'+dealt:'Miss').setColor('#fff0a8').setPosition(tx+30,ty-45-(motion?(age-300)/35:0)).setVisible(true);
  }
  if(!won&&age>=900){
   const text=block?change?'Blocked +'+change:'Blocked':'−'+Math.abs(change)+' HP';
   this.self.setText(text).setColor(block?'#8ff9d2':'#ff9b88').setPosition(sx-18,sy-51-(motion?(age-900)/36:0)).setVisible(true);
  }
  if(!motion)return;
  if(move==='spark'&&age<850){
   const x=sx+(tx-sx)*phase,y=sy+(ty-sy)*phase-Math.sin(Math.PI*phase)*28;
   for(let i=0;i<8;i++){
    const u=Math.max(0,phase-.035*i);
    g.fillStyle(i<3?0xffd458:0xff8438,fade*(1-i/9)).fillCircle(sx+(tx-sx)*u,sy+(ty-sy)*u-Math.sin(Math.PI*u)*28,9-i);
   }
   g.fillStyle(0xfffbd2,fade).fillCircle(x,y,6);
   if(phase===1)for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9,r=(age-420)*.095;
    g.lineStyle(3,0xffde6b,fade).lineBetween(tx+Math.cos(a)*r,ty+Math.sin(a)*r,tx+Math.cos(a)*(r+10),ty+Math.sin(a)*(r+10));
   }
  }
  if(move==='echo'&&age<1050){
   for(let i=0;i<3;i++){
    const p=(age-i*135)/740;
    if(p<=0||p>=1)continue;
    g.lineStyle(4,i===1?0xd4a3ff:0x85dbff,1-p).strokeEllipse(sx,sy,22+225*p,11+98*p);
    g.fillStyle(0xe6c8ff,1-p).fillCircle(sx+(tx-sx)*p,sy+(ty-sy)*p+Math.sin(p*9)*13,6);
   }
  }
  if(block&&age<1450){
   const a=Math.min(1,age/200,(1450-age)/350);
   g.fillStyle(0x7bf6d6,.24*a).fillEllipse(sx,sy,80,92);
   g.lineStyle(4,0x7affcf,a).strokeEllipse(sx,sy,80,92);
   g.lineStyle(2,0xfff2b0,a).strokeEllipse(sx,sy,68,80);
   for(let j=0;j<6;j++){
    const t=age/320+j*Math.PI/3;
    g.fillStyle(0xe6fff6,a).fillCircle(sx+40*Math.cos(t),sy+46*Math.sin(t),4);
   }
  }
  if(!won&&age>640&&age<1210){
   const p=Math.min(1,(age-640)/310),a=Math.min(1,(1210-age)/260);
   const ex=sx+(block?33:0),ey=sy-4;
   const fromX=cast.surge?sx:tx-40,fromY=cast.surge?sy-145:ty-32;
   for(const [width,color] of [[9,0xc04244],[3,0xffebba]]){
    g.lineStyle(width,color,width===9?a*.65:a).beginPath().moveTo(fromX,fromY);
    for(let i=1;i<=7;i++){
     const u=p*i/7;
     g.lineTo(fromX+(ex-fromX)*u+(i===7?0:i%2?7:-7),fromY+(ey-fromY)*u+(i===7?0:i%2?-6:6));
    }
    g.strokePath();
   }
   if(p===1)g.lineStyle(4,block?0xbaffd6:0xff7462,a).strokeCircle(ex,ey,8+(age-950)/11);
  }
 }
}
