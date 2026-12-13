import type {Dress,SLOTS} from '../game/traveler-style.ts';
import type {Facing} from './kit.ts';
import {KERCHIEF_RIG_WIDTH} from './field-kerchief.ts';
import {residentArt} from './variety.ts';

// Native resident coordinates, relative to the vertical centerline. The
// extended artboard leaves twenty-four pixels above the hair for tall hats.
export function paintStyle(c:CanvasRenderingContext2D,rig:string,facing:Facing,d:Dress,slot:typeof SLOTS[number]){
 const ink='#292533',gold='#ffce6f',steel='#bdcfda',navy='#282952',leather='#84432b';
 const side=facing==='east'||facing==='west',back=facing==='north';
 c.save();c.lineJoin='round';c.lineCap='round';
 c.scale((facing==='west'?-1:1)*KERCHIEF_RIG_WIDTH[residentArt(rig)],1);
 function path(shape:string,color:string,edge=ink,w=1.6){
  const p=new Path2D(shape);c.fillStyle=color;c.fill(p);
  if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}
 }
 function line(shape:string,color:string,w=1.5){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(shape));
 }
 function dot(x:number,y:number,r:number,color:string,border=ink){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=1.2;c.strokeStyle=border;c.stroke();
 }
 if(slot==='head'){
  if(d.head==='wizard'){
   path('M-14 11 Q-8 0 -8 -8 L-16 -5 Q-10 -17 0 -14 Q9 -12 13 11Z',navy);
   path('M-6 -10 Q3 -14 9 9 L1 7Z','#5458a4',ink,0);
   path('M-13 5 Q0 8 12 5 L14 11 H-14Z','#86455d');
   path('M-22 13 Q-14 8 0 9 Q17 8 22 13 Q16 18 0 16 Q-16 18 -22 13Z','#46427d');
   line('M-19 13 Q0 18 19 13',gold,1.3);
   if(!back){c.save();if(side)c.translate(9,0);path('M0 3 L4 9 L0 14 L-4 9Z',gold);dot(0,9,1.7,'#98fff3',navy);c.restore();}
   dot(-14,-6,1.8,gold);
  }else if(d.head==='warrior'){
   path('M-9 3 Q-7 -10 4 -9 L9 -6 Q0 -5 2 4Z','#a43434');
   line('M-6 0 Q-5 -6 4 -7','#fa8052',2);
   path('M-14 17 Q-15 0 0 0 Q15 0 14 17 L10 26 L8 16 H-8 L-11 26Z','#5e7486');
   path('M-11 10 Q-8 0 0 2 L-2 11Z',steel,ink,0);
   path('M-14 12 Q0 9 14 12 L14 16 Q0 14 -14 16Z',gold);
   if(!back){const offset=side?10:0;c.save();c.translate(offset,0);path('M-2 3 L2 3 L2 19 L0 21 L-2 18Z',steel);c.restore();}
   if(back)line('M-11 19 H11 M-10 23 H10',steel);
  }else if(d.head==='crafter'){
   path('M-13 12 Q-16 1 -5 0 Q10 -4 13 10 L16 13 H-13Z','#ae6034');
   line('M-12 11 Q0 8 13 10',ink,5);
   line('M-12 10 Q0 7 13 9','#e9aa58',2);
   if(!back)for(const x of side?[8]:[-5,5]){
    dot(x,10,4.8,'#ca7939');dot(x,10,3.3,'#30696d');line('M'+(x-1.6)+' 10 l2 -2','#aafff0',1.4);
   }
  }
 }
 if(slot==='coat'){
  if(side)c.scale(.79,1);
  if(d.coat==='wizard'){
   path('M-9 33 Q0 36 9 33 L11 48 L15 65 Q0 69 -15 65 L-11 48Z',navy);
   path('M-6 35 L3 41 L0 65 L-11 64Z','#494588',ink,0);
   line('M-13 62 Q0 66 13 62 M-6 35 L2 42 L1 64',gold,1.6);
   path('M-11 32 L0 38 L11 32 L12 37 L0 44 L-12 37Z','#7063a7');
   dot(0,41,2.5,'#8fffee');line('M-10 50 H10','#986050',3);
  }else if(d.coat==='warrior'){
   path('M-11 33 L0 36 L11 33 L10 51 L12 58 L0 61 L-12 58 L-10 51Z','#566578');
   path('M-9 35 L0 38 L8 35 L8 45 L0 50 L-8 45Z',steel);
   line('M0 38 V48 M-8 45 L0 50 L8 45','#627d92',2);
   for(const k of [-1,1]){
    c.save();c.scale(k,1);
    path('M7 35 Q15 30 17 41 L10 44 L6 39Z','#738da0');
    line('M8 36 Q13 34 15 39',steel,2);dot(12,40,1.4,gold);c.restore();
   }
   line('M-10 53 H10',leather,4);path('M-3 51 H3 V55 H-3Z',gold);
  }else if(d.coat==='crafter'){
   path('M-8 34 L-4 38 H4 L8 34 L10 37 L8 44 L12 61 Q0 64 -12 61 L-8 44 L-10 37Z',leather);
   line('M-6 42 H6 V49 H-6Z M-9 59 H9','#edb66c',1.2);
   line('M-10 51 H10',ink,4);
   path('M-8 50 H2 V58 H-8Z','#c9813a');dot(-3,53,1.5,gold);
   line('M6 56 L8 46',steel,2);line('M5 48 H10',gold,2);
  }
 }
 if(slot==='hand'){
  if(back)c.scale(-1,1);
  const hand=side?6:12;
  c.translate(hand,53);
  if(d.hand==='wizard'){
   if(side)c.rotate(.32);
   line('M-1 15 L3 -24 L0 -30 M3 -24 L8 -29',ink,4.5);
   line('M-1 15 L3 -24 L0 -30 M3 -24 L8 -29','#ba814e',2.1);
   dot(4,-31,7,'#88f4ee33','#94fff433');
   path('M4 -38 L9 -31 L4 -25 L-1 -31Z','#51cfcf');line('M2 -31 L4 -35','#ebffff',2);
   line('M0 -8 L4 -8',gold,2);
  }else if(d.hand==='warrior'){
   path('M-8 -10 Q1 -14 10 -10 L9 2 Q7 10 1 13 Q-6 10 -7 2Z',gold);
   path('M-5 -8 Q1 -10 7 -8 L6 2 L1 9 L-4 2Z','#883c33');
   line('M1 -7 V6 M-3 -2 H5',gold,1.6);dot(1,-2,3,steel);
  }else if(d.hand==='crafter'){
   c.rotate(.36);line('M0 6 V-15',ink,5);line('M0 6 V-15','#e1a562',2.5);
   path('M-7 -19 H7 V-10 H-7Z','#8f5331');line('M-5 -17 H5','#edb66c',2);
   line('M-5 -18 V-11 M5 -18 V-11','#58483c',2);
  }
 }
 c.restore();
}

export function portraitStyle(avatar:SVGSVGElement,rig:string,d:Dress,busy:boolean){
 if(d.head==='plain'&&d.coat==='plain'&&(d.hand==='plain'||busy))return;
 const canvas=document.createElement('canvas');canvas.width=160;canvas.height=208;
 const c=canvas.getContext('2d')!;
 c.scale(2,2);c.translate(40,24);
 paintStyle(c,rig,'south',d,'coat');paintStyle(c,rig,'south',d,'head');
 if(!busy)paintStyle(c,rig,'south',d,'hand');
 const image=document.createElementNS('http://www.w3.org/2000/svg','image');
 image.setAttribute('href',canvas.toDataURL());
 image.setAttribute('x','-8');image.setAttribute('y','-24');
 image.setAttribute('width','80');image.setAttribute('height','104');
 image.dataset.outfitLayer='town-clothes';avatar.append(image);
 avatar.setAttribute('viewBox','0 -18 64 98');
}
