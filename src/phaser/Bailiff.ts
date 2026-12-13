import type Phaser from 'phaser';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';

type Foe=BriarPracticeView['field']['foe'];
// Keep the paws on the simulation anchor. Only the shoulders, ruff and head
// dip into the windup. A brass town seal fastens the Bailiff's green collar.
export function paintBailiff(g:Phaser.GameObjects.Graphics,phase:Foe['phase'],stride:number,look:number,sweep=false){
 const dark=0x352526,umber=0x593531,fur=0x995239,honey=0xd88643,cream=0xffd488;
 const low=phase==='warning'&&!sweep,tired=phase==='opening',lift=low?7:tired?5:Math.abs(stride);
 const oval=(color:number,x:number,y:number,w:number,h:number)=>g.fillStyle(color,1).fillEllipse(x,y,w,h);
 const shape=(color:number,...pts:number[])=>{
  g.fillStyle(color,1).beginPath().moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.closePath().fillPath();
 };
 const line=(color:number,w:number,x:number,y:number,u:number,v:number)=>g.lineStyle(w,color,1).lineBetween(x,y,u,v);
 const x=look*4,y=-29+lift;
 for(const s of [-1,1]){
  oval(dark,s*18,-9,19,26);oval(umber,s*18,-9,15,22);
 }
 oval(dark,0,-19+lift,52,44-lift);oval(umber,0,-19+lift,48,40-lift);
 oval(fur,0,-24+lift,45,28);
 for(const s of [-1,1]){
  const raised=sweep&&s===(look||1);
  const px=s*(raised?29:low?21:tired?19:16),py=raised?-25:4+stride*s;
  line(dark,17,s*17,y+10,px,py-3);
  line(fur,12,s*17,y+10,px,py-3);
  oval(dark,px,py,17,11);oval(umber,px,py-1,13,8);
  if(raised){
   oval(0xd38962,px,py,8,6);
   for(const d of [-5,0,5])line(cream,2.5,px+d,py-3,px+d+2*s,py-10);
   for(const d of [0,5])line(0xffdf94,2,px+9*s,py-9+d,px+13*s,py+d);
  }else for(const d of [-4,0,4])line(cream,1.6,px+d,py+1,px+d+s,py+4);
  oval(dark,x+s*14,y-10,15,15);oval(honey,x+s*14,y-10,11,11);oval(umber,x+s*14,y-10,7,7);
 }
 shape(dark,-19,y+7,19,y+7,13,y+18,0,y+25,-13,y+18);
 shape(0x238078,-17,y+8,17,y+8,11,y+16,0,y+22,-11,y+16);
 oval(dark,0,y+18,10,10);oval(0xffba38,0,y+18,7,7);oval(cream,-1,y+17,3,3);
 oval(dark,x,y,42,31);oval(fur,x,y,38,28);
 for(const s of [-1,1]){
  const p=(c:number,...a:number[])=>shape(c,...a.map((v,i)=>i%2?y+v:x+s*v));
  p(dark,14,-9,24,3,20,3,23,10,12,14,5,8);
  p(fur,13,-8,20,1,17,1,20,9,11,12,4,7);
  p(honey,11,-8,16,-1,12,-3,10,1,4,-3);
  p(umber,3,0,15,-4,13,5,7,7);
  if(tired)line(dark,2,x+s*6,y+2,x+s*12,y+3);
  else{
   oval(dark,x+s*8,y+1,7,7);oval(low?0xffab28:cream,x+s*8,y+1,4,4);
   oval(dark,x+s*7,y+1,2,3);line(dark,2.6,x+s*4,y,x+s*13,y-(low?5:3));
  }
 }
 oval(dark,x,y+8,22,15);oval(cream,x,y+7,19,12);
 if(low){
  oval(dark,x,y+11,15,9);oval(0xd86c63,x,y+13,8,3);
  for(const s of [-1,1])shape(0xfff5cd,x+s*3,y+8,x+s*7,y+8,x+s*5,y+12);
 }else line(umber,1.7,x-3,y+11,x+3,y+11);
 oval(dark,x,y+5,11,7);oval(0xad8780,x-1,y+3,5,1.6);
}
