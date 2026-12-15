import type {Clock} from '../game/inkwood-clock.ts';
import {clockHands} from '../game/workshop-timekeeper.ts';
import {illustrate} from './inkwood-wildlife.ts';

// One oak case and one removable carving. Draw the same face at the bench
// and in the room, using the town's existing five-minute hand positions.
export function paintClock(c:CanvasRenderingContext2D,model:Clock,minute:number){
 c.save();c.clearRect(0,0,c.canvas.width,c.canvas.height);
 c.scale(c.canvas.width/160,c.canvas.height/212);
 c.lineJoin='round';c.lineCap='round';
 const ink='#322430',gold='#ffe294',light='#fff7cf',trim=model.inlaid?'#5bd8bf':'#ebb968';
 function grain(x:number,width:number,colors:string[]){
  const g=c.createLinearGradient(x,0,x+width,0);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 const oak=grain(27,106,['#66332b','#b65d36','#e79952','#a55437','#63322b']);
 const brass=grain(28,105,['#965633',gold,'#db9846','#fff4ab','#ad6132']);
 const enamel=grain(34,94,['#142932','#28605a','#398379','#1e4547']);
 function draw(path:Path2D,fill:string|CanvasGradient,stroke:string=ink,w=3){
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path);}
 }
 function path(d:string,fill:string|CanvasGradient,stroke?:string,w?:number){draw(new Path2D(d),fill,stroke,w);}
 function disc(x:number,y:number,r:number,color:string|CanvasGradient,stroke?:string,w?:number){
  const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);draw(p,color,stroke,w);
 }
 const shade=new Path2D();shade.ellipse(83,194,70,12,0,0,2*Math.PI);draw(shade,'#281b2980',ink,0);
 path('M26 83L43 60H119L138 83L132 169L144 186L140 194H25L18 187L30 169Z','#5e3432');
 path('M30 77L49 59H111L130 77V175H30Z',oak);
 path('M41 91L80 67L119 91V168H41Z',enamel);
 path('M24 173H136L144 184H16Z',oak);
 path('M17 184H143L140 189H20Z',brass);
 path('M16 81L80 42L144 81L139 91L80 58L21 91Z',model.inlaid?enamel:oak);
 path('M14 80L80 38L146 80L142 85L80 48L18 85Z',brass);
 for(const side of [-1,1]){
  c.save();c.translate(80,0);c.scale(side,1);
  path('M42 86H53V169H42Z',oak);
  path('M47 93V157','',trim,2);
  for(const y of [88,165])path('M39 '+y+'h17v6H39Z',brass,ink,2);
  path('M36 177L44 172L52 177L44 182Z',trim,ink,1.5);
  if(model.inlaid)path('M45 80Q64 68 57 59Q46 60 45 80Q38 52 27 56Q25 68 45 80Z',trim,ink,2);
  c.restore();
 }
 disc(80,119,46,brass);
 disc(80,119,40,'#663b30',ink,1.8);
 disc(80,119,37,'#f9e5ac',gold,2);
 disc(80,119,29,light,'#cc9853',1.4);
 for(let i=0;i<12;i++){
  c.save();c.translate(80,119);c.rotate(i*Math.PI/6);
  path('M0 -34V-29','',ink,i%3?2:4);c.restore();
 }
 c.save();c.translate(29,-5);c.scale(.71,.71);illustrate(c,model.carving);c.restore();
 path('M42 66H118L114 73H46Z',brass);
 const hands=clockHands(minute);
 for(const hand of [hands.hour,hands.minute]){
  c.beginPath();c.moveTo(80,119);c.lineTo(80+2.5*hand.x,119+2.5*hand.y);
  c.lineWidth=hand===hands.hour?6:4;c.strokeStyle=ink;c.stroke();
 }
 disc(80,119,5,'#d16b37',ink,2);
 disc(78,117,1.6,light,ink,0);
 path('M53 114Q56 93 78 91','','#ffffffaa',4);
 path('M68 169H92L97 177L92 184H68L63 177Z',enamel,ink,2);
 disc(80,176,4,gold,ink,1.5);
 c.restore();
}
