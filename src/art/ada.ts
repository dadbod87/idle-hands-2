// Ada's canvas is shared by the figure at the gate and her seed-packet portrait.
// Coordinates are in the original 64 x 80 garden frame, with feet at y=74.
type Brush=CanvasRenderingContext2D;
export function paintAda(c:Brush){
 const ink='#332634',sun='#ffe799',leaf='#2b6655',skin='#cc855b';
 c.save();c.lineJoin='round';c.lineCap='round';
 function path(d:string,fill:string|CanvasGradient,stroke=ink,width=1.35){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
 }
 function oval(x:number,y:number,w:number,h:number,fill:string){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
 }
 function wash(x:number,y:number,u:number,v:number,...colors:string[]){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 }
 oval(33,73,23,4,'#30273942');oval(33,73,15,2.4,'#35273290');
 for(const x of [26,38]){
  c.save();c.translate(x,0);if(x>30)c.scale(-1,1);
  path('M-4 55H4V70H-4Z','#415562');
  path('M-5 64H4V73H-9Q-11 69 -5 68Z','#79452e');
  path('M-9 72H4','','#c9864e',1);
  path('M-6 64H4V67H-6Z','#b16b41');
  c.restore();
 }
 path('M22 36Q10 37 11 52L18 54L16 60Q32 65 48 60L46 54L53 51Q54 37 42 36Z',
  wash(13,37,41,57,'#79b7a0',leaf,'#153e3e'));
 path('M21 36H26L28 43H37L38 36H43V46L46 60Q32 63 18 60L21 46Z',
  wash(21,38,41,59,'#efb763','#be7040','#824332'));
 path('M24 49H40L38 56H26Z','#da914e','#60352b');
 path('M25 50H39M22 58Q31 60 42 58','',sun,.9);
 for(const x of [24,40])oval(x,43,1.2,1.2,sun);
 path('M12 51Q9 57 15 58Q20 58 18 52Z M46 51Q44 58 50 57Q55 56 52 50Z',skin);
 // Silver curls, ears and a warm shadow under the brim.
 path('M16 16Q9 19 13 27Q8 36 18 35Q22 42 28 36H38Q46 40 50 33Q55 30 51 25Q55 17 46 15Z','#9a8272');
 for(const x of [16,48]){
  oval(x,25,4,5,ink);oval(x,25,3,4,skin);
  oval(x,31,2,2,'#f8c05e');oval(x-.5,30,.8,.8,sun);
 }
 path('M16 16Q16 37 32 38Q48 37 48 16Z',wash(30,17,32,37,'#844936','#e9a676','#c17853'));
 path('M17 23Q19 16 28 19Q22 24 17 23Z M40 19Q49 19 47 24Z','#f5d2a3','');
 for(const x of [25,39]){
  oval(x,26,1.8,2.3,ink);oval(x-.45,25,.65,.8,'#fffce0');
  oval(x,29,3,1.5,'#b84b4279');
  oval(x,30,.55,.45,'#884434');oval(x-2,29,.55,.45,'#884434');
  path('M'+(x-3)+' 23q3 -2 6 0','',ink,1);
 }
 path('M31 27L30 29H32','','#87462e',.9);
 path('M28 32Q32 36 37 31','',ink,1.4);
 path('M15 17Q16 1 30 2Q47 1 49 17Z',wash(19,4,45,16,'#ffdf86','#d79544','#965436'));
 path('M16 11Q31 9 48 12L49 17H15Z',leaf);
 path('M4 19Q7 13 30 14Q55 14 60 18Q56 23 34 21Q7 23 4 19Z',wash(30,14,30,22,sun,'#d89842','#784633'));
 path('M7 18Q26 12 56 17','',sun,1.4);
 path('M44 12Q47 4 53 6Q50 13 44 12Z','#71a45d');
 for(let j=0;j<7;j++)oval(43+3*Math.cos(j*.898),11+3*Math.sin(j*.898),2.2,2.2,'#ed7132');
 oval(43,11,2.5,2.5,sun);
 // A bunch of radishes peeks from the side pocket.
 path('M43 51Q35 46 39 43Q43 43 44 48Q45 42 50 43Q50 49 43 51Z','#80ab50',ink,1);
 oval(44,53,4,4,ink);oval(44,53,3,3,'#c83f51');oval(43,52,1,1,'#ffcab3');
 path('M44 55l-1 2','',sun,1);
 c.restore();
}

let portrait:string|undefined;
export function adaPortrait(){
 const image=new Image(88,88);
 image.alt='';
 if(portrait){image.src=portrait;return image;}
 const canvas=document.createElement('canvas');
 canvas.width=288;canvas.height=288;
 const c=canvas.getContext('2d');
 if(c){
  c.scale(4.5,4.5);
  const sky=c.createLinearGradient(0,0,0,64);
  sky.addColorStop(0,'#5f9986');sky.addColorStop(1,'#163940');
  c.fillStyle=sky;c.fillRect(0,0,64,64);
  c.fillStyle='#ffd47b';c.beginPath();c.arc(32,29,28,0,Math.PI*2);c.fill();
  c.translate(-2,1);c.scale(1.06,1.06);paintAda(c);
 }
 portrait=canvas.toDataURL();
 image.src=portrait;
 return image;
}
