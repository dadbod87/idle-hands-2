import type Phaser from 'phaser';

export type CollectorPose='still'|'lunge'|'pressure'|'open';

// A municipal boiler with a brass pressure dial and an improbable receipt printer.
// Keep the silhouette under the HP strip (y -94) and its feet on the server anchor.
export function paintCollector(g:Phaser.GameObjects.Graphics,pose:CollectorPose,side:number){
 const ink=0x202f2e,rim=0x59382f,brass=0xe1a459,shine=0xffda85,cream=0xffedbb;
 const iron=0x475b55,edge=0x74877a,copper=0xb8623f,shadow=0x843e33,green=0x86e2b1;
 const pressure=pose==='pressure',open=pose==='open',charge=pose==='lunge';
 const x=charge?side*8:0,y=pressure?-42:open?-30:charge?-33:-40;
 const oval=(c:number,a:number,b:number,w:number,h:number)=>g.fillStyle(c,1).fillEllipse(a,b,w,h);
 const path=(c:number,...p:number[])=>{
  g.fillStyle(c,1).beginPath().moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath().fillPath();
 };
 const line=(c:number,w:number,a:number,b:number,u:number,v:number)=>g.lineStyle(w,c,1).lineBetween(a,b,u,v);
 const plate=(c:number,a:number,b:number,w:number,h:number)=>{
  const l=a-w/2,r=a+w/2,t=b-h/2,d=b+h/2;
  path(c,l+3,t,r-3,t,r,t+3,r,d-3,r-3,d,l+3,d,l,d-3,l,t+3);
 };
 for(const s of [-1,1]){
  const leg=s*(pressure?25:18),foot=leg+(charge?s===side?10:-3:0);
  line(ink,18,leg,-23,foot,-6);line(iron,12,leg,-23,foot,-6);
  plate(ink,foot,-5,24,15);plate(iron,foot,-5,19,10);
  line(edge,2,foot-6,-7,foot+6,-7);
  for(const i of [-5,0,5])line(ink,2,foot+i,-3,foot+i,0);
  const elbow=x+s*(pressure?46:open?31:35);
  const top=pressure?-53:charge&&s===side?-31:-22;
  line(ink,16,x+s*17,y,elbow,top);line(brass,10,x+s*17,y,elbow,top);
  plate(ink,elbow,top,21,29);plate(iron,elbow,top,16,25);
  for(const dy of [-7,0,7])line(pressure?shine:edge,3,elbow-6,top+dy,elbow+6,top+dy);
  if(pressure){
   for(const dy of [-8,0,8]){
    line(ink,5,elbow+s*13,top+dy,elbow+s*21,top+dy*1.6);
    line(cream,2.5,elbow+s*13,top+dy,elbow+s*21,top+dy*1.6);
   }
  }
 }
 // The receipt curls out of the boiler with the official wax seal.
 const a=x-14,b=y-25;
 path(ink,a-8,b,a-8,b-13,a-13,b-17,a+4,b-17,a+8,b-12,a+8,b);
 path(cream,a-5,b,a-5,b-12,a-8,b-15,a+3,b-15,a+5,b-11,a+5,b);
 line(rim,1.5,a-3,b-11,a+2,b-11);
 oval(0xaf4835,a,b-7,5,5);
 plate(ink,x,y,62,58);plate(shadow,x,y,56,52);
 plate(copper,x,y-6,54,38);
 line(brass,3,x-21,y-24,x+20,y-24);
 for(const s of [-1,1]){
  line(rim,4,x+24*s,y-18,x+24*s,y+17);
  for(const dy of [-18,16])oval(shine,x+24*s,y+dy,4,4);
 }
 // The needle pegs to the right before a burst. Drooping shutters expose the core.
 const gx=x+9,gy=y-27;
 oval(ink,gx,gy,25,25);oval(brass,gx,gy,20,20);oval(cream,gx,gy,15,15);
 line(0xc14426,3,gx+3,gy-5,gx+6,gy-2);
 line(ink,2,gx,gy,gx+(pressure?5:charge?1:-5),gy-(pressure?3:charge?6:2));
 oval(ink,gx,gy,4,4);
 plate(ink,x,y-6,43,18);
 for(const s of [-1,1]){
  const eye=x+s*10+(charge?side*4:0);
  line(pressure?cream:open?green:shine,open?2:5,eye-s*5,y-5,eye+s*5,y-(open?4:charge?9:6));
 }
 if(open){
  oval(ink,x,y+13,27,27);oval(green,x,y+13,21,21);oval(iron,x,y+13,13,13);
  for(const s of [-1,1]){
   line(cream,2,x+s*3,y+13,x+s*9,y+13);line(cream,2,x,y+13+s*3,x,y+13+s*9);
   path(ink,x+s*12,y+6,x+s*28,y+1,x+s*31,y+20,x+s*15,y+25);
   path(brass,x+s*16,y+8,x+s*26,y+5,x+s*28,y+18,x+s*17,y+21);
  }
 }else{
  plate(ink,x,y+13,35,15);
  for(let i=-2;i<=2;i++)line(pressure?shine:brass,3,x+i*6,y+9,x+i*6,y+17);
 }
}
