import type {Animal} from '../game/inkwood-wildlife.ts';

// 144 by 120 shared drawing for the meadow, the encounter and collected pages.
export function illustrate(c:CanvasRenderingContext2D,id:Animal,pose=0){
 const ink='#302934',cream='#fff0bf',gold='#ffc454';
 c.save();c.lineJoin='round';c.lineCap='round';
 function fill(top:string,bottom:string,y=25,end=100){
  const g=c.createLinearGradient(50,y,70,end);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
 }
 function path(d:string,color:string|CanvasGradient,weight=2.7,stroke=ink){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p);}
  if(weight){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(p);}
 }
 function dot(x:number,y:number,r:number,color:string|CanvasGradient,h=r,edge=0){
  c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(edge){c.lineWidth=edge;c.strokeStyle=ink;c.stroke();}
 }
 function eye(x:number,y:number,r:number){
  if(pose===2){path('M'+(x-r)+' '+y+'q'+r+' 4 '+(2*r)+' 0','',3);return;}
  dot(x,y,r,ink,r*1.12);dot(x-r*.29,y-r*.48,r*.33,'#fffbe0');
 }
 dot(72,102,56,'#14212833',10);dot(70,101,39,'#17212655',6);
 const russet=fill('#ffae49','#ad4325'),fur=fill('#fff9d9','#e6bb80',52);
 if(id==='fox'){
  c.save();c.translate(79,85);c.rotate(pose===1?.14:0);c.translate(-79,-85);
  path('M64 86Q91 65 99 73Q117 73 125 37Q145 55 130 83Q118 108 72 97Z',russet);
  path('M110 64Q121 54 125 37Q140 53 134 71L125 65L122 73L117 64L109 70Z',fur,1.6);
  path('M80 85Q101 78 111 80','',2,'#ffc47a');c.restore();
  path('M42 85Q48 52 80 58Q112 65 99 96L90 100H52Z',russet);
  path('M52 77L79 70L67 98L55 94Z',fur,1.5);
  for(const x of [44,64,88]){
   dot(x,96,7,ink,7);dot(x-3,100,8,'#372c32',4);
   dot(x-6,99,2,'#977268',1.3);
  }
  c.save();c.translate(54,64);c.rotate(pose===1?-.08:0);c.translate(-54,-64);
  path('M25 53L19 13Q35 17 46 34Q56 29 65 33Q77 13 90 12L84 55L90 63L82 64L86 69Q69 82 51 83Q31 81 17 66L23 65L15 58Z',russet);
  path('M28 44L24 22L41 38ZM70 36L85 20L80 45Z','#613339',1.7);
  path('M19 59Q35 55 50 70Q65 54 85 59L78 64L83 68Q51 92 21 67L27 63Z',fur,1.5);
  path('M32 46L39 44M62 43L70 45','',3,cream);
  eye(36,54,4);eye(66,54,4);
  path('M44 65Q50 62 56 65Q51 75 44 65Z',ink,1);
  path('M50 69Q49 75 44 71M50 69Q52 75 56 71','',1.5);
  dot(47,65,1.25,cream);c.restore();
 }else if(id==='owl'){
  path('M19 96Q60 91 124 92L128 99L20 105Z',fill('#bd8554','#613829',90,107));
  dot(125,96,5,'#e0ae73',5,1.8);
  const wing=fill('#696486','#262f47');
  path('M36 65Q34 38 71 40Q107 36 108 68L115 91L103 86Q72 106 41 85L29 91Z',wing);
  dot(71,75,23,fur,20,1.8);
  for(const x of [57,68,79])path('M'+x+' 78l4 4l4 -4','',2,'#966645');
  for(const x of [55,80])for(const d of [0,5])dot(x+d,94,3.3,gold,5,1.6);
  c.save();c.translate(71,55);c.rotate(pose===1?.22:-.08);c.translate(-71,-55);
  path('M34 44L27 14L53 26Q72 18 90 26L116 14L109 44Q122 79 71 76Q22 78 34 44Z',wing);
  for(const x of [52,90]){
   dot(x,50,19,fur,20,2);dot(x,50,14,fill('#ffda54','#d67c29',40,64),14,2);
   eye(x,50,9);path('M'+(x-9)+' 30l8 -4l7 3','',2.5,'#e5bcc1');
  }
  path('M64 57L71 52L78 57L71 67Z',gold,2);c.restore();
 }else{
  path('M10 98Q60 113 129 84Q102 120 10 98Z','#528051',2);
  const moss=fill('#d3df75','#549972',50);
  path('M16 97Q37 90 39 65Q61 58 84 84L129 92Q104 102 25 102Z',moss);
  dot(85,62,34,fill('#ffbc49','#9d4131'),34,3);
  path('M54 68Q59 36 84 39C118 42 113 84 87 84C64 84 65 53 85 55Q103 58 90 70Q82 74 80 67','',6,'#874531');
  path('M54 65Q61 34 85 37C116 39 115 80 89 82Q71 82 72 64','',2,'#ffdf7e');
  path('M71 36L77 34M103 43L107 49','',3,cream);
  dot(38,73,21,moss,18,2.6);
  for(const x of [26,45]){
   const tip=x+(pose===1?-6:0),y=x===26?42:36;
   path('M'+x+' 63L'+tip+' '+y,'',6);
   path('M'+x+' 63L'+tip+' '+y,'',2.5,'#c4dc88');
   dot(tip,y,8,cream,8,2.5);eye(tip-1,y,4);
  }
  path('M24 72Q31 81 39 72','',2);
  dot(44,72,4,'#e79661',2.5);
  path('M91 25Q98 7 101 25Q97 34 91 25Z','#a3e4df',1.5);
 }
 c.restore();
}
