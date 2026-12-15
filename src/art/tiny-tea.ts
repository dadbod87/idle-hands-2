import {teaMenu,type Blend} from '../game/tiny-tea.ts';

// The scene uses the same lidded, enamel caddy as the order card.
export function teaArt(c:CanvasRenderingContext2D,id:Blend){
 const {color,trim}=teaMenu[id];
 const ink='#2e2932',cream='#fff2b4';
 c.save();c.scale(c.canvas.width/144,c.canvas.height/132);
 const bands=(colors:string[],y=0)=>{
  const g=c.createLinearGradient(y?0:23,y,y?0:120,y?y+30:0);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 };
 const gold=bands(['#8e4a2f','#ffca66','#fff5ba','#f3ab4b','#b3602c','#ffdb75']);
 const glaze=bands(['#2b2e3c',color,trim,color,color,'#312b3c']);
 function draw(p:Path2D,fill:string|CanvasGradient,stroke=ink,n=3){
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(n){c.strokeStyle=stroke;c.lineWidth=n;c.stroke(p);}
 }
 const path=(s:string,fill:string|CanvasGradient,stroke=ink,n=3)=>draw(new Path2D(s),fill,stroke,n);
 function oval(x:number,y:number,w:number,h:number,fill:string|CanvasGradient,stroke=ink,n=3){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);draw(p,fill,stroke,n);
 }
 c.lineJoin='round';c.lineCap='round';
 oval(74,111,63,14,'#10182944',ink,0);oval(72,109,49,10,'#10182966',ink,0);
 path('M31 44V99C31 120 113 120 113 99V44Z',glaze);
 path('M30 93C44 108 100 109 114 93V102C106 121 38 121 30 102Z',gold);
 path('M28 44V53C28 75 116 75 116 53V44Z','#271d2a66',ink,0);
 path('M25 39V50C25 71 119 71 119 50V39Z',gold);
 oval(72,39,47,16,glaze);oval(72,39,36,11,color,trim,2);
 path('M55 39V24C55 7 89 7 89 24V39H81V25C81 18 63 18 63 25V39Z',gold);
 oval(55,37,6,3,cream,ink,2);oval(88,37,6,3,cream,ink,2);
 path('M37 65V83','',cream,3);
 path('M95 71V89','',trim,2);
 oval(70,81,21,20,gold);oval(70,81,17,16,'#173c39',ink,2);
 path('M58 78H76Q75 91 67 91Q60 91 58 78Z',cream,cream,1);
 path('M76 79Q86 77 80 84L74 86M64 74Q60 71 64 69M70 74Q67 71 71 69','',cream,2);
 for(const side of [-1,1]){
  c.save();c.translate(72,110);c.scale(side,1);
  path('M23 1Q34 -13 47 -6Q43 -24 57 -24L56 -11Q69 -18 69 -11Q63 5 48 6Z',bands(['#acbf56','#365c42'],-22),ink,2.5);
  path('M40 3L58 -7','',cream,1.4);
  oval(41,-6,5,5,'#e89d39',ink,1.6);oval(47,-2,4,4,'#ffe5ac',ink,1.6);
  c.restore();
 }
 c.restore();
}

export function teaMap(c:CanvasRenderingContext2D,id:Blend){
 const {from,x,y,color}=teaMenu[id];
 const origin={trailhead:[6,18],'old-sign':[12,12],lookout:[4,8]}[from];
 const dx=x-origin[0],dy=y-origin[1];
 const startX=160-dx*22,startY=94-dy*19;
 c.save();c.scale(c.canvas.width/320,c.canvas.height/188);
 c.fillStyle='#f5dfad';c.fillRect(0,0,320,188);
 for(let j=0;j<2;j++){
  c.strokeStyle=j?'#b88551':'#6d4838';c.lineWidth=j?1:3;c.strokeRect(4+j*5,4+j*5,312-j*10,180-j*10);
 }
 c.lineJoin='round';c.lineCap='round';
 for(const [a,b] of [[39,55],[70,37],[190,146],[265,130],[53,154],[294,64]]){
  if(Math.abs(a-startX)<41&&Math.abs(b-startY)<36||Math.abs(a-(startX+dx*44))<46&&Math.abs(b-(startY+dy*38))<48)continue;
  c.strokeStyle='#79583b';c.lineWidth=3;c.beginPath();c.moveTo(a,b);c.lineTo(a,b+15);c.stroke();
  c.fillStyle='#6b8756';c.beginPath();c.moveTo(a,b-24);c.lineTo(a-12,b+7);c.lineTo(a+12,b+7);c.closePath();c.fill();
 }
 c.strokeStyle='#764333';c.lineWidth=3;c.setLineDash([5,7]);c.beginPath();c.moveTo(startX,startY);
 c.lineTo(startX,startY+dy*38);c.lineTo(startX+dx*44,startY+dy*38);c.stroke();c.setLineDash([]);
 for(let i=1;i<Math.abs(dx)+Math.abs(dy);i++){
  c.fillStyle='#9b592e';c.beginPath();
  c.arc(startX+Math.sign(dx)*Math.max(0,i-Math.abs(dy))*44,startY+Math.sign(dy)*Math.min(i,Math.abs(dy))*38,5,0,Math.PI*2);c.fill();
 }
 c.fillStyle='#1f4740';c.beginPath();c.arc(startX,startY,14,0,Math.PI*2);c.fill();
 c.fillStyle='#fff2cd';c.beginPath();c.arc(startX,startY,6,0,Math.PI*2);c.fill();
 c.translate(startX+dx*44,startY+dy*38);
 for(const [stroke,width] of [['#352439',11],[color,7]] as const){
  c.strokeStyle=stroke;c.lineWidth=width;c.stroke(new Path2D('M-12 -12L12 12M12 -12L-12 12'));
 }
 c.restore();
}
