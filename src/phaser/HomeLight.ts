/** Painted light stays on the floor, behind the visit, furnishings and prompts. */
export function paintRoom(c:CanvasRenderingContext2D,key:string,w:number,h:number){
 const inn=key==='lodging-rented-room',garden=key==='garden-studio-interior';
 const lodge=key==='workshop-lodge-interior',cottage=key.startsWith('cottage');
 const accent=inn?'#ad6050':garden?'#60865b':lodge?'#415f74':cottage?'#387565':'#587561';
 const ink='#343c36',floor=inn?82:63,bottom=inn?382:h-24;
 const box=(x:number,y:number,width:number,height:number,paint:string|CanvasGradient)=>{
  c.fillStyle=paint;c.fillRect(x,y,width,height);
 };
 const ramp=(x:number,y:number,u:number,v:number,...colors:string[])=>{
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 };
 const line=(d:string,color:string,width=1)=>{
  c.beginPath();c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d));
 };
 const dot=(x:number,y:number,r:number,color:string)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 };
 const pool=(x:number,y:number,r:number,color:string)=>{
  const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  box(x-r,y-r,2*r,2*r,g);
 };
 const timber=(x:number,y:number,width:number,height:number)=>{
  box(x,y,width,height,ink);
  box(x+1,y+1,width-2,height-2,ramp(x,y,x,y+height,'#dba26c','#91583f','#5c3c33'));
  box(x+2,y+1,width-4,1,'#ffe0a9');
 };
 const shade=(x:number,y:number,width:number,height:number)=>{
  box(x+2,y+height,width+6,12,ramp(0,y+height,0,y+height+12,'#422e28a1','#422e2800'));
  box(x+width,y+4,10,height-4,ramp(x+width,0,x+width+10,0,'#422e287d','#422e2800'));
 };
 const sash=(x:number,y:number,width:number,height:number)=>{
  box(x,y,width,height,ink);
  box(x+2,y+2,width-4,height-4,ramp(x,y,x,y+height,'#345c68','#6b9898','#ffe8b3'));
  box(x+width/2-1,y,2,height,'#fce5ad');box(x,y+height/2-1,width,2,'#fce5ad');
  line('M'+(x+width-11)+' '+(y+4)+'l-20 '+(height-8)+'m10 -1l11 -13','#fff9d496',2);
  timber(x-3,y+height-1,width+6,6);
  box(x-4,y+height+5,width+12,5,'#33232552');
 };
 const diamond=(x:number,y:number,r:number,color:string)=>{
  c.fillStyle=color;c.fill(new Path2D('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z'));
 };
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 // A cutaway wall and a narrow shadow at the base of the panelling.
 box(0,0,w,22,ramp(0,0,0,22,'#352e2d','#664737','#945f40'));
 box(0,22,23,h-22,'#704634');box(w-23,22,23,h-22,'#664334');
 box(0,bottom,w,h-bottom,'#513633');
 timber(10,12,w-20,12);
 for(const x of [8,w-23]){
  box(x,23,15,bottom-21,ramp(x,0,x+15,0,'#42302d','#bd8454','#795037','#3e302b'));
  for(let y=35;y<bottom;y+=92){box(x,y,15,5,ink);dot(x+7,y+2,1.6,'#edb673');}
 }
 timber(19,bottom,w-38,9);
 box(24,24,w-48,10,ramp(0,24,0,34,'#3d302855','#3d302800'));
 timber(24,floor-6,w-48,7);
 box(24,floor+1,w-48,14,ramp(0,floor+1,0,floor+15,'#391e2599','#391e2500'));
 // Preserve the open floor and the geometry of every furniture nook.
 if(!inn){
  for(let y=96;y+31<bottom;y+=32){
   const end=garden||lodge?582:w-25;
   for(let x=y%64?99:43;x<end;x+=128){
    if((y<160&&x<192)||(y>=416&&x<352&&x+128>256))continue;
    const seed=(x*7+y*13)%31,span=Math.min(128,end-x);
    box(x,y,span,31,seed%2?'#90502a13':'#ffefbc19');
    box(x,y+1,span,1,'#fff2c484');
    if(span>seed+5)box(x+seed,y+12,Math.min(span-seed-2,23+seed),1,'#88523733');
    if(span>70)dot(x+55+seed,y+4,1,'#8354396b');
   }
  }
 }
 box(24,floor,46,bottom-floor,ramp(24,0,70,0,'#40242a80','#40242a00'));
 box(w-72,floor,48,bottom-floor,ramp(w-72,0,w-24,0,'#40242a00','#40242a81'));
 box(24,bottom-45,w-48,45,ramp(0,bottom-45,0,bottom,'#522e2100','#522e2169'));
 const win=inn?180:386;
 sash(win,inn?31:24,inn?112:93,inn?29:31);
 c.save();
 const panes=new Path2D();
 for(const offset of [0,46]){
  const x=win+offset;
  panes.moveTo(x,floor+5);panes.lineTo(x+42,floor+5);panes.lineTo(x-36,239);panes.lineTo(x-93,239);panes.closePath();
 }
 c.clip(panes);
 box(win-100,floor+5,210,175,ramp(0,floor,0,239,'#fff2b975','#fff2b900'));
 c.restore();
 if(inn){
  shade(101,99,119,54);shade(316,85,63,54);shade(420,106,34,105);
  for(const y of [87,103,119]){
   box(318,y,59,13,ramp(0,y,0,y+13,'#d6a069','#8e5139'));
   dot(347,y+6,3,ink);dot(346,y+5,1.8,'#ffd67e');
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=425+j*9,y=109+i*26;
   box(x,y,8,21,ink);box(x+1,y+1,6,18,['#60837c','#b46a52','#cba363'][(i+j)%3]);
   box(x+1,y+5,6,2,'#f5d491');
  }
  for(const x of [87,307]){
   for(let y=225;y<313;y+=5)box(x-4,y,8,2,'#f4d397');
  }
  box(87,222,220,92,ramp(87,222,307,314,'#1e494647','#e9cb7a1f','#132b3b54'));
  for(let x=101;x<300;x+=24)for(const y of [234,302])diamond(x,y,4,'#f7da9a');
 }else{
  shade(64,64,128,96);
  box(68,71,50,80,ramp(68,71,101,148,'#fff4e133','#5945373d'));
  timber(60,60,10,103);timber(186,61,9,102);timber(65,154,126,8);
  for(const x of [65,190])for(const y of [65,156]){
   dot(x,y,6,ink);dot(x,y,4,'#b57847');dot(x-1,y-1,2,'#ffe291');
  }
  box(80,80,35,60,ramp(80,80,115,145,'#fffdf0','#efe5c8','#ceae87'));
  box(83,82,2,57,'#fff9e5');
  pool(298,61,83,'#ffa82664');
  timber(259,21,79,6);timber(264,55,70,7);
  dot(298,50,5,'#ffdb81');
  if(w>600){
   if(!garden&&!lodge)sash(702,25,30,30);
   if(garden)pool(660,104,118,'#fff7b55c');
   if(lodge)pool(657,98,109,'#ffca6b55');
   box(575,98,5,383,'#6037246b');box(580,98,2,383,'#fff2bc84');
  }
  for(const y of [420,470]){
   box(260,y,88,6,accent);
   for(let x=266;x<350;x+=12)diamond(x,y+3,2.5,'#ffe8ab');
  }
 }
 const u=inn?149:120,v=inn?105:70,bw=inn?65:66,bh=inn?44:84;
 box(u,v,bw,bh,accent);
 box(u,v,bw,bh,ramp(u,v,u+4,v+bh,'#fff2ae66','#ffe19700','#201f3196'));
 for(let j=0;j<bh-10;j+=14)for(let i=0;i<4;i++){
  const a=u+14+i*14,b=v+8+j;
  diamond(a,b,6,'#212e323d');diamond(a,b,4,'#ffe6a455');
  if(i===1&&j===14)diamond(a,b,3,'#ffda87');
 }
 box(u,v,7,bh,'#f8dfad');box(u+6,v,3,bh,'#46332d8a');
 c.restore();
}
