import type Phaser from 'phaser';
import {hiveLookout,scoutFlower,scoutPath} from '../game/hollow-verge.ts';
import type {SoloHollow} from '../game/solo-hollow.ts';
import {TILE,type Point} from '../game/world.ts';

const px=(n:number)=>(n+.5)*TILE;
const ink=0x392837;

// The flower stays put as the scout leads the walk. The airborne sprite
// has no hit area of its own while moving: taps can always steer away.
export class HollowScout{
 private flower;
 private bee;
 private wings;
 private following=false;
 private launchAt=-1;
 private tick=-1;
 constructor(scene:Phaser.Scene){
  const x=px(scoutFlower.x),y=px(scoutFlower.y);
  const g=this.flower=scene.add.graphics().setPosition(x,y).setDepth(y-1).setVisible(false);
  g.fillStyle(0x473828,.28).fillEllipse(0,5,43,11);
  for(const i of [-1,1]){
   g.fillStyle(0x284533).fillTriangle(0,6,i*21,-6,i*16,5);
   g.fillStyle(0x85ab53).fillTriangle(0,5,i*17,-3,i*14,3);
  }
  for(const [u,v,r] of [[-12,0,3],[12,1,3],[0,-2,5]]){
   for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5;
    const dx=u+Math.sin(a)*r,dy=v-Math.cos(a)*r*.84;
    g.fillStyle(0x7b542f).fillCircle(dx,dy,r);
    g.fillStyle(0xffe29e).fillCircle(dx,dy-1,r-.7);
   }
   g.fillStyle(0xbd692c).fillCircle(u,v,r*.86).fillStyle(0xffbf32).fillCircle(u,v-1,r*.57);
  }
  const b=this.bee=scene.add.graphics().setVisible(false);
  b.fillStyle(0xfec455,.13).fillCircle(0,-1,22).fillStyle(0xffda50,.19).fillCircle(0,0,15);
  b.fillStyle(ink).fillTriangle(-15,1,-7,-4,-7,4).fillEllipse(-2,0,21,15);
  b.fillStyle(0xe58b18).fillEllipse(-2,0,17,11).fillStyle(0xffde46).fillEllipse(-2,-1,17,8);
  b.fillStyle(ink).fillRect(-6,-5,3,11).fillRect(0,-5,3,11).fillCircle(7,-1,6);
  b.fillStyle(0xfff4ba).fillCircle(9,-3,1.7).fillEllipse(-8,-3,3,2);
  const wings=this.wings=scene.add.graphics().setVisible(false);
  for(const d of [-1,1]){
   wings.fillStyle(ink,.85).fillEllipse(d*4,-5,10,14);
   wings.fillStyle(0xe3fff6).fillEllipse(d*4,-5,7,11);
   wings.fillStyle(0x92ceca).fillEllipse(d*4,-3,4,6);
  }
 }
 path(point:Point,feet:Point){
  const f=this.flower;
  if(!f.visible||Math.hypot(point.x-f.x,point.y-f.y+11)>24)return;
  if(this.following)return [];
  this.launchAt=-1;
  const path=scoutPath(feet);
  if(!path.length)return;
  this.following=true;
  this.tick=-1;
  return path;
 }
 paint(round:SoloHollow,reduced:boolean,walking:boolean){
  const v=round.view,f=v?.field,hero=f?.player;
  const live=!!hero&&!!f.health&&!f.foe.variant&&!f.rematch&&f.foe.phase==='patrol'&&!round.picnic&&!Number.isFinite(round.crashAt);
  if(!live||!walking){
   this.following=false;
   this.launchAt=-1;
  }
  const near=live&&hero.x<9.5&&hero.y<13.4&&hero.y>8;
  const traveling=live&&this.following&&!reduced;
  const show=live&&(!near||traveling);
  if(this.flower.visible!==live)this.flower.setVisible(live);
  if(this.bee.visible!==show){this.bee.setVisible(show);this.wings.setVisible(show);this.tick=-1;}
  if(!show||!v)return;
  const tick=reduced?0:Math.floor(v.serverAt/42);
  if(this.tick===tick)return;
  this.tick=tick;
  const t=tick*.105;
  let x=this.flower.x+Math.sin(t)*6,y=this.flower.y-19+Math.sin(t*1.7)*3;
  if(traveling){
   if(this.launchAt<0)this.launchAt=v.serverAt;
   const lift=Math.min(1,(v.serverAt-this.launchAt)/310);
   const u=Math.min(1,Math.max(0,(scoutFlower.y-hero.y)/3.5));
   x+=TILE*(hiveLookout.x-scoutFlower.x)*u*lift;
   y+=TILE*(Math.max(8.4,hero.y-1.55)-scoutFlower.y)*lift;
  }
  const depth=this.flower.y+12;
  this.bee.setPosition(x,y).setDepth(depth).setScale(-1,1);
  this.wings.setPosition(x-1,y-5).setDepth(depth+1).setScale(1,reduced?1:.8+.28*Math.cos(t*10));
 }
}
