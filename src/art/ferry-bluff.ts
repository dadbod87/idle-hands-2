import {fern,paintWoodlandTree} from './woodland.ts';
import {oval,wash} from './inkwood-verge.ts';

type Brush=CanvasRenderingContext2D;
// The far shore is scenery. The pass left open here is the same one the
// traveller sees from the timber ford on the Inkwood side of the river.
export const bluff={left:216,top:0,width:1216,height:320};
export function drawBluff(c:Brush){
 c.save();c.translate(-bluff.left,0);
 c.lineCap=c.lineJoin='round';
 const ink='#283d3d';
 const shape=(d:string,fill:string,outline=ink,w=1.7)=>{
  const p=new Path2D(d);
  c.fillStyle=fill;c.fill(p);
  if(outline){c.lineWidth=w;c.strokeStyle=outline;c.stroke(p);}
 };
 function line(d:string,tone:string,w:number){
  c.strokeStyle=tone;c.lineWidth=w;c.stroke(new Path2D(d));
 }
 // Broken banks and long, cool tree shadows, with lighter edges in the sun.
 const crowns=new Map<number,HTMLCanvasElement>();
 function tree(x:number,y:number,kind:number,size:number){
  let src=crowns.get(kind);
  if(!src){
   src=document.createElement('canvas');src.width=128;src.height=148;
   paintWoodlandTree(src.getContext('2d')!,kind);crowns.set(kind,src);
  }
  c.save();c.translate(x,y);c.scale(size,size);
  oval(c,20,1,54,12,'#334b4059');
  oval(c,10,0,29,6,'#213d3b73');
  c.drawImage(src,-64,-131);
  c.restore();
 }
 function slab(x:number,y:number,size:number){
  c.save();c.translate(x,y);c.scale(size,size);
  oval(c,4,4,20,6,'#2036385a');
  shape('M-16 1L-9-11L5-12L15-4L17 3L7 7L-11 6Z','#686464');
  shape('M-16 1L-9-11L5-12L12-6L4 0Z','#a8a28a','#494b43',1.1);
  line('M-12-4L-8-10L4-11','#e7d69d',1.7);
  c.restore();
 }
 for(const [x,y,r] of [[575,139,156],[977,157,160],[750,91,97],[460,211,98],[1182,168,154]]){
  wash(c,x,y,r,'#314944ba');
 }
 for(const [x,y,a,b] of [[468,225,1,1],[545,204,1.7,1],[614,190,1.4,1],[662,206,1.4,.74],[955,227,1.25,1],[1035,203,1.85,1.15],[1163,220,1.5,.92]]){
  c.save();c.translate(x,y);c.scale(a,b);
  shape('M-46-16L-23-42L4-51L42-28L52-5L41 6L3 13L-27 9Z','#62605d');
  shape('M-46-16L-23-42L4-51L42-28L20-13L-14-8Z','#939177','#555951');
  shape('M-47-20L-23-46L5-53L44-31L16-21L-17-15Z','#657e42','#435a3d');
  line('M-41-22L-20-41L4-48','#9aaa5c',4);
  line('M-14-7L-11 5M20-12L16 9M31-18L41-10','#414847',1.7);
  c.restore();
 }
 // Stagger the crowns without hiding the bend in the path.
 for(const [x,y,kind,size] of [
  [407,116,0,.87],[500,113,4,1],[580,98,0,1.22],[644,97,2,.93],
  [895,96,2,.9],[955,102,0,1.15],[1060,108,4,1.05],[1131,126,8,1.06],
  [378,177,4,.8],[466,164,0,1.22],[522,167,2,.99],[602,153,8,1.12],[643,156,0,1.2],
  [881,154,0,.96],[940,180,4,1.12],[1007,138,2,1.16],[1094,159,0,1.16],[1172,194,4,1.13],[1254,170,0,.9],
  [327,228,0,1.06],[440,212,2,.86],[558,241,4,.96],[884,235,0,.81],
  [1000,218,8,.84],[1075,230,2,1.1],[1221,250,0,1.19],[1320,221,8,.89],
 ])tree(x,y,kind,size);
 for(const [x,y,size] of [[388,245,.88],[411,249,.54],[690,227,1.2],[709,233,.6],[911,247,.68],[992,251,.9],[1013,252,.49],[1275,249,.9],[1286,255,.46]]){
  slab(x,y,size);fern(c,x-13*size,y+3,.68*size,true);
 }
 // A short, weathered retaining wall separates the beacon from the channel.
 for(const [x,y,count] of [[638,250,7],[951,271,4],[450,285,6]]){
  c.save();c.translate(x,y);
  for(let i=0;i<count;i++){
   c.save();c.translate(i*18,Math.sin(i*.83)*4);
   oval(c,3,4,16,5,'#2338345c');
   shape('M-10 3L-9-8L-4-12L9-10L11 1L6 5Z',i%2?'#776958':'#746d61','#474740',1.2);
   shape('M-9-7L-5-11L8-10L5-6L-4-5Z','#b5ab8b','');
   if(i%3===1)fern(c,5,6,.5,false);
   c.restore();
  }
  c.restore();
 }
 // The mail beacon uses the pennant and wax seal from the post boat.
 c.save();c.translate(697,243);c.scale(.88,.88);
 oval(c,15,1,64,13,'#2c3f3b60');
 shape('M-41-7L-33-24H27L42-8L36 0L-20 5Z','#645858');
 shape('M-38-9L-30-23H28L40-10L11-6Z','#a69d81');
 shape('M-31-11L-19-92H17L30-12Q2-2-31-11Z','#d6c398');
 shape('M8-91L17-91L30-12L14-9Z','#9f8268','');
 shape('M-23-69Q1-63 21-70L24-44Q-1-38-26-45Z','#a84331','#743c30');
 line('M-15-82L-19-47M-21-40L-25-16','#fff2c386',3);
 shape('M-9-8V-26Q0-40 9-26V-8Z','#384747');
 line('M-6-22Q0-33 6-22','#8a6545',2);
 oval(c,4,-16,1.45,1.6,'#ffdd7d');
 shape('M-24-91L-25-119L23-119L24-91Z','#fec35b');
 shape('M-31-118L0-146L31-118L28-114H-29Z','#276165');
 shape('M-31-118L0-146L-7-118Z','#5f9590','');
 line('M0-145V-171',ink,3);
 shape('M1-170Q20-176 37-166L28-160L35-153Q14-162 1-156Z','#b44632');
 shape('M8-168L17-167L18-161L9-162Z','#ffe8ac','#794137',.8);
 line('M-27-90H27M-26-115H25',ink,7);
 line('M-27-91H27M-26-116H25','#ad7143',3);
 for(const u of [-22,-10,9,22])line('M'+u+'-115v24',ink,3);
 wash(c,0,-103,55,'#ffbc41c9');
 wash(c,0,-103,22,'#ffe67dec');
 oval(c,0,-103,6,10,'#fff8bf');
 c.restore();
 tree(485,281,4,.94);tree(612,278,0,.95);
 for(const x of [318,480,513,613,656,719,895,1031,1109,1228])fern(c,x,270+(x%19),.84,x%2===1);
 for(const [x,y] of [[529,274],[640,282],[651,283],[731,261],[976,278],[1124,266]]){
  slab(x,y,.58);
 }
 c.restore();
}
