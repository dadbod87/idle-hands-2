// Original Idle Hands 2 procedural brasswork. Draw the same badge at journal
// and wall resolution without fetching a texture or embedding a third-party font.
export type ShiftBell='bell'|'silent';
export function paintShiftBell(c:CanvasRenderingContext2D,award:ShiftBell){
 const perfect=award==='silent';
 c.save();
 c.scale(c.canvas.width/96,c.canvas.height/112);
 const path=(d:string,fill:string|CanvasGradient,stroke='#251e28',width=2)=>{
  const p=new Path2D(d);
  c.fillStyle=fill;c.fill(p);
  if(width){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
 };
 c.lineJoin='round';
 c.lineCap='round';
 const ribbon=perfect?'#26766e':'#974133';
 for(const mirror of [false,true]){
  c.save();
  if(mirror){c.translate(96,0);c.scale(-1,1);}
  path('M27 62L47 71 37 107 27 95 13 100Z',ribbon);
  path('M29 70L23 90 27 87 32 70Z','#f2c176','',0);
  c.restore();
 }
 const metal=c.createLinearGradient(20,0,76,0);
 for(const [i,color] of ['#9f552e','#ffd073','#fff1ae','#d99239','#ae5a23','#fbd980'].entries()){
  metal.addColorStop(i/5,color);
 }
 path('M48 4L75 13 90 39 85 68 65 86 31 86 11 68 6 39 21 13Z',metal);
 path('M48 10L71 18 83 40 79 65 62 80 34 80 17 65 13 40 25 18Z',perfect?'#153f42':'#333349');
 c.beginPath();c.arc(48,46,30,0,2*Math.PI);
 c.strokeStyle='#d9a15d';c.lineWidth=1.5;c.stroke();
 path('M42 31Q40 20 48 20T54 31L50 31Q51 25 48 25T46 31Z',metal);
 path('M42 60Q41 73 48 73T54 60Z',metal);
 path('M25 61Q32 56 32 44Q32 29 48 28Q64 29 64 44Q64 56 71 61L71 65H25Z',metal);
 path('M30 55Q49 52 66 55L68 59Q48 57 28 59Z','#803b27','',0);
 path('M38 49Q37 36 45 35L42 49Z','#fff0af','',0);
 path('M46 29L49 29 49 35 46 35Z','#fff4bb','',0);
 if(perfect){
  path('M57 35Q49 42 61 46Q48 51 49 41Q49 36 57 35Z','#225454','',0);
  for(const [x,y] of [[21,26],[74,23],[80,54]]){
   c.save();c.translate(x,y);
   path('M0 -8L2 -2 7 0 2 2 0 8 -2 2 -7 0 -2 -2Z','#e1ffed','#163331',1.4);
   c.restore();
  }
 }
 c.restore();
}
