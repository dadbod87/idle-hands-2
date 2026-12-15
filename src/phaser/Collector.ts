import type Phaser from 'phaser';

export type CollectorPose='still'|'lunge'|'pressure'|'open';

// Walk phase follows distance, so a slow server update cannot keep the feet
// marching in place. The warning dial follows the same clock as the impact.
export function boilerPose(stride:number,remaining:number,duration:number,reduced:boolean){
 const swing=reduced?0:Math.sin(stride*Math.PI*2/1.15);
 const load=reduced||duration<=0?1:Math.max(0,Math.min(1,1-remaining/duration));
 return {swing,load};
}

// A municipal boiler with a brass pressure dial and an improbable receipt printer.
// Keep the silhouette under the HP strip (y -94) and its feet on the server anchor.
export function paintCollector(g:Phaser.GameObjects.Graphics,pose:CollectorPose,side:number,swing=0,load=1){
 const ink=0x202f2e,rim=0x59382f,brass=0xe1a459,shine=0xffda85,cream=0xffedbb;
 const iron=0x475b55,edge=0x74877a,copper=0xb8623f,shadow=0x843e33,green=0x86e2b1;
 const pressure=pose==='pressure',open=pose==='open',charge=pose==='lunge';
 const x=charge?side*(3+5*load):-swing*2.4;
 const y=pressure?-39-3*load:open?-30:charge?-37+4*load:-40+2*Math.abs(swing);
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
  const leg=s*(pressure?25:18),foot=leg+(charge?side*(s===side?10:-3):0);
  const rise=Math.max(0,s*swing)*7;
  line(ink,18,leg+x,-23,foot,-6-rise);line(iron,12,leg+x,-23,foot,-6-rise);
  if(rise>0)g.fillStyle(ink,.28).fillEllipse(foot,0,21,6);
  const heel=foot+rise*.32*s;
  plate(ink,heel,-5-rise,24,15);plate(iron,heel,-5-rise,19,10);
  path(edge,heel-9,-6-rise,heel-6,-10-rise,heel+6,-10-rise,heel+8,-7-rise,heel-5,-7-rise,heel-9,-4-rise);
  line(0xb8c6aa,1.5,heel-6,-9-rise,heel+1,-9-rise);
  for(const i of [-5,0,5])line(ink,2,heel+i,-3-rise,heel+i,-rise);
  const elbow=x+s*(pressure?40+6*load:open?31:35)-swing*2;
  const top=pressure?-38-15*load:charge&&s===side?-31:-22+s*swing*5;
  line(ink,16,x+s*17,y,elbow,top);line(brass,10,x+s*17,y,elbow,top);
  plate(ink,elbow,top,21,29);plate(iron,elbow,top,16,25);
  line(edge,2,elbow-6,top-9,elbow-6,top+8);
  line(0xb8c6aa,2,elbow-5,top-11,elbow+3,top-11);
  for(const dy of [-7,0,7]){
   line(ink,4,elbow-5,top+dy+1,elbow+6,top+dy+1);
   line(pressure?shine:edge,3,elbow-5,top+dy,elbow+5,top+dy);
   line(pressure?cream:0xb8c6aa,1,elbow-5,top+dy-1,elbow,top+dy-1);
  }
  if(pressure&&load>.45){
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
 path(0xe0b379,a-8,b-15,a+3,b-15,a+5,b-12,a-5,b-12);
 oval(0xaf4835,a,b-7,5,5);oval(0xff9476,a-1,b-8,2,2);
 plate(ink,x,y,62,58);plate(shadow,x,y,56,52);
 plate(copper,x,y-6,54,38);
 // Rolled copper casing, with the light catching its upper left shoulder.
 path(rim,x+18,y-25,x+27,y-21,x+27,y+21,x+19,y+25,x+15,y+14);
 path(0xdd8451,x-27,y-20,x-21,y-25,x-12,y-25,x-20,y+17,x-27,y+13);
 path(0x623633,x-27,y+18,x-18,y+21,x+18,y+21,x+27,y+17,x+23,y+25,x-23,y+25);
 line(brass,3,x-21,y-24,x+20,y-24);
 line(cream,1.5,x-19,y-25,x-9,y-25);
 line(shine,1.5,x-27,y-17,x-27,y-2);
 for(const s of [-1,1]){
  line(rim,4,x+24*s,y-18,x+24*s,y+17);
  for(const dy of [-18,16]){
   oval(rim,x+24*s,y+dy+1,6,6);
   oval(brass,x+24*s,y+dy,5,5);
   oval(cream,x+24*s-1,y+dy-1,2.5,2.5);
  }
 }
 // The needle pegs to the right before a burst. Drooping shutters expose the core.
 const gx=x+9,gy=y-27;
 oval(rim,gx+1,gy+3,26,26);
 oval(ink,gx,gy,25,25);oval(brass,gx,gy,20,20);oval(cream,gx,gy,15,15);
 oval(0xffffff,gx-4,gy-5,4,3);
 line(rim,1.5,gx,gy-7,gx,gy-5);
 line(0xc14426,3,gx+3,gy-5,gx+6,gy-2);
 const dial=-2.8+(pressure?2.35:charge?1.5:0)*load;
 line(ink,2,gx,gy,gx+6*Math.cos(dial),gy+6*Math.sin(dial));
 oval(ink,gx,gy,4,4);
 plate(brass,x,y-5,44,19);
 plate(ink,x,y-6,43,18);
 path(0x121e23,x-20,y-10,x-17,y-14,x+17,y-14,x+20,y-10);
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
   line(cream,1.5,x+s*17,y+9,x+s*25,y+6);
   line(copper,2,x+s*20,y+12,x+s*21,y+18);
  }
 }else{
  plate(ink,x,y+13,35,15);
  for(let i=-2;i<=2;i++){
   const bar=x+i*6;
   line(pressure?shine:brass,3,bar,y+9,bar,y+17);
   line(pressure?cream:shine,2,bar,y+9,bar,y+12);
  }
 }
}
