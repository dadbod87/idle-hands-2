// Local origin is the north-west corner of the existing six-by-four shelter.
// Both layers share a registration point. Posts and the rail stay outside
// the painted opening. No external artwork or runtime network request.
type Brush=CanvasRenderingContext2D;
type Paint=string|CanvasGradient;
const ink='#2e2933',brass='#f1bc64',honey='#ffedaa';
function brush(c:Brush){
 c.lineJoin='round';c.lineCap='round';
 function path(d:string,fill:Paint,edge=ink,width=2){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
 }
 function box(x:number,y:number,w:number,h:number,fill:Paint,r=2,edge=ink,stroke=2){
  c.beginPath();c.roundRect(x,y,w,h,r);
  c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=edge;c.lineWidth=stroke;c.stroke();}
 }
 function oval(x:number,y:number,w:number,h:number,fill:Paint){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
 }
 function gradient(x:number,y:number,u:number,v:number,...colors:string[]){
  const g=c.createLinearGradient(x,y,u,v);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
 }
 function glow(x:number,y:number,size:number){
  const g=c.createRadialGradient(x,y,1,x,y,size);
  g.addColorStop(0,'#ffda77bd');g.addColorStop(.43,'#ffc45650');g.addColorStop(1,'#ffbc4400');
  oval(x,y,size,size,g);
 }
 function post(x:number,y:number){
  box(x,y,13,76,gradient(x,y,x+13,y,'#9f593d','#eeb16d','#894936','#532f2e'));
  box(x-3,y-3,19,9,'#865035');
  box(x-2,y+66,17,8,brass);
  box(x-4,y+73,21,7,'#867260');
  path('M'+(x+4)+' '+(y+9)+'v52','','#ffce7c',1);
 }
 function sconce(x:number,y:number){
  glow(x,y,38);c.save();c.translate(x,y);
  path('M-11 -9L0 -17L11 -9Z','#7d5341');
  box(-8,-9,16,21,gradient(0,-9,0,12,'#fffcc3','#f49a37'),3);
  box(-9,10,18,4,brass);
  oval(-1,-1,4,7,'#fffcd2');glow(0,0,18);c.restore();
 }
 return {path,box,oval,gradient,glow,post,sconce};
}

export function picnicFloor(c:Brush){
 const {path,box,oval,gradient,post,sconce}=brush(c);
 oval(104,125,109,20,'#252a353b');
 box(-3,3,198,129,'#684537',5);
 for(let j=0;j<10;j++){
  const y=6+j*12;
  box(0,y,192,12,j%2?'#b6764f':'#c48b59',1,'#684232',1);
  path('M3 '+(y+2)+'h186','','#ecc382',1);
  for(let i=0;i<4;i++){
   const x=5+(j*19+i*47)%161;
   path('M'+x+' '+(y+8)+'q8 -3 20 -1','','#81502e73',1);
  }
 }
 box(61,125,70,10,'#b88755',2);box(58,132,76,6,'#865737',2);
 path('M62 127H130','','#f3d694',2);
 box(2,-11,188,42,gradient(0,-11,0,31,'#35404a','#714a3a'),3);
 box(6,13,180,15,'#714030');box(2,10,188,9,'#d69054');
 path('M4 12H188','','#ffdf98');
 for(let i=0;i<7;i++){
  const x=30+i*22;
  box(x,-13,13,23,i%2?'#497a65':'#954e3c',3);
  box(x+1,-16,11,5,'#d1ab71',2);
  box(x+1,-4,11,8,'#ffeca8',1,ink,0);
 }
 for(const x of [0,159]){
  box(x,28,33,94,'#774734',3);
  for(let j=0;j<6;j++)box(x+2,31+j*15,29,14,'#b77748',1,'#563932',1);
  box(x+2,46,29,38,'#f6d6a2');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)if((i+j)%2===0)box(x+3+i*9,47+j*9,9,9,'#ba4b41',0,ink,0);
  oval(x+16,63,11,7,ink);oval(x+16,62,10,6,'#efe8c2');
  oval(x+16,62,5,4,'#e8a54a');
  post(x+10,43);sconce(x+16,39);
 }
 for(let i=0;i<3;i++){
  const x=57+i*39;
  box(x-18,43,36,39,'#562f29',5);
  box(x-18,40,36,38,['#287477','#bc6042','#636194'][i],5);
  path('M'+(x-13)+' 44h26','','#fff4bc',1.6);
  for(let j=0;j<=i;j++)oval(x+(j-i/2)*8,59,3.4,4.8,honey);
  for(const dx of [-13,13])oval(x+dx,73,1.4,1.4,brass);
 }
 // A woven path leads from the sill to the bells.
 box(65,88,62,33,'#364843',3);
 box(69,91,54,27,'#6b8372',2,brass,1.4);
 for(const x of [80,96,112])path('M'+x+' 98l6 7 -6 7 -6 -7Z',brass,'#664831',1);
}

export function picnicRoof(c:Brush){
 const {path,box,oval,gradient,post,sconce}=brush(c);
 for(const x of [1,129]){
  box(x,89,62,37,'#704337');
  for(let j=0;j<5;j++)box(x+4+j*11,91,9,32,'#ae6a42',1,'#623a36',1);
  box(x-1,85,64,8,'#db9558');path('M'+x+' 87h62','','#ffdb95');
  post(x+8,45);post(x+42,45);
  sconce(x+48,72);
 }
 box(-4,26,200,29,'#512f30');
 path('M12 53L52 53L21 83ZM180 53H140L171 83Z','#ae7143');
 const roof='M-17 36L30 -33H162L209 36Q99 50 -17 36Z';
 path(roof,'#123745',ink,5);c.save();c.clip(new Path2D(roof));
 for(let j=0;j<7;j++){
  const y=j*11-34;
  for(let i=0;i<13;i++){
   const x=i*20-30+(j%2)*10;
   const tone=['#4e857b','#416f71','#41747a','#517d78'][(i*11+j*3)%4];
   box(x,y,20,14,gradient(x,y,x,y+14,'#29475a',tone),3,'#1d3b48',1.6);
   path('M'+(x+3)+' '+(y+11)+'h13','','#9ac4a67e',1.5);
  }
 }
 c.restore();
 path('M-16 36Q96 50 208 36','','#402c2c',8);
 path('M-16 34Q96 48 208 34','','#d6a565',3);
 box(24,-38,144,8,'#9a5238');
 path('M27 -36H165','','#fab479');
 path('M50 29L96 -19L142 29Z','#bc6a42',ink,3);
 path('M47 29L96 -21L145 29','','#362931',9);
 path('M47 28L96 -22L145 28','','#e9b475',4);
 oval(96,10,14,14,ink);oval(96,10,11,11,'#fdca65');
 path('M85 10H107M96 -1V21','','#885032',2);
 path('M96 -39V-61M79 -47H111','','#3c3036',3);
 path('M78 -50L70 -59L87 -55Q100 -52 99 -61Q103 -71 111 -63L118 -60L111 -58Q106 -42 78 -50Z',brass);
 oval(106,-62,1.4,1.4,ink);
 box(28,30,136,25,'#183e39',4,ink,3);
 box(31,33,130,19,'#204840',2,brass,1);
 c.font='bold 13px Georgia,serif';c.textAlign='center';c.fillStyle='#fff1c8';
 c.fillText('Picnic pavilion',96,47);
}

export function moorhen(c:Brush){
 const {oval,path}=brush(c);
 oval(0,16,20,4,'#10222550');
 path('M-4 5L-5 16L-13 19M6 4L7 16L0 19M7 16L14 18','','#7f502c',3);
 path('M-14 -4L-25 -9Q-23 13 -2 12Q13 14 16 -6L7 -13L3 -8Z','#233245',ink,2.5);
 path('M-13 -2Q-5 -10 5 -3Q2 9 -14 6L-18 3Z','#4c5a64');
 path('M-14 4Q-4 8 2 2','','#fff4d4');
 oval(10,-11,10,10,ink);oval(10,-11,8,8,'#2c3842');
 oval(11,-12,3,3,'white');oval(12,-12,1.8,1.8,ink);
 path('M16 -17L28 -10L16 -7Z','#ea4e35');
 oval(25,-10,2.8,1.5,brass);
}
