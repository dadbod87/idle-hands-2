import type Phaser from 'phaser';
import {oval,wash} from '../art/inkwood-verge.ts';

type Brush=CanvasRenderingContext2D;
// Compass tiles follow the bend from the guild seal to the ferry landing.
function lane(c:Brush){
 c.translate(-672,-384);
 const rows=[[784,693],[784,665],[784,637],[784,609],[784,581],[786,553],[797,525],[810,497],[824,469],[831,441],[832,413]];
 for(const [i,[x,y]] of rows.entries()){
  for(const side of [-1,1]){
   const u=x+side*42;
   wash(c,u,y,29,'#76573524');
   for(let j=0;j<3;j++){
    if((i*5+j*13+side+21)%7<3)continue;
    const px=u+side*((i*31+j*7)%8-5),py=y-j*8;
    oval(c,px,py,4+j,2.9,'#876e5063');
    oval(c,px,py-1.5,4+j,2.3,j===1?'#ebd4a5':'#d3b583');
   }
  }
  // Two ruts, moss in their seams, occasional flat stones underfoot.
  for(let j=0;j<5;j++){
   const k=i*19+j*7;
   const px=x+(k%7-3)*9,py=y-10+(k*3%19);
   oval(c,px,py,3+k%5,1.6,k%2?'#91775254':'#faf1c745');
  }
  if(i!==0&&i!==6)continue;
  c.save();c.translate(x,y);c.scale(1,.65);
  c.globalAlpha=.82;
  for(const [r,color] of [[15,'#765b42'],[13,'#edc985'],[11,'#536960']] as const)oval(c,0,0,r,r,color);
  c.fillStyle='#fce098';
  c.fill(new Path2D('M0-13L3-3L10 0L3 3L0 9L-3 3L-10 0L-3-3Z'));
  c.fillStyle='#b67742';c.fill(new Path2D('M0-13L3-3L0 0L-3 3L0 9Z'));
  oval(c,0,0,2,2,'#8d4c36');
  c.restore();
 }
}
function clover(c:Brush,variant:number){
 // A low verge that stays under feet, even on the approaches to doors.
 c.translate(94,49);
 for(let i=0;i<21;i++){
  const x=i*7-70,y=Math.sin(i*.6+variant)*5+Math.cos(i*.4)*4;
  if(variant===2&&i>11)break;
  if(variant===1&&i>3&&i<9)continue;
  wash(c,x,y,20+i%4*3,'#4f643829');
  oval(c,x+6,y+2,11,4,'#3748353d');
  for(let j=0;j<4;j++){
   c.save();c.translate(x+j*3,y);c.rotate(-.8+j*.46);
   const h=4+(i*7+j*13)%8;
   oval(c,0,-h*.5,2.6,h*.7,['#3f634c','#608545','#839849','#a9ab57'][j]);
   oval(c,-.4,-h,1.5,1.8,'#c9c775');
   c.restore();
  }
  if((i+variant)%5===1||i%3===0){
   const u=x+3,v=y-9-i%7;
   oval(c,u+2,v+3,7,4,'#32403870');
   for(let k=0;k<5;k++){
    const a=k*Math.PI*.4;
    oval(c,u+3.6*Math.sin(a),v+3*Math.cos(a),2.7,2.5,i%3?'#fae9b3':variant===2?'#9496ce':i%2?'#d45c36':'#e5a02d');
   }
   oval(c,u,v,2.3,2.1,'#703d28');oval(c,u-.5,v-.5,1.2,1.1,'#ffd675');
  }
 }
}

function bake(scene:Phaser.Scene,key:string,w:number,h:number,draw:(c:Brush)=>void){
 if(scene.textures.exists(key))return true;
 const t=scene.textures.createCanvas(key,w,h);
 if(!t)return false;
 draw(t.context);t.refresh();return true;
}

export function preparePost(scene:Phaser.Scene){
 return bake(scene,'post-road',256,320,lane);
}

export function postRoad(scene:Phaser.Scene){
 if(preparePost(scene))scene.add.image(672,384,'post-road').setOrigin(0).setDepth(-988);
 const edges=[0,1,2].map(v=>bake(scene,'clover-verge-'+v,200,88,c=>clover(c,v)));
 for(const [i,[x,y,scale]] of [
  [519,574,.68],[634,486,.79],[932,460,.64],[1150,612,.86],
  [345,689,.52],[436,937,.58],[1192,925,.8],[1281,667,.55],
  [584,955,.7],[1050,947,.6],[288,686,.59],[1201,433,.9],
  [3144,980,.77],[2996,1143,.56],[3206,1094,.85],[3390,1210,.72],
  [3228,1269,.67],[3100,1584,.47],[3262,1570,.63],[3396,1388,.76]
 ].entries()){
  if(edges[i%3])scene.add.image(x,y,'clover-verge-'+i%3).setScale(scale).setFlipX(i%2===1).setDepth(-12);
 }
}
