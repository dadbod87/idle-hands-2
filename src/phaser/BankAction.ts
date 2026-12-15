import {drawClerk,drawPincer} from '../art/counterclerk.ts';
import type Phaser from 'phaser';
import {closeShave,closeShaveMs,duration,radius,stampFlightMs,type BankRun} from '../game/bank-run.ts';
import {TILE,type Point} from '../game/world.ts';

const ink=0x152137,white=0xfff5c5,red=0xff664f,gold=0xffc44d,foam=0x9cfff8;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export class BankAction{
 private ground:Phaser.GameObjects.Graphics;
 private front:Phaser.GameObjects.Graphics;
 private crab:Phaser.GameObjects.Image;
 private pincer:Phaser.GameObjects.Image;
 private lastX=0;
 constructor(scene:Phaser.Scene){
  for(const side of [-1,1]){
   const key='clerk-lift-'+side;
   if(scene.textures.exists(key))continue;
   const tex=scene.textures.createCanvas(key,360,184);
   if(!tex)continue;
   const c=tex.context;c.lineJoin='round';c.lineCap='round';
   drawClerk(c,180,100,0,1,4,[],side);tex.refresh();
  }
  if(!scene.textures.exists('clerk-pincer')){
   const tex=scene.textures.createCanvas('clerk-pincer',112,112);
   if(tex){
    const c=tex.context;c.translate(56,56);c.lineJoin='round';c.lineCap='round';
    drawPincer(c);tex.refresh();
   }
  }
  this.pincer=scene.add.image(0,0,'clerk-pincer').setDepth(221).setVisible(false);
  this.ground=scene.add.graphics().setDepth(1);
  this.front=scene.add.graphics().setDepth(220);
  this.crab=scene.add.image(0,0,'clerk-waiting').setScale(.41).setDepth(2).setVisible(false);
 }
 paint(r:BankRun|undefined,p:Point,reduced:boolean,delta:number){
  if(!r){
   if(this.crab.visible){this.pincer.setVisible(false);this.crab.setVisible(false);this.front.clear();this.ground.clear();}
   return;
  }
  const g=this.ground.clear(),f=this.front.clear();
  const t=clamp(r.age/(duration(r)||1));
  const aim=r.phase==='aim',tell=r.phase==='tell',impact=r.phase==='impact',open=r.phase==='return',counter=r.phase==='counter';
  const pt=aim?p:r.target;
  const x=(pt.x+.5)*TILE,y=(pt.y+.5)*TILE,reach=radius(r)*TILE;
  if(!this.crab.visible||reduced)this.lastX=x;
  this.lastX+=(x-this.lastX)*clamp(delta/115);
  const side=r.strikes%2===Number(impact)?1:-1;
  const wind=tell?clamp(t/.8):0;
  const thrust=reduced?Number(impact):impact?1-clamp((t-.2)/.8)**2:clamp((t-.81)/.19)**3;
  const hit=counter?clamp((r.age-stampFlightMs)/(duration(r)-stampFlightMs)):0;
  const recoil=reduced?0:Math.sin(Math.PI*hit)*(1-hit*.5);
  const cx=this.lastX+side*recoil*10,cy=205+(reduced?0:recoil*32+wind*11*(1-thrust)-thrust*17);
  this.crab.setPosition(cx,cy).setVisible(true)
   .setRotation(reduced?0:side*(wind*.09*(1-thrust)-recoil*.28))
   .setScale(.41+recoil*.032,.41-recoil*.05);
  g.fillStyle(ink,.55).fillEllipse(cx+3,cy+23,118,23);
  const wake=thrust+recoil;
  for(let i=0;i<2;i++)g.lineStyle(2,foam,.54-i*.2).strokeEllipse(cx,cy+24,120+16*i+wake*40,17+10*i+wake*14);
  // A groove follows the actual reach. Jagged rock and droplets stay on
  // the bank after the arm withdraws and fade as the opening closes.
  if(impact||open||counter){
   const fade=impact?1:open?1-t*.65:1-t;
   for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9;
    const u=Math.cos(a),v=Math.sin(a),len=reach*(.76+.13*(i%3));
    const mx=x+u*19-v*4,my=y+v*19+u*4;
    g.lineStyle(3,ink,.8*fade).lineBetween(x,y,mx,my).lineBetween(mx,my,x+u*len,y+v*len);
    g.lineStyle(1,white,.58*fade).lineBetween(mx,my-2,x+u*len,y+v*len-2);
   }
  }
  if(tell||impact||aim){
   const color=aim?white:red;
   g.fillStyle(color,aim?.09:.28).fillCircle(x,y,reach);
   g.lineStyle(5,ink).strokeCircle(x,y,reach).lineStyle(2.5,color).strokeCircle(x,y,reach);
   if(tell){
    // Closing arcs provide the countdown even with all extra motion disabled.
    g.lineStyle(5,white).beginPath().arc(x,y,reach+4,-Math.PI/2,2*Math.PI*t-Math.PI/2,false).strokePath();
    // The last part of the rim marks the optional close-shave interval.
    const windowAngle=Math.PI*2*closeShaveMs/duration(r);
    g.lineStyle(3,foam).beginPath().arc(x,y,reach+9,-Math.PI/2-windowAngle,-Math.PI/2,false).strokePath();
    for(const dir of [-1,1]){
     const edge=x+dir*(reach+12);
     g.fillStyle(white).fillTriangle(edge+dir*9,y,edge-dir*4,y-8,edge-dir*4,y+8);
    }
   }
  }
  const texture=tell||impact?'clerk-lift-'+side:'clerk-waiting';
  if(this.crab.texture.key!==texture)this.crab.setTexture(texture);
  this.pincer.setVisible(tell||impact);
  if(tell||impact){
   const lifted=reduced?1:wind;
   const tx=cx+side*(54+lifted*16)*(1-thrust)+(x-cx)*thrust;
   const ty=cy-(5+lifted*34)*(1-thrust)+(y-cy)*thrust;
   // Two linked shells bend outward during the wind-up, then straighten.
   const sx=cx+side*29,sy=cy;
   const ex=(sx+tx)*.5+side*(22-13*thrust),ey=(sy+ty)*.5+10*(1-thrust);
   for(const [width,color] of [[18,ink],[13,0xa9393e],[8,0xe46038]]){
    f.lineStyle(width,color).lineBetween(sx,sy,ex,ey).lineBetween(ex,ey,tx,ty);
    f.fillStyle(color).fillCircle(ex,ey,width*.61);
   }
   f.lineStyle(2,0xffbd64).lineBetween(sx,sy-4,ex,ey-4).lineBetween(ex-3,ey,tx-3,ty);
   f.fillStyle(ink).fillCircle(ex,ey,6).fillStyle(gold).fillCircle(ex,ey,3);
   const size=.44+.12*thrust;
   this.pincer.setScale(side*size,size).setPosition(tx,ty).setRotation(side*(.32-.32*thrust));
  }
  if(impact&&!reduced){
   f.lineStyle(4,foam,1-t).strokeCircle(x,y,9+t*reach);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,d=12+t*(reach+i%3*8);
    f.fillStyle(i%2?white:foam,1-t).fillCircle(x+Math.cos(a)*d,y+Math.sin(a)*d-13*Math.sin(Math.PI*t),3);
   }
  }
  if(open||counter){
   const size=.78*TILE;
   g.fillStyle(0xe89c22,.7).fillCircle(x,y,size);
   g.lineStyle(3,white).strokeCircle(x,y,size);
   g.fillStyle(white).fillTriangle(x,y-14,x+10,y,x,y+14).fillTriangle(x,y-14,x-10,y,x,y+14);
   if(open){
    const extra=closeShave(r);
    g.lineStyle(4,extra?foam:gold).beginPath().arc(x,y,size+5,-Math.PI/2,Math.PI*(1.5-2*t),false).strokePath();
    if(extra)for(const d of [-1,1]){
     const star=x+d*(size+10);
     g.fillStyle(foam).fillRect(star-1,y-7,3,14).fillRect(star-6,y-1,13,3);
    }
   }
   if(counter){
    const a=clamp(r.age/stampFlightMs);
    if(!reduced&&a<1){
     const arc=(u:number)=>({x:x+(cx-x)*u+side*29*Math.sin(Math.PI*u),y:y+(cy-y)*u-16*Math.sin(Math.PI*u)});
     for(let i=5;i>0;i--){
      const b=arc(clamp(a-i*.044)),c=arc(clamp(a-(i-1)*.044));
      f.lineStyle(9-i,gold,1-i*.14).lineBetween(b.x,b.y,c.x,c.y);
     }
     const q=arc(a);
     f.fillStyle(ink).fillCircle(q.x,q.y,11).fillStyle(0xdc5a37).fillCircle(q.x,q.y,9);
     f.lineStyle(2,gold).strokeCircle(q.x,q.y,7);
     f.fillStyle(white).fillTriangle(q.x,q.y-5,q.x-4,q.y+3,q.x+4,q.y+3);
    }
    if(reduced)f.lineStyle(3,gold).strokeEllipse(cx,cy,115,65);
    else if(hit>0){
     f.lineStyle(4,white,1-hit).strokeEllipse(cx,cy+18,42+145*hit,12+50*hit);
     for(let i=0;i<16;i++){
      const angle=Math.PI*i/8,dist=24+(i%3+2)*hit*17;
      const u=cx+Math.cos(angle)*dist,v=cy+Math.sin(angle)*dist*.65-14*recoil;
      f.lineStyle(3,i%2?gold:foam,1-hit).lineBetween(u,v,u+Math.cos(angle)*8,v+Math.sin(angle)*8);
     }
    }
   }
  }
  for(let i=0;i<3;i++){
   const sx=cx+(i-1)*17;
   f.fillStyle(ink).fillCircle(sx,cy+25,7).fillStyle(i<r.counters?gold:0x646e85).fillCircle(sx,cy+25,4.5);
  }
 }
}
