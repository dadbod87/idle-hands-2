import type Phaser from 'phaser';
import type {OrchardPantry} from '../game/orchard.ts';
import {APPLE_CAP,APPLES_PER_SNACK,SNACK_CAP} from '../game/orchard.ts';

type PackingState=Pick<OrchardPantry,'apples'|'snacks'|'parcel'>;
export function cartDisplay(pantry:PackingState|null,now:number){
 const apples=pantry?Math.min(APPLE_CAP,pantry.apples):0;
 const step=!pantry?.parcel?'idle':pantry.parcel.readyAt<=now?'ready':'packing';
 const full=!!pantry&&pantry.snacks>=SNACK_CAP;
 const text=step==='ready'?(full?'Pouch full':'Parcel ready'):step==='packing'?'Wrapping…':
  apples>=APPLES_PER_SNACK&&!full?'Pack snack':'Packing table';
 return {apples,step,text};
}
type Ink=Phaser.GameObjects.Graphics;
const outline=0x453832,trim=0xffd783;
function timber(g:Ink,x:number,y:number,w:number,h:number,fill:number){
 g.fillStyle(outline).fillRoundedRect(x-1,y-1,w+2,h+2,2);
 g.fillStyle(fill).fillRoundedRect(x,y,w,h,1);
 g.lineStyle(1,0xffd891,.68).lineBetween(x+1,y+1,x+w-1,y+1);
}
function apple(g:Ink,x:number,y:number){
 g.fillStyle(0x67322c).fillCircle(x,y,4.7);
 g.fillStyle(0xda5540).fillCircle(x-1.5,y-1,3).fillCircle(x+1.5,y-1,3);
 g.fillStyle(0xffd47a).fillCircle(x-2,y-2,1.2);
 g.fillStyle(0x88ab64).fillTriangle(x,y-3,x+2,y-7,x+5,y-6);
}
function wheel(g:Ink,x:number){
 g.fillStyle(0x493936).fillCircle(x,-9,13).fillStyle(0xb07b4e).fillCircle(x,-9,11)
  .fillStyle(0x634432).fillCircle(x,-9,9);
 for(let i=0;i<4;i++){
  const dx=10*Math.cos(i*Math.PI/4),dy=10*Math.sin(i*Math.PI/4);
  g.lineStyle(2,0xd7a661).lineBetween(x-dx,-9-dy,x+dx,-9+dy);
 }
 g.fillStyle(outline).fillCircle(x,-9,4).fillStyle(trim).fillCircle(x,-10,2.5);
}

/** A roadside stall on the packing table's existing approach. Props share one
 * depth and yield to walkers. There is no new collision or collection path. */
export class OrchardCart{
 private base:Ink;
 private goods:Ink;
 private pennant:Ink;
 private x:number;
 private y:number;
 stage?:ReturnType<typeof cartDisplay>;
 private ready=false;
 constructor(scene:Phaser.Scene,x:number,y:number){
  this.x=x;this.y=y;
  const layer=(z:number)=>{
   const ink=scene.add.graphics({x,y}).setDepth(y+z);
   const visible=ink.willRender;
   ink.willRender=function(camera){
    const view=camera.worldView;
    return view.right>x-64&&view.left<x+64&&view.top<y+15&&view.bottom>y-112&&visible.call(this,camera);
   };
   return ink;
  };
  const g=this.base=layer(0);
  this.goods=layer(.01);
  const flag=this.pennant=layer(.02);
  // A low, wheeled apple press. Glazed tile red follows the market roofs.
  g.fillStyle(0x40402e,.2).fillEllipse(5,1,119,23).fillStyle(0x343529,.22).fillEllipse(0,0,88,13);
  for(const side of [-1,1])timber(g,side*37-2,-72,5,59,0x88563c);
  timber(g,-40,-34,80,22,0x91583b);
  for(const x of [-36,-22,-8,6,20])timber(g,x,-31,13,16,0xb47743);
  timber(g,-44,-39,88,6,0x945638);
  timber(g,-43,-15,86,4,0x765038);
  for(const x of [-31,31])wheel(g,x);
  g.fillStyle(0x25534a).fillRoundedRect(-17,-36,34,24,2);
  g.lineStyle(1,trim).strokeRoundedRect(-15,-34,30,20,2);
  apple(g,0,-22);
  for(const x of [-12,12])g.fillStyle(trim).fillCircle(x,-24,1.3);
  // Fruit crate, parcel shelf and upright roll of twine.
  timber(g,-34,-44,31,7,0xb2794c);
  timber(g,4,-42,29,4,0xd49d58);
  g.fillStyle(0x6f432e).fillEllipse(34,-42,8,5).fillStyle(0xf5c777).fillRect(31,-51,6,8);
  g.fillStyle(0x804e33).fillEllipse(34,-51,9,4);
  // Alternating linen stripes hang down over a darker scalloped hem.
  timber(g,-40,-88,80,6,0x996144);
  for(let i=0;i<7;i++){
   const l=-42+12*i,r=l+12,a=-35+10*i,b=a+10;
   g.beginPath().moveTo(l,-64).lineTo(a,-84).lineTo(b,-84).lineTo(r,-64).closePath();
   g.fillStyle(i%2?0xffe6a9:0xb8513c).fillPath().lineStyle(1,outline,.55).strokePath();
   g.fillStyle(outline).fillRoundedRect(l-1,-65,14,10,5);
   g.fillStyle(i%2?0xeac88f:0x993931).fillRoundedRect(l,-65,12,8,4);
   g.lineStyle(1,0xffe6aa,.6).lineBetween(l,-64,r,-64);
  }
  for(const x of [-38,38]){
   g.fillStyle(outline).fillCircle(x,-90,4).fillStyle(trim).fillCircle(x,-91,2.5);
  }
  g.fillStyle(outline).fillCircle(0,-83,13).fillStyle(0x234b40).fillCircle(0,-83,11);
  g.lineStyle(1,trim).strokeCircle(0,-83,10);
  apple(g,0,-81);
  flag.fillStyle(0x4e3830).fillCircle(0,0,10).fillStyle(trim).fillCircle(0,0,8.5);
  flag.lineStyle(2.5,0x235447).beginPath().moveTo(-4,-1).lineTo(-1,3).lineTo(5,-4).strokePath();
  flag.setVisible(false);
 }
 show(state:ReturnType<typeof cartDisplay>){
  const last=this.stage;
  this.stage=state;
  if(last?.apples===state.apples&&last.step===state.step)return;
  const g=this.goods.clear();
  for(let i=0;i<state.apples;i++)apple(g,-28+(i%3)*9,-47-Math.floor(i/3)*7);
  if(state.step==='packing'){
   g.fillStyle(0xf1d69e).fillTriangle(3,-42,4,-53,22,-43).fillTriangle(13,-43,29,-55,31,-42);
   apple(g,15,-47);
  }else if(state.step==='ready'){
   timber(g,7,-56,22,13,0xf5d699);
   g.fillStyle(0x9e4435).fillRect(16,-56,4,13).fillRect(7,-52,22,3);
   g.lineStyle(2,0xd16349).strokeEllipse(14,-58,8,4).strokeEllipse(22,-58,8,4);
  }
  this.ready=state.step==='ready';
  this.pennant.setVisible(this.ready);
 }
 pose(px:number,py:number,ms:number,motion:boolean){
  const dx=Math.abs(px-this.x),dy=py-this.y;
  const alpha=dy<=0 ? .22+.78*Math.min(1,Math.max(0,Math.max(dx-59,-dy-98)/15)) : 1;
  if(this.base.alpha!==alpha){
   this.base.setAlpha(alpha);this.goods.setAlpha(alpha);this.pennant.setAlpha(alpha);
  }
  if(this.ready)this.pennant.setPosition(this.x+31,this.y-96+(motion?2*Math.sin(ms/340):0));
 }
 contains(x:number,y:number){
  return Math.abs(x-this.x)<=44&&y>this.y-92&&y<=this.y+5;
 }
 destroy(){this.base.destroy();this.goods.destroy();this.pennant.destroy();}
}
