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
  // Cap and footing project down and right, including at the rear corners.
  draw(c,'M-5 0L7 7L19 6L6 -1Z','#34362745');
  oval(c,3,1,11,3.5,'#34382d66');
  draw(c,'M-8 -3L-5 -6H6L9 -3V1L6 3H-7Z',stone?'#736854':'#594836',ink);
  rect(c,-7,-3,13,2,stone?'#cfc3a6':'#ad8961');
  const color=stone?'#948979':timber;
  draw(c,'M-5 0V-25H5V0Z',color,ink);
  rect(c,-4,-23,2,20,stone?'#cfc3a6':shine);
  rect(c,2,-24,2,23,'#392f2a62');
  draw(c,'M-7 -22V-27L-3 -30H4L7 -27V-22Z',stone?'#aa9f87':timber,ink);
  draw(c,'M-6 -27L-3 -30H4L6 -27Z',stone?'#e6d9b7':shine);
  rect(c,-6,-23,12,2,'#372d2877');
  rect(c,-4,-19,8,2,gate?'#dea94e':'#644d3647');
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
   // Splay each little return toward the threshold. The walk itself stays open.
   c.save();c.scale(side,1);
   draw(c,'M49 1L36 12L48 14L65 4Z','#28372d55');
   draw(c,'M53 -19L37 -12V6L53 -2Z',stone?'#73614f':timber,ink);
   draw(c,'M53 -17L37 -10V-7L53 -14Z',shine);
   draw(c,'M52 -6L39 0V3L52 -3Z',stone?'#a29177':shine);
   if(iron){
    draw(c,'M46 -14L49 -10L46 -5L43 -9Z',finish==='tide'?'#94ded4':'#ecbd63',ink);
   }else{
    draw(c,'M39 -8L50 -3L50 -6L39 -11Z','#533f2c99');
    oval(c,40,-5,1.8,1.8,'#ffd46a');
   }
   c.restore();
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
 // Follow the fence line with a soft verge and a narrow contact shadow.
 for(const side of [-1,1]){
  for(let i=0;i<9;i++)light(c,side*97,-212+i*25,26,'#3545324d');
  draw(c,`M${side*98} -223l11 7v219l-11 -4Z`,'#273d313d');
 }
 draw(c,'M-98 -223L-83 -210H111L98 -223Z','#253e3244');
 for(let i=0;i<4;i++){
  const x=-98+i*49;
  span(x,-223,49);
 }
 for(let i=1;i<4;i++)post(-98+i*49,-223);
 // Orchard corners sit behind the roof and inside the original parcel.
 // Vary the side, fruit, leaf temperature and height with the finish.
 const orchard=(x:number,y:number,scale:number)=>{
  c.save();c.translate(x,y);c.scale(scale,scale);
  const cool=iron||finish==='moss';
  const leaves=cool?['#24463f','#325d51','#497862','#639068','#97b365']:
   ['#304737','#45633f','#5f7d46','#80974d','#b6c369'];
  oval(c,9,1,35,8,'#21393552');
  draw(c,'M-12 2Q-3 -5 -5 -22L-16 -34L-4 -29L-1 -49L5 -48L4 -27L17 -36L7 -19Q6 -4 13 2L3 0L0 4L-4 0Z','#795039','#39362c');
  draw(c,'M-7 0Q-1 -7 -3 -22L0 -30L0 -6Z','#bf8652');
  draw(c,'M8 0L2 -6L4 -21L6 -7Z','#4e3830');
  const crown=(u:number,v:number,r:number)=>{
   oval(c,u,v+1,r+1,r*.86+1,leaves[0]);
   oval(c,u-1,v-1,r,r*.84,leaves[1]);
   for(let j=0;j<9;j++){
    const a=j*2.4,k=Math.sqrt(j/9)*r*.66;
    const px=u+Math.sin(a)*k,py=v+Math.cos(a)*k*.75;
    const tone=px+py<u+v-2?3:2;
    oval(c,px,py-1,r*.39,r*.29,leaves[tone-1]);
    oval(c,px-1,py-3,r*.34,r*.24,leaves[tone]);
    oval(c,px-2,py-5,r*.17,r*.1,leaves[tone+1]);
   }
  };
  crown(1,-41,24);crown(17,-40,16);crown(-17,-39,18);
  crown(9,-56,20);crown(-10,-57,19);crown(-3,-44,17);
  if(!iron)for(const [u,v] of [[-22,-36],[-17,-41],[-7,-54],[4,-39],[11,-46],[19,-52],[0,-66]]){
   oval(c,u,v+1,3.8,4,'#383c29');
   oval(c,u,v,3.1,3.4,hedge?'#f7bd9f':stone?'#edb141':'#be4b38');
   oval(c,u-1,v-1,1.2,1.2,'#ffecb0');
  }
  c.restore();
 };
 const sign=stone||iron?-1:1;
 orchard(sign*71,-140-index%3*8,finish==='rail'?.86:1.08);
 if(hedge||finish==='rail'||finish==='tide')orchard(-sign*76,-114,.79);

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
export function frontWalk(scene:Phaser.Scene,slot:number,x:number,y:number,finish?:BorderFinish,existing?:Phaser.GameObjects.Image){
 const variant=finish?Object.keys(fenceNames).indexOf(finish):(slot*5+Math.floor((slot-1)/6)*3)%8;
 const key='garden-walk-'+variant;
 if(!scene.textures.exists(key)){
  const tile=scene.textures.createCanvas(key,288,128);
  if(!tile)return;
  paintWalk(tile.context,variant);
  tile.refresh();
 }
 if(existing)return existing.setTexture(key);
 return scene.add.image(x,y-42,key).setOrigin(.5,0).setDepth(-850);
}

// Preview the same layers, scale and door anchor as the shared street.
function paintWalk(c:Brush,variant:number){
  c.translate(144,42);c.lineJoin='round';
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
  // Eight approaches share the same footprint. Leave room on either side for displays.
  const [face,edge,lit]=[
   ['#e3c69b','#80654c','#fff0c3'],['#b86f51','#70483e','#ecad79'],
   ['#d8bbaa','#836355','#ffe6c0'],['#ac794a','#634934','#e5b16c'],
   ['#7d8c89','#485354','#bbc1ad'],['#9b9d80','#565c47','#d7d0a1'],
   ['#77aba8','#395657','#b5e4d8'],['#bf9152','#644832','#ffda7a'],
  ][variant];
  for(let i=0;i<6;i++)light(c,0,6+i*10,27,'#5d483858');
  c.lineWidth=1.2;
  for(let i=0;i<5;i++){
   const v=i*13+4,u=Math.sin(i*.68)*(variant%2?3:-3);
   c.save();c.translate(u,v);c.rotate((rand()-.5)*.09);
   const plank=variant===3||variant===7;
   const shape=plank?'M-18 -5H18V5H-18Z':'M-17 0L-12 -5H11L17 0L13 5H-13Z';
   c.translate(2,3);draw(c,shape,'#3d382e63');c.translate(-2,-1);
   draw(c,shape,edge,edge);c.translate(0,-2);draw(c,shape,face,edge);
   rect(c,-11,-4,21,1.4,lit);
   if(plank){
    for(const x of [-14,14])oval(c,x,0,1.3,1.3,edge);
    rect(c,-8,1,14,1,edge+'78');
   }else if(variant===1||variant===4){
    rect(c,i%2?6:-6,-4,1.5,9,edge);
   }else if(variant===6){
    draw(c,'M-4 0L0 -3L4 0L0 3Z',lit,edge);
   }else{
    oval(c,8,1,2,1,edge+'65');
    oval(c,4,2,1,1,edge+'65');
   }
   c.restore();
  }
}
export function frontageSample(style:BorderFinish,house:HTMLCanvasElement|null,foot:{x:number;y:number},sx:number,sy:number){
 const canvas=document.createElement('canvas');
 canvas.width=352;canvas.height=404;canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d')!;
 c.translate(176,313);
 const zoom=Math.min(1.1,1.32/sx,1.18/sy,300/foot.y);
 c.scale(zoom,zoom);
 c.save();c.translate(-144,-42);paintWalk(c,Object.keys(fenceNames).indexOf(style));c.restore();
 c.save();c.scale(sx,sy);c.translate(-128,-260);paint(c,style,false);c.restore();
 if(house)c.drawImage(house,-foot.x,-foot.y);
 c.save();c.scale(sx,1);c.translate(-128,-77);paint(c,style,true);c.restore();
 return canvas;
}
