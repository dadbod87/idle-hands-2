import type Phaser from 'phaser';
import type {ExteriorArt} from '../art/residential.ts';

/** Finish a facade once, before any plot uses it. Keep the public texture key
 * and the original logical size for parcel bounds, lighting and hit tests. */
export function finishHouse(scene:Phaser.Scene,meta:ExteriorArt){
 finishIllustration(scene,meta.id,c=>paintHouse(c,meta));
}

export function finishIllustration(scene:Phaser.Scene,key:string,
 paint:(c:CanvasRenderingContext2D,key:string,w:number,h:number)=>void){
 const textures=scene.textures,source='house-source-'+key;
 if(textures.exists(source)||!textures.exists(key))return;
 const original=textures.get(key).getSourceImage() as HTMLImageElement;
 const canvas=document.createElement('canvas');
 canvas.width=original.width;canvas.height=original.height;
 const c=canvas.getContext('2d');
 if(!c)return;
 c.drawImage(original,0,0);
 paint(c,key,canvas.width,canvas.height);
 textures.renameTexture(key,source);
 if(!textures.addCanvas(key,canvas))textures.renameTexture(source,key);
}

export function paintHouse(c:CanvasRenderingContext2D,m:ExteriorArt){
 const x=m.foot.x,y=m.foot.y;
 const brick=m.family==='brick-gable',timber=m.family==='timber-porch';
 const studio=m.family==='garden-studio-2',porch=m.family.startsWith('porch-house');
 const lodge=m.family==='workshop-lodge-2',classic=m.family==='cottage'||brick||timber;
 const left=classic?(brick?48:timber?23:35):m.lightingWindows[0].x-14;
 const right=classic?(brick?146:timber?163:149):2*x-left;
 const top=classic?(brick?95:timber?130:104):m.lightingWindows[0].y-55;
 const eave=classic?top:top+(studio?26:35);
 const ink='#303938';
 c.save();c.lineJoin='round';c.lineCap='round';
 const box=(u:number,v:number,w:number,h:number,color:string|CanvasGradient)=>{
  c.fillStyle=color;c.fillRect(u,v,w,h);
 };
 const dot=(u:number,v:number,r:number,color:string)=>{
  c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fillStyle=color;c.fill();
 };
 const fade=(a:number,b:number,d:number,e:number,...colors:string[])=>{
  const g=c.createLinearGradient(a,b,d,e);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 };
 const beam=(u:number,v:number,w:number,h:number)=>{
  box(u,v,w,h,ink);box(u+1,v+1,w-2,h-2,'#714632');box(u+1,v+1,w-2,1.5,'#cf9664');
  box(u+1,v+1,1,h-2,'#c48454');
 };
 c.globalCompositeOperation='source-atop';
 box(0,0,m.width,y,fade(left,top,right,y,'#fff1bc36','#eaba7f00','#311d2a72'));
 box(0,eave,m.width,21,fade(0,eave,0,eave+21,'#2c1c25b0','#2c1c2500'));
 box(0,y-26,m.width,26,fade(0,y-26,0,y,'#30192500','#30192575'));
 c.globalCompositeOperation='source-over';
 const silhouette=brick?'M35 86l18-9V66l15-6V49l14-6V30l15-8 15 8v13l14 6v11l15 6v11l18 9v9H35Z':
  timber?'M10 130L48 78H123L179 130Z':classic?'M24 95L93 35L162 95V104H24Z':
  studio?'M19 104L237 91V109L19 122Z':
  'M'+(left-7)+' '+eave+'L128 '+(top-18)+'L'+(right+7)+' '+eave+'Z';
 // Clip the wall corners behind the two sloping roof edges.
 if(!classic&&!studio){
  c.clearRect(left-2,top-2,right-left+4,eave-top+1);
  const color=porch?'#a76f56':lodge?'#526f70':'#6c8175';
  c.fillStyle=color;c.fill(new Path2D(silhouette));
 }else if(studio){
  c.clearRect(left-1,top-2,right-left+2,10);
  c.fillStyle='#a78263';c.fill(new Path2D(silhouette));
 }
 const roof=new Path2D(silhouette);
 const ridge=classic?(brick?22:timber?78:35):top-18;
 c.save();c.clip(roof);
 box(0,ridge,m.width,eave-ridge,fade(0,ridge,0,eave,'#ffe49955','#2b213400','#231827a1'));
 for(let row=0,v=eave-6;v>ridge;v-=9,row++){
  box(0,v-3,m.width,3,'#16203066');box(0,v,m.width,1,'#ffe7b788');
  for(let u=row%2?1:10;u<m.width;u+=19){
   box(u,v-8,1,8,'#26212e8c');
   if((u+row)%4===0)box(u+1,v-7,17,5,'#fff6cd21');
  }
 }
 c.restore();c.strokeStyle=ink;c.lineWidth=2.3;c.stroke(roof);
 if(!studio)beam(left-5,eave-3,right-left+10,7);
 if(classic){
  const {x:a,y:b}=m.chimney;
  const end=brick?77:timber?97:92;
  box(a-8,b+3,16,end-b-3,ink);
  box(a-6,b+3,12,end-b-5,fade(a-6,0,a+6,0,'#cd9368','#744634'));
  for(let i=b+8;i<end-2;i+=7)box(a-6,i,12,1,'#603a30');
  beam(a-11,b-1,22,6);
  // Frame the classic walls and carry a little roof shadow down each return.
  for(const u of [left+1,right-8]){
   beam(u,eave+4,7,y-eave-5);
   box(u+6,eave+5,6,y-eave-7,fade(u+6,0,u+12,0,'#2f212442','#2f212400'));
  }
  if(!timber)beam(left+8,brick?147:115,right-left-16,5);
  if(!brick&&!timber){
   // A leaded attic light and a trailing rose on the cottage's blank return.
   dot(93,79,14,ink);dot(93,79,12,'#b46e44');dot(93,79,9,'#294b50');
   box(92,70,2,18,'#eab575');box(84,78,18,2,'#eab575');
   for(let k=0;k<16;k++){
    const u=142-Math.sin(k*1.6)*5-Math.max(0,6-k)*3,v=111+k*3;
    dot(u+1,v+2,5,'#344931');dot(u,v,4,k%2?'#598458':'#6e9358');
    dot(u-1,v-1,2,'#a7b75d');
    if(k%4===0){dot(u-3,v,3,'#ba5943');dot(u-4,v-1,1.6,'#ffd38a');}
   }
  }
  const pot=brick?66:timber?54:153;
  const soil=brick?211:210;
  beam(pot-12,soil+2,24,18);
  beam(pot-14,soil+1,28,5);
  for(const i of [-7,0,7])box(pot+i,soil+6,1,12,'#4b322b');
  for(let j=-2;j<=2;j++){
   dot(pot+4*j,soil+Math.abs(j),5,'#355e43');
   dot(pot+4*j-1,soil-2+Math.abs(j),3,'#76945c');
   dot(pot+4*j-1,soil-4+Math.abs(j),2,j%2?'#ffe3b2':'#e58969');
  }
 }else{
  for(const u of [left,right-7])beam(u,eave+4,7,y-eave-4);
  const chimney=m.chimney;
  const flue=studio?26:36;
  box(chimney.x-8,chimney.y,16,flue,ink);
  box(chimney.x-6,chimney.y,12,flue-2,fade(chimney.x-6,0,chimney.x+6,0,'#dea376','#834937'));
  for(let i=6;i<flue-2;i+=6)box(chimney.x-6,chimney.y+i,12,1,'#5d443b');
  beam(chimney.x-10,chimney.y-2,20,6);
  for(let v=eave+16;v<y-16;v+=12){
   box(left+7,v,right-left-14,1,'#57342a2b');box(left+7,v+1,right-left-14,1,'#fff4cf57');
  }
  beam(left+5,y-13,right-left-10,12);
  // A bracketed porch lamp flanks the door. Actual window light still
  // comes from the scene clock and its registered glazing rectangles.
  if(!porch)for(const u of [x-31,x+31]){
   const glow=c.createRadialGradient(u,268,1,u,268,22);
   glow.addColorStop(0,'#ffdb838c');glow.addColorStop(1,'#ffe78000');
   box(u-22,246,44,44,glow);
   box(u-5,260,10,15,ink);box(u-3,262,6,10,'#ffe098');
   dot(u,258,3,ink);box(u-7,259,14,3,'#79523a');
  }
  for(const side of [-1,1]){
   const u=x+side*(porch?64:51);
   beam(u-11,287,22,16);beam(u-13,285,26,5);
   for(let j=-2;j<=2;j++){
    const a=u+j*4,b=282+Math.abs(j);
    dot(a,b,5,'#254836');dot(a-1,b-1,3.5,'#68834b');
    dot(a-2,b-3,2,j%2?'#f5e1b6':'#e18164');
   }
  }
  if(porch){
   beam(left,273,right-left,6);
   for(const u of [x-31,x+31]){
    box(u-5,255,10,17,ink);box(u-3,257,6,13,'#ffe098');
    box(u-7,254,14,3,'#79523a');
   }
   for(let u=left+2;u<right-10;u+=11){
    if(Math.abs(u+5-x)<37)continue;
    box(u,265,9,6,'#ce865b');box(u,271,10,1,'#513834');
   }
   beam(100,eave+6,56,6);
   for(const u of [104,146])beam(u,eave+12,6,38);
   for(const u of [left+6,right-13])beam(u,278,7,26);
  }else if(lodge){
   beam(left+5,top+104,right-left-10,6);
   beam(124,eave+3,8,top+101-eave);
   for(const u of [72,177])beam(u,eave+4,7,140);
   dot(x,top+76,16,ink);dot(x,top+76,13,'#ba784e');
   c.fillStyle='#ffe6a6';c.fill(new Path2D('M128 130l7 10-7 10-7-10Z'));
  }else if(!studio){
   dot(128,top+16,12,ink);dot(128,top+16,10,'#cb8e56');dot(128,top+16,8,'#30565c');
   box(127,top+8,2,16,'#ffdf95');box(120,top+15,16,2,'#ffdf95');
  }
 }
 const head=classic?173:258;
 beam(x-19,head-4,38,6);
 box(x-14,head+2,28,y-head-4,fade(x-14,0,x+14,0,'#182f36','#42695e','#24403a'));
 for(let i=-9;i<=9;i+=6)box(x+i,head+3,1,y-head-6,'#152c2e80');
 dot(x+9,y-13,3.5,ink);dot(x+9,y-14,2.3,'#ffc875');
 if(classic){
  // A shallow hood keeps rain off the threshold without masking a lit pane.
  for(const u of [x-20,x+14])beam(u,head,6,y-head-1);
  box(x-21,head+1,44,13,fade(0,head,0,head+14,'#251828ad','#25182800'));
  const hood=new Path2D('M81 171L91 157H117L127 171V174H81Z');
  c.fillStyle=fade(0,157,0,174,brick?'#78a49b':timber?'#ac9567':'#d8915a',brick?'#29484d':'#693d31');
  c.fill(hood);c.strokeStyle=ink;c.lineWidth=2;c.stroke(hood);
  box(90,160,28,1,'#ffe192');box(86,166,36,1,'#271f2a8c');
  beam(80,170,48,5);
  for(const u of [85,123])dot(u,172,1.4,'#ffcd78');
 }
 const panes=[...m.lightingWindows];
 if(porch)panes.push({x:112,y:eave+14,width:32,height:28});
 if(studio)for(let j=0;j<3;j++)panes.push({x:84+j*31,y:158,width:26,height:62});
 if(!classic)panes.push({x:x-10,y:head+6,width:20,height:17});
 for(const {x:u,y:v,width:w,height:h} of panes){
  box(u-2,v-2,w+4,h+4,ink);
  box(u,v,w,h,fade(u,v,u+w*.35,v+h,'#233848','#588687','#b2b99a'));
  box(u,v,w,4,'#15232e77');box(u,v,2,h,'#17283168');
  c.strokeStyle='#fff6ce83';c.lineWidth=2;c.beginPath();c.moveTo(u+3,v+h*.65);c.lineTo(u+w*.53,v+4);c.stroke();
  box(u+w/2-1,v,2,h,'#ffdfac');box(u,v+h/2-1,w,2,'#ffdfac');
  beam(u-4,v+h,w+8,5);
  if(w>=30&&!classic&&!porch&&v===m.lightingWindows.at(-1)?.y){
   beam(u-2,v+h+7,w+4,8);
   for(let j=0;j<6;j++){
    const a=u+j*5+2,b=v+h+6-j%2*2;
    dot(a,b,4,'#34563e');dot(a-1,b-1,2.7,'#759452');
    dot(a,b-3,2,studio?'#f3c3dd':j%2?'#ffc26c':'#fce8bd');
   }
  }
 }
 c.restore();
}
