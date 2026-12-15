import {drawClerk,drawPincer} from '../art/counterclerk.ts';
import type Phaser from 'phaser';
import {duration,radius,type BankRun} from '../game/bank-run.ts';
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
  const cx=this.lastX,cy=205+(reduced?0:counter?22*Math.sin(Math.PI*t):tell?-12*t:0);
  this.crab.setPosition(cx,cy).setVisible(true);
  g.fillStyle(ink,.55).fillEllipse(cx+3,cy+23,118,23);
  for(let i=0;i<2;i++)g.lineStyle(2,foam,.54-i*.2).strokeEllipse(cx,cy+24,120+16*i,17+10*i);
  if(tell||impact||aim){
   const color=aim?white:red;
   g.fillStyle(color,aim?.09:.28).fillCircle(x,y,reach);
   g.lineStyle(5,ink).strokeCircle(x,y,reach).lineStyle(2.5,color).strokeCircle(x,y,reach);
   if(tell){
    // Closing arcs provide the countdown even with all extra motion disabled.
    g.lineStyle(5,white).beginPath().arc(x,y,reach+4,-Math.PI/2,2*Math.PI*t-Math.PI/2,false).strokePath();
    for(const dir of [-1,1]){
     const edge=x+dir*(reach+12);
     g.fillStyle(white).fillTriangle(edge+dir*9,y,edge-dir*4,y-8,edge-dir*4,y+8);
    }
   }
  }
  const side=r.strikes%2===Number(impact)?1:-1;
  const texture=tell||impact?'clerk-lift-'+side:'clerk-waiting';
  if(this.crab.texture.key!==texture)this.crab.setTexture(texture);
  this.pincer.setVisible(tell||impact);
  if(tell||impact){
   const thrust=reduced?Number(impact):impact?1-clamp((t-.2)/.8)**2:clamp((t-.81)/.19)**3;
   const tx=cx+side*52+(x-cx-side*52)*thrust;
   const ty=cy-34+(y-cy+34)*thrust;
   f.lineStyle(20,ink).lineBetween(cx+side*28,cy,tx,ty);
   f.lineStyle(14,0xce4f36).lineBetween(cx+side*28,cy,tx,ty);
   f.lineStyle(3,0xffb55a).lineBetween(cx+side*28-2,cy-4,tx-2,ty-2);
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
   if(open)g.lineStyle(4,gold).beginPath().arc(x,y,size+5,-Math.PI/2,Math.PI*(1.5-2*t),false).strokePath();
   if(counter){
    const a=reduced?1:clamp(t*2.4);
    f.lineStyle(8,gold,.7).lineBetween(x,y,cx,cy);
    f.lineStyle(3,white).lineBetween(x,y,cx,cy);
    f.fillStyle(white).fillCircle(x+(cx-x)*a,y+(cy-y)*a,9);
   }
  }
  for(let i=0;i<3;i++){
   const sx=cx+(i-1)*17;
   f.fillStyle(ink).fillCircle(sx,cy+25,7).fillStyle(i<r.counters?gold:0x646e85).fillCircle(sx,cy+25,4.5);
  }
 }
}
