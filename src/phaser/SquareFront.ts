import type Phaser from 'phaser';

type Shop='workshop'|'cafe'|'lodging'|'registry';
type Paint=string|CanvasGradient;

// Bake the trim into the same image as its building. Walking behind a roof
// still fades the entire facade and leaves the original door bounds alone.
export function squareFront(scene:Phaser.Scene,view:Phaser.GameObjects.Image,shop:Shop,foot:number){
 const key='town-front-'+shop,w=view.width,h=view.height;
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,w*2,h*2);
  if(!texture)return;
  const c=texture.context;
  c.scale(2,2);
  c.drawImage(view.texture.getSourceImage() as HTMLImageElement,0,0,w,h);
  trim(c,shop);
  texture.refresh();
 }
 view.setTexture(key).setDisplaySize(w,h);
 const shadow=scene.add.graphics().setDepth(-2);
 const x=view.x+w/2,y=view.y+foot;
 for(let i=0;i<10;i++){
  shadow.fillStyle(0x263c39,.031).fillEllipse(x+11+i*1.5,y-1,w+10+i*5,17+i*3);
 }
 shadow.fillStyle(0x253633,.19).fillRoundedRect(x-w/2+6,y-5,w-12,9,4);
 const centre=view.x+(shop==='lodging'?96:104);
 shadow.fillStyle(0x352a27,.23).fillEllipse(centre+4,y+12,80,11);
 for(let i=0;i<2;i++){
  const u=centre-34+i*5,v=y+6-i*7,span=68-i*10;
  shadow.fillStyle(0x504439).fillRoundedRect(u,v,span,9,2);
  shadow.fillStyle(0x9c8061).fillRect(u+2,v+3,span-4,4);
  shadow.fillStyle(0xe2c695).fillRect(u+1,v,span-2,4);
  shadow.fillStyle(0xffedbc).fillRect(u+3,v,span-6,1);
 }

}

function trim(c:CanvasRenderingContext2D,shop:Shop){
 const inn=shop==='lodging',cafe=shop==='cafe',registry=shop==='registry';
 const ink='#303b3e';
 const box=(x:number,y:number,w:number,h:number,color:Paint)=>{
  c.fillStyle=color;c.fillRect(x,y,w,h);
 };
 const draw=(d:string,fill:Paint|null,line?:string,width=1.5)=>{
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
 };
 const fade=(x:number,y:number,u:number,v:number,...colors:string[])=>{
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 };
 const dot=(x:number,y:number,r:number,color:string)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 };
 const wood=(x:number,y:number,w:number,h:number)=>{
  box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,'#795140');
  box(x+1,y+1,w-2,1.5,'#c69261');box(x+1,y+1,1.5,h-2,'#b58056');
 };
 c.lineJoin='round';c.lineCap='round';
 const top=registry?96:inn?94:cafe?80:100,base=registry?237:inn?188:cafe?272:240;
 const left=registry?22:inn?4:9,right=registry?186:inn?180:cafe?199:200;
 box(left,top,right-left,base-top,fade(left,0,right,0,'#fff0bf35','#fff0bf00','#472f2c3b'));
 box(left,top,right-left,22,fade(0,top,0,top+22,'#2a1c21a3','#33242100'));
 box(left,base-24,right-left,24,fade(0,base-24,0,base,'#39263300','#322b2e77'));
 for(const x of [left,right-7])wood(x,top,7,base-top);
 const roof=registry?'M12 85L104 26L196 85V96H12Z':inn?'M2 85L35 31H149L182 85V94H2Z':cafe?'M5 67L104 7L203 67V80H5Z':'M8 89L82 29H184L200 88V100H8Z';
 const ridge=registry?26:inn?31:cafe?7:29;
 const slate=registry?['#76917c','#507369','#324f50']:cafe?['#537e82','#3d646d','#344e60']:inn?['#af664f','#924b40','#663940']:['#c78853','#995d45','#6d4343'];
 // Brick stacks sit on the far roof plane. The cafe's steam still leaves
 // the original opening at x=162.5.
 if(shop==='workshop'||cafe){
  c.save();c.translate(cafe?162.5:157,cafe?9:4);
  draw('M-9 35V4H9V45Z',fade(-9,0,9,0,'#bb7650','#7b4136'),ink,2);
  for(let i=0;i<4;i++){
   box(-8,6+i*7,16,1,'#e8aa79');
   box(i%2?2:-5,7+i*7,1,6,'#673e34');
  }
  wood(-13,0,26,7);box(-9,1,18,2,'#302e32');
  c.restore();
 }
 draw(roof,fade(36,ridge,49,top,...slate));
 c.save();c.clip(new Path2D(roof));
 for(let y=top-9,row=0;y>ridge;y-=9,row++){
  box(0,y-3,208,4,'#2b1d284f');
  box(0,y,208,1.35,'#ffe4ae69');
  for(let x=row%2?0:-10,i=0;x<210;x+=21,i++){
   box(x,y-8,20,7,(row*3+i*7)%5===0?'#ffe3bf20':'#32213c0c');
   draw('M'+x+' '+(y-8)+'l-1 7',null,'#291e2d59',1);
  }
 }
 draw(registry?'M14 86L104 29L194 86':inn?'M5 82L36 33H148':cafe?'M6 70L104 10L200 69':'M10 90L83 32H183',null,'#ffdc9caa',3);
 c.restore();
 draw(roof,null,ink,2.6);
 wood(registry?12:inn?2:cafe?5:8,top-8,registry?184:inn?180:cafe?198:192,9);
 // A dormer casts a small directional shadow across the courses.
 const dx=inn?92:cafe||registry?104:118,dy=top-8;
 c.save();c.translate(dx,dy);
 draw('M-27 2V-13L4-49L42-9V4Z','#241e3159');
 draw('M-25 0V-17L0-46L25-17V0Z',fade(-24,0,25,0,'#fff1c9','#c79869'),ink,2);
 draw('M-32-13L0-51L32-13L27-9L0-40L-27-9Z',cafe||registry?'#244855':'#794135',ink,2.5);
 draw('M-31-14L0-50L31-14',null,'#edb57a',1.5);
 box(-11,-22,22,20,ink);box(-8,-20,16,16,fade(0,-20,0,-4,'#344452','#82a1a0'));
 box(-1,-20,2,16,'#e7ba80');box(-8,-13,16,1.5,'#e7ba80');wood(-14,-4,28,5);
 c.restore();
 const pane=(x:number,y:number,w:number,h:number)=>{
  box(x-2,y-2,w+4,h+4,ink);
  box(x,y,w,h,fade(x,y,x+w*.3,y+h,'#344c59','#689490','#bcbd91'));
  box(x,y,w,5,'#1c293d55');box(x,y,3,h,'#1c293d50');
  draw('M'+(x+w*.6)+' '+(y+3)+'l-'+(w*.48)+' '+(h*.65),null,'#fff8ce66',2.5);
  box(x+w/2-1,y,2,h,'#ffe4b2');box(x,y+h/2-1,w,2,'#ffdda5');
  wood(x-5,y+h,w+10,6);
 };
 if(registry){
  pane(37,141,32,39);pane(139,141,32,39);
  box(34,98,140,26,ink);box(36,100,136,22,'#204b45');
  c.font='bold 11px Georgia';c.textAlign='center';c.fillStyle='#ffebbb';
  c.fillText('HOUSING REGISTRY',104,115);
  for(const x of [39,169])dot(x,111,1.4,'#efba6e');
 }else if(cafe){
  for(const x of [34,139])pane(x,92,35,39);
  for(const x of [26,146])pane(x,214,36,33);
  box(17,204,174,16,fade(0,204,0,220,'#34233493','#34233400'));
  for(let x=8,i=0;x<197;x+=13,i++){
   draw('M'+x+' 201v4q6.5 9 13 0v-4',i%2?'#a7513d':'#ffe5b4','#633f36',1);
  }
 }else if(inn){
  pane(22,105,42,29);pane(124,105,37,29);
  // Move the name above the glass and clear both window frames.
  box(31,81,122,18,ink);box(33,83,118,14,'#204b45');
  c.font='bold 10px Georgia';c.textAlign='center';c.fillStyle='#fff0bc';c.fillText('BOARDING HOUSE',92,94);
  box(66,115,56,23,fade(66,0,122,0,'#dfbe91','#c39c71'));
  wood(67,137,55,8);
  wood(68,113,53,5);
 }else{
  pane(148,112,31,58);
  box(15,179,54,27,fade(0,179,0,206,'#311e2aad','#38231900'));
  for(let y=153;y<179;y+=7)box(10,y,52+(y-150)*.5,2,'#35494294');
  wood(8,175,68,6);
 }
 const door=inn?77:85,head=registry?158:inn?145:cafe?216:169,dw=38;
 box(door,head,dw,base-head,fade(door,head,door+dw,head,ink,'#35635e','#244348'));
 for(let i=1;i<5;i++)box(door+i*7,head,1,base-head,'#1b313480');
 wood(door-6,head-6,6,base-head+6);wood(door+dw,head-6,6,base-head+6);
 wood(door-9,head-8,dw+18,8);
 const win=registry?[93,163,22,26]:inn?[83,151,26,13]:cafe?[90,220,28,25]:[91,175,26,21];
 pane(win[0]!,win[1]!,win[2]!,win[3]!);
 dot(door+dw-7,base-15,4,ink);dot(door+dw-7,base-16,2.6,'#f9c461');
 for(const side of [-1,1]){
  const x=door+dw/2+side*34,y=base-2;
  if(shop==='workshop')continue;
  draw('M'+(x-8)+' '+(y-13)+'h16l-3 13h-10Z','#9d513b',ink);
  box(x-8,y-12,16,3,'#e79f60');
  for(let i=0;i<5;i++){
   const px=x+(i-2)*4,py=y-14-(i*7)%5;
   dot(px,py,5,'#284937');dot(px-1,py-2,3,'#64864f');
   dot(px,py-3,i%2?2:1.6,i%2?'#ffdfa3':'#ee8860');
  }
 }
 // Sills and a pair of hooded brass lanterns sit forward of the walls.
 function flowerBox(x:number,y:number){
  c.save();c.translate(x,y);
  draw('M-19 0H25L22 14H-14Z','#4b332a61');
  draw('M-20 -2H20L17 9H-17Z',fade(-20,0,20,0,'#c47c4d','#924937'),ink,1.8);
  box(-15,1,30,1.5,'#da9660');
  wood(-22,-5,44,5);
  for(let i=0;i<7;i++){
   const u=i*6-18,v=-5-Math.sin(i*4)*3;
   dot(u,v,5,'#284b3c');dot(u-1,v-2,3.8,'#638248');dot(u-2,v-3,1.8,'#9eb258');
   if(i%2===0){
    dot(u,v-3,3.6,'#733e34');
    dot(u,v-4,3.1,i%4?'#ffe5a2':'#eb7750');dot(u,v-4,1.5,'#c37d3d');
   }
  }
  c.restore();
 }
 function lantern(x:number,y:number){
  c.save();c.translate(x,y);
  draw('M-6 2L7 0L13 12V22L1 23Z','#3b263653');
  draw('M0 -2V-7H7',null,ink,2.4);
  const halo=c.createRadialGradient(0,8,0,0,8,26);
  halo.addColorStop(0,'#ffcb51e6');halo.addColorStop(1,'#ffbf4400');
  box(-26,-18,52,52,halo);
  draw('M-8 3L0 -4L8 3L6 17L0 20L-6 17Z','#5b5546',ink,1.7);
  draw('M-5 4H5L4 15H-4Z',fade(0,4,0,15,'#ffbf51','#fff5b3'));
  draw('M-6 2L0 -3L6 2Z','#c09052');
  dot(0,11,2.3,'#fffce3');
  c.restore();
 }
 if(registry||inn){
  for(const x of (registry?[53,155]:[43,142]))flowerBox(x,registry?184:136);
 }else if(cafe){
  for(const x of [51,156])flowerBox(x,133);
  for(let i=0;i<13;i++){
   const x=18+i*13;
   draw('M'+x+' 178l-5 22h12l4 -22Z',fade(0,178,0,201,'#eed8ad44','#642b3144'));
  }
 }else{
  flowerBox(163,174);
  // Framed joinery samples and a warm strip under the lean-to roof.
  wood(13,181,5,58);
  box(18,182,50,26,fade(0,182,0,206,'#4b2929aa','#efd08b44'));
  for(let i=0;i<3;i++){
   const x=23+i*6;
   wood(x,190+i*4,6,47-i*4);
  }
 }
 for(const sign of [-1,1])lantern(door+dw/2+sign*34,head+(inn?3:8));
}
