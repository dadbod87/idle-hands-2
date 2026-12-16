import {hartParts} from '../art/hart-contact.ts';
import type {LabelBounds} from '../art/resident-labels.ts';
import type Phaser from 'phaser';
import {dodgeSteps} from '../art/meadow-steps.ts';
import {clearMark,STORM_RADIUS,MEADOW_RADIUS} from '../game/stormhart.ts';
import {center,counterMark,currentCast,MARK_REVEAL_MS,meadowLoot} from '../art/storm-weather.ts';
import type {Point} from '../game/world.ts';

export class StormExchange{
 private lastMark?:Point;
 private ring?:LabelBounds;
 private steps:Point[]=[];
 private ground:Phaser.GameObjects.Graphics;
 private effects:Phaser.GameObjects.Graphics;
 private enemy:Phaser.GameObjects.Text;
 private receipt:Phaser.GameObjects.Text;
 private self:Phaser.GameObjects.Text;
 constructor(scene:Phaser.Scene){
  this.ground=scene.add.graphics().setDepth(center.y-74);
  this.effects=scene.add.graphics().setDepth(center.y+140);
  const number=()=>scene.add.text(0,0,'',{fontFamily:'Georgia',fontStyle:'bold',fontSize:'19px',stroke:'#12212a',strokeThickness:4}).setOrigin(.5).setDepth(center.y+145).setVisible(false);
  this.enemy=number();this.self=number();this.receipt=number();
 }
 // Nameplates are laid out after the exchange and normally draw over it.
 reserveCaptions(bounds:LabelBounds[]){
  if(this.ring)bounds.push(this.ring);
  for(const label of [this.self,this.enemy,this.receipt])if(label.visible)bounds.push(label.getBounds());
 }
 draw(player:Point|undefined,motion:boolean,hartRest:Point,now=performance.now(),camera?:Phaser.Geom.Rectangle){
  const cast=currentCast(now),g=this.effects;
  this.enemy.setVisible(false);this.self.setVisible(false);g.clear();
  this.receipt.setVisible(false);this.ground.clear();
  this.ring=undefined;
  if(!player)return;
  const feetX=(player.x+.5)*32,feetY=(player.y+.5)*32;
  // Leave space for tall hats, the local name and a simultaneous hit on
  // the hart. Use measured widths so a short screen can still fit both.
  const place=(label:Phaser.GameObjects.Text,x:number,y:number)=>{
   if(camera){
    const edge=label.width/2+6;
    x=Math.max(camera.left+edge,Math.min(camera.right-edge,x));
    y=Math.max(camera.top+label.height/2+6,y);
   }
   label.setPosition(x,y).setVisible(true);
  };
  const personal=(label:Phaser.GameObjects.Text,rise=0)=>{
   // The western tine reaches 81 px past the hart. Keep the placement
   // steady when its damage number expires, including with motion off.
   const above=Math.min(feetY-128,hartRest.y-149);
   if(camera&&above-label.height/2<camera.top+12){
    place(label,Math.min(feetX,hartRest.x-92-label.width/2),feetY-128-rise);
   }else place(label,feetX,above-rise);
  };
  const drops=meadowLoot(now);
  if(drops){
   const {age,rare,seal}=drops;
   const x=(player.x+.5)*32,y=(player.y+.5)*32;
   const items=['Shard',...(rare?['Prism']:[]),...(seal?['Seal']:[])];
   const fly=motion?Math.max(0,Math.min(1,(age-1200)/720)):0;
   const fade=motion?1-fly:1;
   items.forEach((item,i)=>{
    const a=hartRest.x+(i-(items.length-1)/2)*31;
    const b=hartRest.y-13-(motion?Math.sin(age/210+i)*3:0);
    const px=a+(x-a)*fly,py=b+(y-28-b)*fly-42*Math.sin(Math.PI*fly);
    const color=item==='Shard'?0x65eff5:item==='Prism'?0xcf90ff:0xffc249;
    g.fillStyle(color,.24*fade).fillCircle(px,py,17);
    if(item==='Seal'){
     g.fillStyle(0x70442e,fade).fillCircle(px,py,11).fillStyle(color,fade).fillCircle(px,py,9);
     g.lineStyle(2,0x995522,fade).strokeCircle(px,py,6).lineBetween(px,py-4,px,py+4);
    }else{
     const r=item==='Prism'?11:7;
     g.fillStyle(0x233447,fade).fillTriangle(px-r-2,py,px,py-17,px+r+2,py).fillTriangle(px-r-2,py,px,py+14,px+r+2,py);
     g.fillStyle(color,fade).fillTriangle(px-r,py,px,py-14,px+r,py).fillTriangle(px-r,py,px,py+11,px+r,py);
     g.fillStyle(0xffffff,.8*fade).fillTriangle(px-r,py,px,py-14,px-1,py+2);
     g.fillStyle(0x333274,.55*fade).fillTriangle(px-1,py+2,px+r,py,px,py+11);
    }
   });
   this.receipt.setText(rare?'Rare prism saved':seal?'Watch seal saved':'Shard saved').setColor(rare?'#edd1ff':'#a6fffa');
   if(age>=900)personal(this.receipt);
  }
  const mark=counterMark(now);
  if(mark&&Math.hypot((player.x+.5)*32-center.x,(player.y+.5)*32-center.y)<=MEADOW_RADIUS*32&&(!cast||cast.age>=MARK_REVEAL_MS)){
   const x=(mark.x+.5)*32,y=(mark.y+.5)*32,r=STORM_RADIUS*32;
   this.ring={left:x-r,right:x+r,top:y-r,bottom:y+r};
   const safe=clearMark(mark,player),tone=safe?0x95ffe2:0xffcf75;
   this.ground.fillStyle(0xc84626,safe?.10:.23).fillCircle(x,y,r);
   this.ground.lineStyle(4,0x312637,.72).strokeCircle(x,y,r);
   this.ground.lineStyle(2,tone,1).strokeCircle(x,y,r);
   if(mark.x!==this.lastMark?.x||mark.y!==this.lastMark?.y){
    this.lastMark=mark;
    this.steps=dodgeSteps(mark);
   }
   // The broken white perimeter is the meadow. The solid ring is the next hit.
   for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=a+.12;
    this.ground.lineStyle(2,0xfff3cc,.72).beginPath().arc(center.x,center.y,MEADOW_RADIUS*32,a,b).strokePath();
   }
   if(!safe)for(const step of this.steps){
    const u=(step.x+.5)*32,v=(step.y+.5)*32;
    const dx=Math.sign(step.x-mark.x),dy=Math.sign(step.y-mark.y);
    for(const [width,color] of [[5,0x312637],[2,tone]]){
     this.ground.lineStyle(width,color,1)
      .lineBetween(u-6*dx-5*dy,v-6*dy+5*dx,u,v)
      .lineBetween(u,v,u-6*dx+5*dy,v-6*dy-5*dx);
    }
   }
  }
  if(!cast)return;
  const {age,change,move,dealt,won}=cast;
  const sx=(player.x+.5)*32,sy=(player.y+.5)*32-26,tx=hartRest.x+hartParts[move].x,ty=hartRest.y+hartParts[move].y;
  const phase=Math.min(1,age/420),fade=Math.max(0,1-age/850);
  const block=move==='shelter';
  // Lightning reaches the ward at 950 ms. A reflected hit lands after the
  // return flight. Still captions and the final blow keep their short timing.
  const reflect=motion&&block&&cast.surge&&dealt>0&&!won;
  const lands=reflect?1190:move==='spark'?420:300;
  if(age>=lands&&age<(reflect?1770:1260)){
   this.enemy.setText(dealt?'−'+dealt:'Miss').setColor('#fff0a8');
   place(this.enemy,tx+30,ty-45-(motion?(age-lands)/35:0));
  }
  if(!won&&age>=900){
   const text=cast.evaded?'Dodge':block?change?'Blocked +'+change:'Blocked':'−'+Math.abs(change)+' HP';
   this.self.setText(text).setColor(block||cast.evaded?'#8ff9d2':'#ff9b88');
   personal(this.self,motion?(age-900)/50:0);
  }
  if(cast.crest&&age<1150){
   const gold=0xffdf82,opacity=motion?Math.min(1,age/130,(1150-age)/240):1;
   const crestY=sy+16;
   g.lineStyle(2,gold,opacity*.8).strokeEllipse(sx,crestY,72,32);
   for(let i=0;i<6;i++){
    const angle=i*Math.PI/3+(motion?age/700:0);
    const x=sx+36*Math.cos(angle),y=crestY+16*Math.sin(angle);
    g.fillStyle(gold,opacity).fillTriangle(x,y-6,x-3,y,x+3,y).fillTriangle(x,y+6,x-3,y,x+3,y);
   }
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
  if(reflect&&age>=950&&age<1570){
   const u=Math.min(1,(age-950)/240);
   const opacity=Math.min(1,(1570-age)/320);
   // Start exactly on the eastern rim where the incoming flash stops.
   for(let j=6;j>=0;j--){
    const v=Math.max(0,u-j*.054);
    const x=sx+33+(tx-sx-33)*v;
    const y=sy-4+(ty-sy+4)*v-Math.sin(Math.PI*v)*25;
    g.fillStyle(0x46eccf,.23*opacity).fillCircle(x,y,12-j);
    g.fillStyle(j?0x99ffed:0xfffbd4,opacity*(1-j*.11)).fillCircle(x,y,5-j*.55);
   }
   if(u===1){
    for(let i=0;i<8;i++){
     const angle=i*Math.PI/4,dx=Math.cos(angle),dy=Math.sin(angle);
     const radius=6+(age-1190)*.085;
     g.lineStyle(2,i%2?0x9affed:0xffed9c,opacity)
      .lineBetween(tx+dx*radius,ty+dy*radius,tx+dx*(radius+8),ty+dy*(radius+8));
    }
   }
  }
  if(!won&&age>640&&age<1210){
   const p=Math.min(1,(age-640)/310),a=Math.min(1,(1210-age)/260);
   const missed=cast.evaded&&cast.mark;
   const ex=missed?(missed.x+.5)*32:sx+(block?33:0),ey=missed?(missed.y+.5)*32:sy-4;
   const fromX=cast.surge?ex:hartRest.x-40,fromY=cast.surge?ey-145:hartRest.y-74;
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
