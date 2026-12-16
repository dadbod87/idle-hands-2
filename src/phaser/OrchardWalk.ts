import type Phaser from 'phaser';
import {oval,wash} from '../art/inkwood-verge.ts';
import {TILE} from '../game/world.ts';

type Brush=CanvasRenderingContext2D;

// Two small reusable ground paintings. Nothing here catches a tap or casts
// a collision shadow. Keep the lane open, including the cart's approach.
function flags(c:Brush,x:number,y:number,angle:number,i:number){
 c.save();c.translate(x,y);c.rotate(angle);
 const w=9+i*7%6,h=5+i*5%4;
 const stone=new Path2D();
 stone.moveTo(-w+3,-h);stone.lineTo(w-4,-h+1);stone.lineTo(w,1);
 stone.lineTo(w-3,h);stone.lineTo(-w+4,h-1);stone.lineTo(-w,-2);stone.closePath();
 c.fillStyle='#72594480';c.fill(stone);
 c.translate(0,-2);c.fillStyle=['#d7c298','#cbac86','#e5cda2'][i%3];c.fill(stone);
 c.strokeStyle='#936e4b61';c.lineWidth=1;c.stroke(stone);
 c.fillStyle='#fff0c799';c.fillRect(-w+4,-h+1,w,1);
 c.restore();
}

function windfalls(c:Brush,x:number,y:number){
 for(let i=0;i<4;i++){
  const u=x+i*13,v=y+Math.sin(i*4)*5;
  oval(c,u+3,v+2,7,3,'#34483755');
  oval(c,u,v,4.5,4,'#674634');
  oval(c,u-.4,v-1,3.5,3.3,i%3?'#b64b2d':'#e29a3f');
  oval(c,u-2,v-2,1.3,1.1,'#ffe295');
  oval(c,u+2,v-4,3,1.5,'#496343');
 }
}

function lane(c:Brush){
 // South from the market road, curl under the fork and around the east
 // branch, then fan out where the cart meets the broader road.
 const trail=new Path2D('M105 50 C157 125 64 192 108 263 S284 299 328 357 S306 480 390 554');
 c.lineCap='round';
 for(const [width,color] of [[92,'#7c87421f'],[68,'#82723c24'],[48,'#90744668'],[44,'#cfb68d'],[29,'#ddc49c80']] as const){
  c.lineWidth=width;c.strokeStyle=color;c.stroke(trail);
 }
 // Fade the joins into the existing road, including its irregular borders.
 c.globalCompositeOperation='destination-in';
 const edge=c.createLinearGradient(0,0,0,576);
 for(const [p,a]of [[0,0],[.088,0],[.14,1],[.915,1],[.965,0],[1,0]])edge.addColorStop(p,'rgba(0,0,0,'+a+')');
 c.fillStyle=edge;c.fillRect(0,0,512,576);c.globalCompositeOperation='source-over';
 for(const [i,[x,y,angle]] of [
  [116,85,.2],[118,104,0],[100,172,.3],[94,194,.1],[98,239,-.2],[113,267,-.6],
  [146,289,-1],[169,298,-1.1],[229,310,-1.4],[286,328,-1.1],[318,348,-.7],
  [342,388,0],[346,408,0],[344,453,.06],[356,508,-.4],[368,527,-.55]
 ].entries()){
  flags(c,x,y,angle,i);
  for(const side of [-1,1]){
   const u=x+side*23*Math.cos(angle),v=y+side*23*Math.sin(angle);
   for(let j=0;j<6;j++){
    const dx=(i*7+j*13)%17-8,dy=(i*17+j*5)%23-11;
    oval(c,u+dx,v+dy,2+j%4,1+j%3,j%2?'#93774f70':'#f5dfae88');
   }
  }
 }
 windfalls(c,181,266);windfalls(c,412,384);
}

function rest(c:Brush){
 c.translate(148,98);
 c.scale(1,.66);
 wash(c,0,0,145,'#d8cd84');
 for(let i=0;i<40;i++){
  const x=Math.sin(i*2.4)*(35+i%6*13),y=Math.cos(i*2.4)*(30+i%5*12);
  oval(c,x,y,22+i%7,10+i%9,i%2?'#d4bf8348':'#89995340');
 }
 c.scale(1,1/.66);
 for(let i=0;i<9;i++)flags(c,17*(i-4),19+Math.cos(i*.8)*4,.1*Math.sin(i),i);
 for(let i=0;i<6;i++)flags(c,25*(i-3)+12,32+Math.sin(i)*3,-.12,i);
}

export function orchardWalk(scene:Phaser.Scene){
 function paint(key:string,w:number,h:number,draw:(c:Brush)=>void){
  if(scene.textures.exists(key))return true;
  const texture=scene.textures.createCanvas(key,w,h);
  if(!texture)return false;
  draw(texture.context);texture.refresh();return true;
 }
 if(paint('orchard-lane',512,576,lane))scene.add.image(92*TILE,27*TILE,'orchard-lane').setOrigin(0).setDepth(-989);
 const hasRest=paint('bench-green',296,196,rest);
 return (x:number,y:number)=>{
  if(hasRest)scene.add.image(x*TILE,y*TILE,'bench-green').setDepth(-989);
 };
}
