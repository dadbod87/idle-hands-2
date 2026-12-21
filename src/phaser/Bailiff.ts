import type Phaser from 'phaser';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';

type Foe=BriarPracticeView['field']['foe'];
// Keep the paws on the simulation anchor. Only the shoulders, ruff and head
// dip into the windup. A brass town seal fastens the Bailiff's green collar.
export function paintBailiff(g:Phaser.GameObjects.Graphics,phase:Foe['phase'],stride:number,look:number,sweep=false,beat=0){
 const dark=0x352526,umber=0x593531,fur=0x995239,honey=0xd88643,cream=0xffd488;
 const seated=phase==='cleared',low=phase==='warning'&&!sweep,tired=phase==='opening';
 const load=low?[7,4,6,8,9,6,3][beat]??7:0;
 const lift=low?load:tired?(beat===2?7:5):seated?(beat===4?5:3):Math.abs(stride);
 const oval=(color:number,x:number,y:number,w:number,h:number)=>g.fillStyle(color,1).fillEllipse(x,y,w,h);
 const shape=(color:number,...pts:number[])=>{
  g.fillStyle(color,1).beginPath().moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.closePath().fillPath();
 };
 const line=(color:number,w:number,x:number,y:number,u:number,v:number)=>g.lineStyle(w,color,1).lineBetween(x,y,u,v);
 const penX=seated?([0,-5,-3,0,3][beat]??0):0;
 const penY=seated?([0,-2,0,-1,1][beat]??0):0;
 // Counter-rotate the shoulders over the planted paw during travel.
 const roll=seated||low||tired||sweep?0:stride*.48;
 const x=seated?0:look*5-roll,y=-29+lift;
 for(const s of [-1,1]){
  oval(dark,s*18,-9,19,26);oval(umber,s*18,-9,15,22);
 }
 oval(dark,0,-19+lift,52,44-lift);oval(umber,0,-19+lift,48,40-lift);
 oval(fur,0,-24+lift,45,28);
 oval(0x45282b,3,-12+lift,33,20);
 oval(0x804232,-4,-15+lift,28,19);
 // A high shoulder hump, catching the light above the ears.
 oval(dark,-look*4,-30+lift,40,30);
 oval(umber,-look*4,-29+lift,37,28);
 shape(fur,-14,-38+lift,-6,-44+lift,-6,-41+lift,2,-45+lift,1,-42+lift,11,-44+lift,16,-36+lift);
 for(const s of [-1,1]){
  oval(dark,x+s*14,y-10,15,15);oval(honey,x+s*14,y-10,11,11);oval(umber,x+s*14,y-10,7,7);
  oval(0xf2bb6c,x+s*14-2,y-13,4,2);
  if(seated){
   // Sit back on the haunches. The forepaws now hold the quill and paper.
   oval(dark,s*20,2,16,17);oval(umber,s*20,2,13,14);
   oval(0xbe7353,s*20,4,8,6);
   for(const d of [-4,0,4])oval(honey,s*20+d,-1+Math.abs(d)*.3,3,3);
   const wrist=s===1?11+penX:-15;
   line(dark,11,s*20,-11,wrist,-5);
   line(fur,7,s*20,-11,wrist,-5);
   continue;
  }
  const raised=sweep&&s===(look||1);
  // Gather weight over the rear paws, then reach past the shoulders.
  const reach=raised?[29,27,31,33,34,32,28][beat]??29:low?18+load*.45:tired?19:16;
  const px=s*reach-roll,py=raised?[-25,-22,-27,-31,-29,-20,-11][beat]??-25:4+stride*s;
  if(raised&&beat>=4){
   line(honey,1.6,px+s*6,py-14,px+s*9,py-10);
   line(cream,1.4,px+s*8,py-17,px+s*13,py-11);
  }
  line(dark,17,s*17,y+10,px,py-3);
  line(fur,12,s*17,y+10,px,py-3);
  line(0x713731,3,s*17+3,y+11,px+3,py-2);
  line(0xc37541,2,s*17-4,y+10,px-4,py-3);
  if(!raised){
   const elbow=s*(low?21:17)+roll;
   oval(fur,elbow,y+14,13,14);
   shape(0xc26b39,elbow-6,y+14,elbow-3,y+8,elbow+4,y+10,elbow-1,y+11,elbow-2,y+14);
   shape(umber,elbow-6,y+13,elbow-1,y+17,elbow+5,y+13,elbow+4,y+17,elbow-1,y+20,elbow-5,y+17);
  }
  oval(dark,px,py,17,11);oval(umber,px,py-1,13,8);
  oval(0x965537,px-2,py-2,7,3);
  if(raised){
   oval(0xd38962,px,py,8,6);
   for(const d of [-5,0,5])line(cream,2.5,px+d,py-3,px+d+2*s,py-10);
   for(const d of [0,5])line(0xffdf94,2,px+9*s,py-9+d,px+13*s,py+d);
  }else for(const d of [-4,0,4])line(cream,1.6,px+d,py+1,px+d+s,py+4);
 }
 shape(dark,-19,y+7,19,y+7,13,y+18,0,y+25,-13,y+18);
 shape(0x238078,-17,y+8,17,y+8,11,y+16,0,y+22,-11,y+16);
 shape(0x124948,1,y+9,15,y+9,11,y+16,1,y+21);
 line(0x72bc92,1.3,-13,y+13,-4,y+18);
 // The badge lags slightly as the chest rolls.
 const badge=-roll*1.8;
 oval(dark,badge,y+18,11,11);oval(0xab5629,badge,y+18,9,9);
 oval(0xffba38,badge,y+17,7,7);oval(cream,badge-1,y+16,3,3);
 oval(dark,x,y,42,31);oval(0x6e342d,x,y,38,28);
 oval(fur,x-1,y-1,35,25);
 // A broken band of sun across the brow, darker tufts under the cheeks.
 shape(0xb86434,x-16,y-6,x-10,y-11,x-2,y-13,x+7,y-12,x+12,y-8,x+6,y-9,x+7,y-7,x-3,y-10,x-8,y-7,x-9,y-9);
 line(0xe59b55,1.4,x-11,y-10,x-5,y-12);
 for(const s of [-1,1]){
  const p=(c:number,...a:number[])=>shape(c,...a.map((v,i)=>i%2?y+v:x+s*v));
  p(dark,14,-9,24,3,20,3,23,10,12,14,5,8);
  p(fur,13,-8,20,1,17,1,20,9,11,12,4,7);
  p(s<0?0xbe673b:0x703832,14,-4,19,1,15,0,18,6,11,10,7,7,11,5);
  p(umber,10,7,17,5,16,8,20,8,11,12,7,10);
  p(honey,11,-8,16,-1,12,-3,10,1,4,-3);
  p(umber,4,0,13,-2,11,4,7,5);
  if(seated){oval(dark,x+s*8,y+2,4,5);line(dark,1.6,x+s*5,y-4,x+s*11,y-2);}
  else if(tired||phase==='patrol'&&beat===1)line(dark,2,x+s*6,y+2,x+s*12,y+3);
  else{
   oval(dark,x+s*8,y+1,7,7);oval(low?0xffab28:cream,x+s*8,y+1,4,4);
   oval(dark,x+s*7,y+1,2,3);oval(0xfff1c4,x+s*8-1,y,1.6,1.6);line(dark,2.6,x+s*4,y,x+s*13,y-(low?5:3));
  }
 }
 const nose=x+(seated?0:look*3);
 oval(dark,nose,y+8,23,16);oval(0xc6884c,nose,y+8,20,13);
 oval(cream,nose-1,y+7,18,11);oval(0xffe9ac,nose-4,y+6,8,5);
 for(const s of [-1,1]){
  oval(0x8a4f32,nose+s*7,y+8,1.4,1.4);
  oval(0x8a4f32,nose+s*5,y+9,1,1);
 }
 if(low){
  oval(dark,nose,y+11,15,9);oval(0xd86c63,nose,y+13,8,3);
  for(const s of [-1,1])shape(0xfff5cd,nose+s*3,y+8,nose+s*7,y+8,nose+s*5,y+12);
 }else{
  line(umber,1.5,nose,y+7,nose,y+11);
  for(const s of [-1,1])line(umber,1.6,nose,y+11,nose+s*4,y+(seated?13:10));
 }
 oval(dark,nose,y+5,12,7);oval(0xad8780,nose-1,y+3,5,1.6);
 if(seated){
  // No health bar or warning pose. Court is adjourned for paperwork.
  shape(dark,-17,-10,10,-7,7,10,-19,7);
  shape(0xffedbc,-15,-8,8,-5,5,8,-17,5);
  for(const dy of [-4,-1,2])line(0x946045,1,-11,dy,-3,dy+1);
  oval(0x802b24,2,4,6,6);oval(0xd45636,2,3,5,4);oval(cream,1,2,2,1);
  oval(dark,-15,-3,10,9);oval(fur,-15,-3,7,6);
  // The quill, writing paw and pen tip move together across the report.
  const u=penX,v=penY;
  shape(dark,10+u,-3+v,15+u,-18+v,27+u,-26+v,25+u,-15+v,19+u,-8+v);
  shape(cream,13+u,-6+v,17+u,-17+v,25+u,-23+v,23+u,-16+v,19+u,-14+v,22+u,-14+v,18+u,-10+v);
  line(dark,1.8,3+u,v,21+u,-17+v);
  oval(dark,11+u,-5+v,11,10);oval(fur,11+u,-5+v,8,7);
 }
}
