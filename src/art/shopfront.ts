type Brush=CanvasRenderingContext2D;
type Shop='workshop'|'cafe'|'lodging'|'registry';

// Small street-level details are painted into the building texture, so they
// disappear with the same local cutaway and never intercept a door tap.
export function streetTrim(c:Brush,shop:Shop,left:number,right:number,top:number,base:number){
 const ink='#323b38';
 const path=(d:string,fill:string,stroke=ink,w=1.4)=>{
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
 };
 function disc(x:number,y:number,r:number,tone:string){
  c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 function post(x:number,facing:number){
  c.save();c.translate(x,base);c.scale(facing,1);
  const h=base-top-1;
  c.fillStyle='#362d3270';c.fillRect(0,-h,10,h);
  c.fillStyle='#49352f';c.fillRect(0,-h,6,h);
  c.fillStyle='#955b42';c.fillRect(1,-h,4,h);
  c.fillStyle='#d89763';c.fillRect(1,-h,1,h);
  for(const y of [-h+7,-21,-10]){
   c.fillStyle='#533c32';c.fillRect(-1,y,8,5);
   c.fillStyle='#bd995a';c.fillRect(-1,y,8,1);
   disc(3,y+2.6,1,'#f5d790');
  }
  c.restore();
 }
 function creeper(x:number,y:number,n:number,side:number){
  c.save();c.translate(x,y);c.scale(side,1);
  path('M0 0Q13 4 11 14Q7 25 14 32','','#4c4336',2);
  for(let i=0;i<n;i++){
   const u=5+Math.sin(i*.85)*3+(i%2)*6,v=i*4;
   c.save();c.translate(u,v);c.rotate(i%2?-.65:.67);
   path('M-1 1Q-10 -2 -6 5L0 12Q11 8 6 1Z','#362f3b52','');
   path('M0 0Q-6 -5 -7 1Q-6 6 0 10Q7 5 6 1Q4 -4 0 0Z',i%3?'#416445':'#67804b','#304938',1);
   path('M-5 2Q-5 -1 -1 1L0 6Z',i%3?'#82a552':'#c2bf60','');
   if(i%4===2){disc(4,3,2.5,'#b54236');disc(3,2,1,'#ffe59c');}
   c.restore();
  }
  c.restore();
 }
 // Darker courses tie the foundations to the pavement. Leave the steps free.
 for(const side of [1,-1]){
  c.save();c.translate(side===1?left:right,base);c.scale(side,1);
  const span=shop==='lodging'?54:shop==='registry'?42:shop==='workshop'&&side===-1?14:51;
  c.fillStyle='#493f3c';c.fillRect(0,-11,span,11);
  for(let i=0;i<3;i++){
   const u=1+i*span/3;
   c.fillStyle=i===1?'#847060':'#9e8768';c.fillRect(u,-10,span/3-1,8);
   c.fillStyle='#d3b48b';c.fillRect(u,-10,span/3-1,2);
   c.fillStyle='#493a3840';c.fillRect(u,-4,span/3-1,3);
  }
  c.restore();
 }
 post(left,1);post(right,-1);
 if(shop==='lodging'){
  // The sleeper's crescent hangs above the lintel between the two panes.
  disc(94,127,12,ink);disc(94,126,10.5,'#c38949');disc(94,126,9,'#24434c');
  disc(93,126,6,'#ffdc78');disc(96,124,5.5,'#24434c');disc(98,127,1.4,'#fff8c5');
  creeper(left+3,top+4,6,1);
 }else if(shop==='workshop'){
  // An actual wheel for the wainwright, behind the timber samples.
  c.save();c.translate(42,base-20);
  disc(3,1,22,'#35283555');
  for(let i=0;i<5;i++){
   c.rotate(Math.PI/5);
   path('M0 -19V19','',ink,4);path('M0 -19V19','','#d9a66a',2);
  }
  c.beginPath();c.arc(0,0,18,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=6;c.stroke();
  c.lineWidth=3;c.strokeStyle='#b2784a';c.stroke();
  disc(0,0,6,ink);disc(-.5,-.5,4,'#d49855');disc(-1,-1,2,'#fff1ab');
  c.restore();
  creeper(right-3,top+4,10,-1);
 }else if(shop==='cafe'){
  // Painted canvas awning with a scalloped hem and raised seams.
  c.save();c.translate(13,180);
  path('M2 -2H180L188 24H-5Z','#56312d');
  for(let i=0;i<14;i++){
   const x=2+i*12.7,u=-5+i*13.75;
   const fabric=c.createLinearGradient(0,0,0,25);
   fabric.addColorStop(0,i%2?'#c6916b':'#8a362d');
   fabric.addColorStop(.42,i%2?'#ffedbd':'#e6824d');
   fabric.addColorStop(1,i%2?'#f3d29e':'#a74132');
   c.fillStyle=fabric;c.beginPath();c.moveTo(x,0);c.lineTo(x+12.8,0);
   c.lineTo(u+13.75,24);c.quadraticCurveTo(u+7,35,u,24);c.closePath();c.fill();
   path('M'+u+' 23h13','','#fff2be99',1);
  }
  c.restore();
  creeper(left+4,top+2,12,1);creeper(right-4,top+3,7,-1);
 }else{
  creeper(right-1,top+32,5,-1);
  // Two brass keys flank the door.
  for(const x of [66,142]){
   c.save();c.translate(x,128);c.rotate(x===66?-.5:.5);
   path('M0 0V10H4M0 6H3','',ink,4);path('M0 0V10H4M0 6H3','','#e3ac53',2);
   disc(0,0,5,ink);disc(0,0,4,'#f8bf60');disc(0,0,2,'#73503c');c.restore();
  }
 }
}
