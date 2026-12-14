import type Phaser from 'phaser';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';

type Phase=BriarPracticeView['field']['foe']['phase'];

// The traveling topiary folds its neck and fans its amber fronds before a sweep.
// Its feet, unlike the shell rim and crest, always straddle the ground anchor.
export function paintMossward(g:Phaser.GameObjects.Graphics,phase:Phase,stride:number,look:number,beat=0){
 const warning=phase==='warning',open=phase==='opening';
 const ink=0x233831,bark=0x634c36,moss=0x49754c,sage=0x88ae5b,lime=0xcee281;
 const amber=0xf2aa39,ivory=0xffebae;
 const oval=(c:number,x:number,y:number,w:number,h:number)=>g.fillStyle(c,1).fillEllipse(x,y,w,h);
 const path=(c:number,...p:number[])=>{
  g.fillStyle(c,1).beginPath().moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath().fillPath();
 };
 const line=(c:number,width:number,x:number,y:number,u:number,v:number)=>g.lineStyle(width,c,1).lineBetween(x,y,u,v);
 const frame=warning?beat:0;
 const tuck=[0,5,3,1,0,0,2,4][frame]??0;
 const wave=frame>=5?frame-6:0;
 const y=warning?-21+tuck:open?-12:-17+Math.abs(stride)*.5;
 const x=look*(warning?1:4);
 for(const side of [-1,1]){
  const toe=side*(warning?23:open?22:18),foot=4+side*stride;
  oval(ink,side*21,-8,14,17);oval(moss,side*21,-8,10,13);
  line(ink,10,side*17,y+7,toe,foot-3);
  line(moss,6,side*17,y+7,toe,foot-3);
  oval(ink,toe,foot-3,15,15);oval(sage,toe,foot-3,11,11);
  oval(0x51733e,toe+1,foot-1,8,6);
  oval(0xc2d673,toe-1,foot-5,6,3);
  for(const d of [-3,1])line(ivory,2,toe+d,foot,toe+d+side,foot+3);
  if(warning){
   // Hinge at the shoulder. The leading frond lifts while the trailing
   // frond drops. Both stay wider than the shell throughout the tell.
   const tip=40-tuck+side*wave*2;
   const lift=tuck-5*side*wave;
   path(ink,side*17,-17,side*(tip-3),-27+lift,side*(tip-7),-13+lift*.6,
    side*tip,-14+lift,side*(tip-7),-5+lift*.5,side*19,-3);
   path(amber,side*20,-16,side*(tip-6),-23+lift,side*(tip-10),-11+lift*.6,
    side*(tip-4),-12+lift,side*(tip-9),-7+lift*.5,side*20,-5);
   path(0xb86f2f,side*20,-9,side*(tip-4),-12+lift,side*(tip-9),-7+lift*.5,side*20,-5);
   line(ivory,2,side*24,-13,side*(tip-9),-17+lift);
   if(frame>=4){
    // Loose pollen marks the side in motion, never a second target.
    const edge=side*(tip+3);
    oval(ink,edge,-22+lift,5,5);oval(ivory,edge,-22+lift,3,3);
    oval(amber,edge+side*4,-17+lift,3,3);
   }
  }
 }
 oval(ink,0,y+4,55,37);oval(warning?amber:bark,0,y+4,51,33);
 oval(ink,0,y,52,36);oval(open?moss:0x355b40,0,y,48,32);
 oval(0x254434,2,y+4,43,22);
 oval(0x507b45,-5,y-5,35,17);
 for(const s of [-1,1]){
  path(moss,3*s,y-11,12*s,y-13,21*s,y-6,23*s,y+2,13*s,y+7,3*s,y+2);
  path(sage,10*s,y-11,17*s,y-9,20*s,y-4,14*s,y-6);
  path(s<0?0x73994c:0x345939,19*s,y-6,22*s,y+1,18*s,y+5,12*s,y+7,15*s,y+4);
  line(s<0?lime:sage,1.3,12*s,y-10,16*s,y-8);
  path(ink,13*s,y-3,20*s,y-1,15*s,y+3,6*s,y+1);
  path(warning?amber:lime,12*s,y-1,17*s,y,14*s,y+1);
 }
 path(ink,0,y-18,12,y-10,10,y,0,y+5,-10,y,-12,y-10);
 path(open?sage:moss,0,y-16,9,y-9,7,y-1,0,y+2,-7,y-1,-9,y-9);
 path(warning?amber:lime,0,y-14,6,y-9,0,y-10,-6,y-9);
 // Split the folded leaf down the central vein and nest berries
 // in the outer plates. Keep the amber rim clear during the swing.
 path(0x315939,0,y-10,8,y-8,6,y-2,0,y+1);
 line(open?lime:sage,1.4,0,y-11,0,y);
 for(const side of [-1,1]){
  const bx=side*18,by=y+6+side*stride*.42;
  oval(ink,bx,by,10,7);oval(0x5d8142,bx-1,by-1,8,5);
  oval(0xf4e59a,bx-2,by-2,4,3);
  oval(0xd47845,bx+2,by,3,3);
 }
 // Three leaves sprout from a single stalk. Drooping leaves read even when muted.
 for(const s of [-1,1]){
  const bend=warning||open?0:s*stride*.65;
  const top=y-(open?11:warning?22:17)+bend,tip=s*(open?23:warning?18-tuck+wave*s:14);
  path(ink,0,y-12,s*7,top-2,tip,top-3,tip-s*3,top+4,s*6,y-11);
  path(warning?amber:sage,s*4,y-13,s*8,top,tip-s*3,top-1,tip-s*5,top+2);
  line(warning?ivory:lime,1.2,s*5,y-13,tip-s*4,top);
 }
 const crown=y-(warning?25:open?17:23);
 path(ink,0,crown,-5,crown+5,-2,y-12,3,y-12,6,crown+5);
 path(warning?ivory:lime,0,crown+2,-3,crown+6,1,y-14,4,crown+6);
 const chin=warning?-11+tuck*.45:open?0:-6;
 oval(ink,x,chin,warning?24:29,warning?12:19);
 oval(open?0xe1c277:0xb49b55,x,chin,warning?20:25,warning?8:15);
 oval(open?0xf7dd96:0xd5b868,x-1,chin-1,warning?16:21,warning?6:11);
 for(const s of [-1,1]){
  if(open)line(ink,2,x+s*4,chin-1,x+s*9,chin);
  else{
   oval(ink,x+s*6,chin-1,6,6);
   oval(warning?amber:ivory,x+s*6,chin-2,3,3);
  }
 }
 if(!warning){
  path(bark,x-4,chin+1,x+4,chin+1,x,chin+6);
  path(ivory,x-3,chin+1,x+3,chin+1,x,chin+4);
 }else line(amber,2.5,-12,chin-5,12,chin-5);
}

// The keeper folds into a hollow stump. A last green shoot survives the bout.
export function paintFallenMossward(g:Phaser.GameObjects.Graphics){
 const oval=(color:number,x:number,y:number,w:number,h:number)=>g.fillStyle(color,1).fillEllipse(x,y,w,h);
 oval(0x243b31,0,1,54,22);
 oval(0x624333,0,0,49,18);
 for(const x of [-18,-9,1,12,20])
  g.lineStyle(2,0x362e25).lineBetween(x,-4,x-2,6-Math.abs(x)*.16);
 oval(0x273e32,0,-6,50,19);
 oval(0x87a75c,0,-7,45,15);
 oval(0xd2a96a,0,-7,36,13);
 oval(0x80543b,0,-7,28,10);
 oval(0xcc965c,0,-7,23,7);
 oval(0x3e3027,0,-7,16,5);
 for(const x of [-16,-10,10,16]){
  g.lineStyle(1.3,0xffdfa1).lineBetween(x,-5,x*.86,-3);
 }
 oval(0x562f28,2,-6,11,2);
 for(const s of [-1,1]){
  oval(0x34563d,s*20,4,16,9);
  oval(0x8eaf5e,s*22,2,11,5);
  oval(0xf4b746,s*15,6,6,4);
 }
 g.lineStyle(3,0x274834).lineBetween(-1,-7,2,-20);
 oval(0x274834,-4,-18,13,8);oval(0xa3c65f,-4,-19,10,5);
 oval(0x274834,7,-21,13,9);oval(0xd4e984,7,-22,10,6);
}
