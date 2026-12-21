import {cuts,type Lamp} from '../game/moon-mica.ts';

// One illustration for the bench preview and the small workshop sprite.
export function drawMoonLamp(c:CanvasRenderingContext2D,lamp:Lamp){
 const {color,light,edge}=cuts[lamp.cut],ink='#272533',brass='#cd8944',gold='#ffdb86';
 c.save();
 c.scale(c.canvas.width/160,c.canvas.height/160);
 c.lineJoin='round';c.lineCap='round';
 const line=(d:string,stroke=ink,w=2)=>{
  c.strokeStyle=stroke;c.lineWidth=w;c.stroke(new Path2D(d));
 };
 const shape=(d:string,fill:string|CanvasGradient,stroke=ink,w=2)=>{
  const path=new Path2D(d);c.fillStyle=fill;c.fill(path);if(w)line(d,stroke,w);
 };
 const metal=c.createLinearGradient(50,0,108,0);
 for(const [at,shade] of [[0,'#733b2a'],[.14,'#eab261'],[.28,'#ffe2a0'],[.48,brass],[.8,'#8b4329'],[1,'#e5ab59']] as const)
  metal.addColorStop(at,shade);
 const aura=c.createRadialGradient(80,82,9,80,82,79);
 aura.addColorStop(0,light);aura.addColorStop(.28,color+'aa');aura.addColorStop(1,color+'00');
 c.fillStyle=aura;c.fillRect(0,0,160,160);
 c.fillStyle='#38222455';c.beginPath();c.ellipse(86,133,41,8,0,0,Math.PI*2);c.fill();
 shape('M51 130L57 121H103L109 130V134H51Z','#74402a');
 shape('M56 126L69 110H91L104 126Z',metal);
 shape('M66 116H94L98 121H62Z','#49242e70',ink,0);
 line('M56 133H104','#3e2930',2);
 line('M56 129H104M63 122H96',gold,2.5);
 line('M71 44Q65 20 80 20Q95 20 89 44',ink,7);
 line('M71 44Q65 20 80 20Q95 20 89 44',gold,3);
 const glass=c.createLinearGradient(54,54,102,108);
 glass.addColorStop(0,light);glass.addColorStop(.3,color);glass.addColorStop(1,edge);
 shape('M56 56L80 43L104 56V99L80 115L56 99Z',glass);
 shape('M80 49L94 73L80 107L66 73Z',light,edge,1.6);
 shape('M80 54L80 98L69 73Z','#ffffffac',ink,0);
 line('M62 64V86M97 70V91',light,3);
 shape('M58 65H102V69L58 76Z','#fffce451',ink,0);
 shape('M58 97L69 82L78 100H58Z','#291d363d',ink,0);
 for(const x of [54,106]){
  line('M'+x+' 55v47',ink,8);line('M'+x+' 55v47',brass,4);
  line('M'+(x-1)+' 58v26',gold,1.5);
 }
 shape('M46 58L68 39H92L114 58V63H46Z',edge);
 shape('M48 56L69 39H79L65 56Z',color,ink,1.4);
 shape('M78 40L93 40L110 56L91 56Z','#18243c66',ink,0);
 line('M69 40L50 56M79 41L71 54',light,1.7);
 shape('M66 39L73 32H87L94 39Z',metal);
 shape('M46 56H114V63H46Z',metal);
 line('M51 58H109M73 35H86',gold,2.5);
 shape('M48 101H112L102 114H58Z',metal);
 for(const x of [59,101]){
  shape('M'+x+' 59a2 2 0 1 0 .1 0',gold,ink,1.3);
  shape('M'+(x===59?62:98)+' 106a2 2 0 1 0 .1 0',gold,ink,1.3);
 }
 shape('M73 107L80 101L87 107L80 114Z',edge);
 shape('M77 107L80 104L83 107L80 110Z',light,ink,0);
 line('M53 104H107',gold,2.5);
 if(lamp.cut==='pearl'){
  for(const side of [-1,1]){
   c.save();c.translate(80,38);c.scale(side,1);
   shape('M3 -4Q18 -5 15 -20Q28 -14 24 -2Q33 -4 32 -14Q43 4 14 5L3 2Z','#da5749');
   line('M17 -13Q19 -4 10 -1',gold,2);
   c.restore();
  }
  shape('M70 34Q80 20 90 34Q93 44 80 47Q67 44 70 34Z','#ffe5d3');
  line('M76 34L80 32','#ffffff',3);
 }
 if(lamp.filigree){
  for(const flip of [false,true]){
   c.save();
   if(flip){c.translate(160,0);c.scale(-1,1);}
   line('M63 116Q27 95 43 74Q48 66 53 75',ink,6);
   line('M63 116Q27 95 43 74Q48 66 53 75',gold,3);
   shape('M41 91Q25 90 28 73Q40 79 41 91Z',gold);
   shape('M47 102Q32 111 26 95Q36 93 47 102Z',brass);
   c.restore();
  }
 }
 if(lamp.cut==='rootglass'){
  for(const x of [38,122]){
   c.save();c.translate(x,95);if(x>80)c.scale(-1,1);
   shape('M0 11L-13-10L-7-28L5-14L8 6Z',color,edge,2);
   shape('M-7-26L-6-7L2 7L-10-10Z',light,edge,1);
   line('M-1 8Q0 28 20 29',ink,6);line('M-1 8Q0 28 20 29',gold,3);
   c.restore();
  }
 }
 if(lamp.cut==='sunscale'){
  shape('M70 79L56 66Q52 79 57 90Z','#ec8452',ink,2);
  shape('M66 79Q79 58 99 77Q87 98 66 79Z',gold,ink,2.5);
  shape('M69 79Q79 65 96 77L80 76Z','#fffad3',ink,0);
  line('M82 72Q76 80 83 86M76 85L70 93L86 87',edge,2);
  c.fillStyle=ink;c.beginPath();c.arc(91,77,2.4,0,Math.PI*2);c.fill();
 }
 c.restore();
}
