import type {Fruit} from '../game/hollow-preserves.ts';

type Brush=CanvasRenderingContext2D;
const ink='#282b3b';
function oval(c:Brush,x:number,y:number,w:number,h:number,color:string,edge=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.stroke();}
}
export function drawFruit(c:Brush,x:number,y:number,id:Fruit,size=1){
 c.save();c.translate(x,y);c.scale(size,size);
 c.lineWidth=2;c.strokeStyle=ink;c.beginPath();c.moveTo(0,-6);c.lineTo(3,-13);c.stroke();
 oval(c,-3,-10,5,2.5,'#87b05e',1.25);
 if(id==='plum'){
  oval(c,0,0,9,10,'#d66c2d',1.8);oval(c,-1,-2,7.5,7,'#ffb33e');
  oval(c,-3,-5,4,3,'#ffe57d');oval(c,-4,-6,2,1,'#fff7d6');
 }else{
  for(const [u,v] of [[-5,-4],[5,-4],[0,-3],[-4,2],[4,2],[0,7]]){
   oval(c,u,v,4.4,4.1,'#65336a',1.6);oval(c,u-.5,v-1,3,2.4,'#a65789');
   oval(c,u-1,v-1,1.4,1.1,'#ffc5af');
  }
 }
 c.restore();
}

// A bend in the verge, with fruit set back from the walkable picking spot.
export function drawPatch(c:Brush,id:Fruit,ripe:boolean){
 c.save();c.translate(78,110);c.lineJoin='round';c.lineCap='round';
 oval(c,6,2,60,12,'#22343a50');oval(c,2,0,45,7,'#22343a63');
 const tree=id==='plum';
 if(tree){
  const bark=new Path2D('M-23 1Q-7 -6 -8 -33L-32 -54L-28 -60L-4 -45L9 -78L17 -73L9 -44L34 -52L36 -45L8 -32Q4 -4 23 1Q9 -2 1 4L-6 0Z');
  c.fillStyle='#82513b';c.fill(bark);c.strokeStyle=ink;c.lineWidth=2.5;c.stroke(bark);
  c.beginPath();c.moveTo(-11,-4);c.quadraticCurveTo(-4,-10,-4,-35);c.lineWidth=3;c.strokeStyle='#c8814c';c.stroke();
 }
 const y=tree?-57:-21;
 for(const [i,[u,v,w]] of [[-30,0,21],[29,-3,22],[5,-20,25],[-16,-11,25],[14,-4,23],[-3,5,19]].entries()){
  oval(c,u,y+v,w,w*.82,'#29493f',2);
  oval(c,u-2,y+v-4,w-2,w*.65,tree?'#417152':'#39615d');
  for(let j=0;j<8;j++){
   const a=u+Math.sin(j*1.6+i)*w*.63,b=y+v-9+Math.cos(j+i)*w*.3;
   oval(c,a,b,5,3.4,j%3?'#68904e':'#88a355');
   oval(c,a-1,b-1.4,3,1.4,j%2?'#9dac52':'#a6b969');
  }
 }
 for(const [i,[x,v]] of [[-32,1],[-18,-17],[2,-12],[27,-15],[34,3],[12,11],[-12,7]].entries()){
  if(ripe)drawFruit(c,x,y+v,id,(i%3)*.05+.67);
  else{oval(c,x,y+v,3,2.6,'#ebd98a',1);oval(c,x,y+v,1,1,'#cd593c');}
 }
 c.restore();
}

export function drawJar(c:Brush,x:number,y:number,color:string){
 c.save();c.translate(x,y);
 const jar=new Path2D('M-14 -39H14V-33Q19 -31 19 -26V-7Q19 0 12 0H-12Q-19 0 -19 -7V-26Q-19 -31 -14 -33Z');
 c.fillStyle='#a9d5bd';c.fill(jar);c.strokeStyle=ink;c.lineWidth=3;c.stroke(jar);
 c.fillStyle=color;c.fillRect(-17,-28,34,23);
 c.fillStyle='#ffedbb';c.fillRect(-14,-23,28,14);
 oval(c,0,-16,5,5,color);oval(c,-4,-20,3,2,'#628149');
 c.fillStyle='#ffffff88';c.fillRect(-15,-30,3,22);
 const lid=new Path2D('M-17 -41H17L21 -32L13 -34L5 -29L-3 -33L-12 -30L-21 -33Z');
 c.fillStyle='#e78548';c.fill(lid);c.stroke(lid);
 c.fillStyle='#ffe0a2';c.fillRect(-16,-40,32,3);
 c.restore();
}

// Little enamel inlays on the fork's wooden fingerposts. Face each verge.
export function drawFruitPost(c:Brush,id:Fruit){
 c.save();c.translate(32,24);c.scale(id==='berry'?-1:1,1);
 oval(c,1,21,18,4,'#24393166');
 c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=2;
 c.fillStyle='#885334';c.fillRect(-5,-16,9,37);c.strokeRect(-5,-16,9,37);
 c.fillStyle='#ffcf81';c.fillRect(-4,-15,6,2);c.fillRect(-4,14,2,6);
 c.beginPath();c.moveTo(-22,-12);c.lineTo(11,-12);c.lineTo(11,-16);c.lineTo(28,0);
 c.lineTo(11,16);c.lineTo(11,12);c.lineTo(-22,12);c.closePath();
 c.fillStyle='#bb683c';c.fill();c.stroke();
 c.save();c.clip();c.translate(0,-3);c.fillStyle='#ffd680';
 // The upper lip catches the same sun as the rails by the ring.
 c.fillRect(-22,-10,42,4);c.restore();
 c.fillStyle='#ffe6a2';c.fillRect(-21,-10,33,19);
 c.beginPath();c.moveTo(11,-12);c.lineTo(24,0);c.lineTo(11,10);c.fill();
 oval(c,-5,0,14,14,'#fff1bb',1.6);drawFruit(c,-5,1,id);
 oval(c,15,0,2,2,ink);oval(c,14.5,-.5,.85,.85,'#ffde93');
 c.restore();
}
