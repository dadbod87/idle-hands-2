import type Phaser from 'phaser';
import {fenceNames,type BorderFinish} from '../game/garden-fence.ts';

// One connected U behind the house, with a separate pair of foreground
// returns. The open gate straddles the door. The original collision footprint,
// world labels and the two front furnishing slots remain authoritative.
type Brush=CanvasRenderingContext2D;
const ink='#3d3c31',green='#324e40';
function oval(c:Brush,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function draw(c:Brush,path:string,fill:string,edge?:string){
 const p=new Path2D(path);c.fillStyle=fill;c.fill(p);
 if(edge){c.strokeStyle=edge;c.stroke(p);}
}
function rect(c:Brush,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.fillRect(x,y,w,h);
}
function light(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}

function paint(c:Brush,finish:BorderFinish,front:boolean){
 const index=Object.keys(fenceNames).indexOf(finish);
 const stone=finish==='brick'||finish==='moss',iron=finish==='iron'||finish==='brass'||finish==='tide',hedge=finish==='rose';
 const timber=finish==='brass'?'#b87540':finish==='tide'?'#326e78':finish==='picket'?'#e4cea3':iron?'#385654':'#a46740';
 const shine=finish==='brass'?'#ffe294':finish==='tide'?'#9cdcd1':finish==='picket'?'#fff4cc':iron?'#84a295':'#e0a963';
 let seed=4121+index*771+(front?113:0);
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 c.translate(128,front?77:260);c.lineWidth=1.6;c.lineJoin='round';
 const shrub=(x:number,y:number,size:number,flowers:boolean)=>{
  oval(c,x+3,y+1,size*1.15,4,'#283e344f');
  for(let n=0;n<6;n++){
   const a=n*1.047,u=x+Math.sin(a)*size*.55,v=y-size*.86+Math.cos(a)*size*.47;
   oval(c,u,v,size*.62,size*.55,green);
   oval(c,u-1,v-2,size*.54,size*.43,n%2?'#52764b':'#657f4e');
   oval(c,u-3,v-4,size*.3,size*.21,'#9aae5f');
   if(flowers&&n%2){
    oval(c,u,v,3.3,3,green);oval(c,u,v-1,2.9,2.6,index%2?'#ffd88b':'#ec8771');
    oval(c,u-1,v-2,1.25,1.1,'#fff4c2');
   }
  }
 };
 const post=(x:number,y:number,gate=false)=>{
  c.save();c.translate(x,y);
  oval(c,3,1,11,3.5,'#34382d66');
  const color=stone?'#948979':timber;
  draw(c,'M-5 0V-25H5V0Z',color,ink);
  rect(c,-4,-23,2,20,stone?'#cfc3a6':shine);
  rect(c,2,-24,2,23,'#392f2a62');
  draw(c,'M-7 -22V-27L-3 -30H4L7 -27V-22Z',stone?'#aa9f87':timber,ink);
  rect(c,-5,-27,10,2,stone?'#e6d9b7':shine);
  if(gate){
   rect(c,-6,-8,12,7,ink);rect(c,-5,-7,10,4,'#775d45');
   if(iron||finish==='brick'||hedge){
    c.translate(0,-5);c.scale(.9,.81);
    draw(c,'M-6 -29L-8 -43L0 -51L8 -43L6 -29Z','#294642',ink);
    rect(c,-5,-42,10,10,finish==='tide'?'#82d5cc':'#ecaa4d');
    light(c,0,-36,29,finish==='tide'?'#78ededc2':'#ffcb63a0');rect(c,-3,-41,6,8,'#fff2ad');
    oval(c,0,-51,2,2,'#d3a04f');
   }else{
    oval(c,0,-32,4,4,ink);oval(c,-.5,-33,3,3,'#d69e46');oval(c,-1,-34,1.5,1.2,'#ffe399');
   }
  }
  c.restore();
 };
 function span(x:number,y:number,len:number,vertical=false){
  c.save();c.translate(x,y);
  if(vertical)c.rotate(Math.PI/2);
  const shift=vertical?-5:0;
  rect(c,-1,shift,len+3,6,'#31463245');
  if(hedge){
   rect(c,0,vertical?-5:-14,len,13,green);
   for(let i=0;i<len;i+=12)shrub(i,vertical?9:0,11+rand()*2,i%24===0);
  }else if(stone){
   const top=vertical?-7:-19;
   rect(c,0,top,len,vertical?14:2-top,ink);
   for(let row=0;row<(vertical?1:2);row++){
    const step=len/Math.ceil(len/21);
    for(let u=row?-step/2:0;u<len-.1;u+=step){
     const left=Math.max(0,u),w=Math.min(len,u+step)-left,v=top+1+row*10;
     const col=finish==='moss'?['#898d7e','#a9a18a','#787d76']:['#ac6851','#bc7757','#99644f'];
     rect(c,left+1,v,w-1.5,vertical?11:8,col[Math.floor(rand()*3)]);
     rect(c,left+2,v,w-3,1.6,'#f7dda579');
     if(finish==='moss'&&rand()>.4)oval(c,left+w*.45,v+2,5,2,'#6d824a');
    }
   }
   rect(c,0,top-1,len,3,'#d3c5a2');
   if(vertical)rect(c,0,4,len,2,'#423d38');
  }else{
   for(const v of vertical?[-4]:[-18,-8]){
    rect(c,0,v,len,vertical?9:6,ink);rect(c,0,v+1,len,vertical?6:3,timber);rect(c,0,v+1,len,1.4,shine);
   }
   if(finish!=='rail'){
    const count=Math.floor(len/11),pitch=len/count;
    for(let n=0;n<count;n++){
     c.save();c.translate(pitch*(n+.5),vertical?6:0);
     if(vertical)c.rotate(-Math.PI/2);
     if(iron){
      rect(c,-1.5,-22,3,22,finish==='brass'?'#874d30':'#233c39');
      if(finish==='brass'){
       draw(c,'M-4 -19L-3 -25Q0 -31 3 -25L4 -19Z','#f3bd56',ink);oval(c,0,-18,1.7,1.7,'#ffe38c');
      }else if(finish==='tide'){
       draw(c,'M0 -30Q9 -20 0 -18Q-9 -20 0 -30Z','#69c0bb',ink);oval(c,-1,-23,1.1,1.8,'#dcffef');
      }else draw(c,'M0 -29L3 -23L0 -20L-3 -23Z','#b4914b',ink);
     }else{
      draw(c,'M-3 0V-18L0 -23L3 -18V0Z',timber,ink);rect(c,-2,-17,1.6,15,shine);
      oval(c,0,-14,1,1,'#7c6251');
     }
     c.restore();
    }
   }else if(!vertical){
    draw(c,`M0 -18L${len} -6V-3L0 -14Z`,'#cb925a',ink);
   }
  }
  c.restore();
 }
 if(front){
  for(const side of [-1,1]){
   const start=side<0?-98:53;
   span(start,0,45);
   post(side*98,0);post(side*53,0,true);
   shrub(side*92,7,9+index%3,true);
  }
  return;
 }
 for(let i=0;i<60;i++){
  const x=rand()*240-120,y=rand()*280-230;
  if(Math.abs(x)<42&&y>0)continue;
  const radius=Math.min(50,126-Math.abs(x),y+258,46-y);
  if(i%5===0&&radius>8)light(c,x,y,radius,i%2?'#36513f50':'#ffde8645');
  oval(c,x,y,4,1.6,'#415b3e45');
  draw(c,`M${x} ${y}l-4 -5 4 3 2 -6 1 8Z`,'#52724b8c');
 }
 oval(c,4,1,100,12,'#2a393635');
 for(let i=0;i<4;i++){
  const x=-98+i*49;
  span(x,-223,49);
 }
 for(let i=1;i<4;i++)post(-98+i*49,-223);
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)span(side*98,-223+i*44.6,44.6,true);
  for(let i=0;i<5;i++){
   const y=-223+i*44.6;
   post(side*98,y);
   if(rand()>.53)shrub(side*106,y+24,10+rand()*5,true);
  }
  for(let i=0;i<5;i++){
   const x=side*(47+rand()*62),y=13+rand()*25;
   oval(c,x,y,6,2,'#35433336');
   for(const j of [-1,0,1]){
    const u=x+j*4,v=y-5-rand()*6;
    draw(c,`M${x} ${y}L${u} ${v}L${x+2} ${y}Z`,'#4d784c');
    if(i%2)oval(c,u,v,2.6,2.6,index%2?'#ffdb7a':'#c76a55');
   }
  }
 }
}

export function fenceSample(finish:BorderFinish){
 const canvas=document.createElement('canvas');
 canvas.width=256;canvas.height=94;canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d');
 if(c)paint(c,finish,true);
 return canvas;
}

export function propertyBorder(scene:Phaser.Scene,style:BorderFinish,front:boolean){
 const key='boundary-'+style+(front?'-gate':'-rails');
 if(!scene.textures.exists(key)){
  const tile=scene.textures.createCanvas(key,256,front?94:308);
  if(!tile)return;
  paint(tile.context,style,front);tile.refresh();
 }
 return key;
}

// A small library of planting and paving swatches gives each street a
// different rhythm without one large texture per plot or any update loop.
export function frontWalk(scene:Phaser.Scene,slot:number,x:number,y:number){
 const variant=(slot*5+Math.floor((slot-1)/6)*3)%8;
 const key='garden-walk-'+variant;
 if(!scene.textures.exists(key)){
  const tile=scene.textures.createCanvas(key,288,128);
  if(!tile)return;
  const c=tile.context;c.translate(144,42);c.lineJoin='round';
  let seed=1903+variant*59;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const sign of [-1,1]){
   light(c,sign*95,27,48,'#4160394d');
   const hue=['#efad77','#ffe295','#ede6b7','#c298bc'][(variant+(sign<0?2:0))%4];
   for(let i=0;i<44;i++){
    const a=rand()*Math.PI*2,r=rand()*39;
    const u=sign*(86+r*Math.cos(a)),v=34+r*Math.sin(a)*.42;
    oval(c,u+2,v,5,1.7,'#3f543735');
    for(const j of [-1,0,1]){
     const tip=u+4*j,h=v-4-rand()*6;
     draw(c,`M${u-1} ${v}L${tip} ${h}L${u+1} ${v}Z`,j?'#44614398':'#77884d');
     if(i%8===0){
      oval(c,tip,h,3.2,3,green);oval(c,tip,h-.6,2.8,2.6,hue);
      oval(c,tip-.5,h-1,1.1,1.2,'#995a37');
     }
    }
   }
  }
  c.lineWidth=1.4;
  for(let i=0;i<5;i++){
   const v=i*13+3,u=Math.sin(i*.68)*(variant%2?4:-4);
   c.save();c.translate(u,v);c.rotate((rand()-.5)*.16);
   draw(c,'M-16 0L-11 -4H11L16 1L13 6H-12Z',variant<4?'#c9b897':'#ad9f84','#786d54');
   rect(c,-10,-3,19,1.3,'#f1deb2');rect(c,-9,5,20,1,'#918164');c.restore();
  }
  tile.refresh();
 }
 scene.add.image(x,y-42,key).setOrigin(.5,0).setDepth(-850);
}
