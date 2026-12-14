import {DYES,dyeOf,RARE_DYES} from '../game/dye-tub.ts';
import type {Dress,SLOTS} from '../game/traveler-style.ts';
import type {Facing} from './kit.ts';
import {KERCHIEF_RIG_WIDTH} from './field-kerchief.ts';
import {residentArt} from './variety.ts';

// Native resident coordinates, relative to the vertical centerline. The
// extended artboard leaves twenty-four pixels above the hair for tall hats.
export function paintStyle(c:CanvasRenderingContext2D,rig:string,facing:Facing,d:Dress,slot:typeof SLOTS[number]){
 const ink='#292533',gold='#ffce6f',steel='#bdcfda',navy='#282952',leather='#84432b';
 const dye=slot==='hand'?undefined:dyeOf(d,slot);
 const palette=dye?DYES[dye]:undefined;
 const dark=palette?.[1],mid=palette?.[2],light=palette?.[3];
 const side=facing==='east'||facing==='west',back=facing==='north';
 c.save();c.lineJoin='round';c.lineCap='round';
 c.scale((facing==='west'?-1:1)*KERCHIEF_RIG_WIDTH[residentArt(rig)],1);
 // Paint only inside each panel, including in the fitting mirror where
 // the resident and other garments already share this canvas.
 const metal=d[slot]==='warrior'||slot==='hand';
 const half=slot==='hand'?10:15;
 const sun=facing==='west'?-1:1;
 const glaze=c.createLinearGradient(-half*sun,0,half*sun,metal?2:6);
 glaze.addColorStop(0,metal?'#fff3bf25':'#fff2c30a');
 glaze.addColorStop(metal ? .24 : .28,metal?'#fff7d583':'#ffe9b946');
 glaze.addColorStop(.5,'#e7e5d500');
 glaze.addColorStop(.84,'#16152f47');
 glaze.addColorStop(1,'#12132c83');
 function path(shape:string,color:string,edge=ink,w=1.6){
  const p=new Path2D(shape);c.fillStyle=color;c.fill(p);
  c.fillStyle=glaze;c.fill(p);
  if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p);}
 }
 function line(shape:string,color:string,w=1.5){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(shape));
 }
 function dot(x:number,y:number,r:number,color:string,border=ink){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=1.2;c.strokeStyle=border;c.stroke();
  if(r>=2&&color.length===7){
   c.beginPath();c.arc(x-r*.31*sun,y-r*.35,r*.34,0,Math.PI*2);c.fillStyle='#fff7ccca';c.fill();
  }
 }
 if(slot==='head'){
  if(d.head==='sage'){
   path('M-16 24 Q-18 2 -4 -3 L-1 -7 Q15 -1 16 16 L16 30 L10 34 L9 17 Q0 8 -10 18 L-10 35 L-17 29Z',mid??'#477457');
   line('M-13 29 Q-14 10 -2 11 Q12 11 13 28',light??'#bbd786',2);
   line('M-12 8 Q-9 1 -3 0 M-10 7 L-5 5','#f6edb97a',1.3);
   if(back)path('M-11 14 L0 30 L11 14 Q0 9 -11 14',dark??'#204530');
   else dot(-11,21,2.1,gold);
  }else if(d.head==='tide'){
   path('M-13 10 L-10 0 Q0 -4 9 0 L13 10Z',mid??'#2b728f');
   path('M-23 7 Q-16 13 0 8 Q18 5 23 1 Q23 15 2 16 Q-22 18 -23 7Z',dark??'#133d5b');
   line('M-21 10 Q0 19 21 5',light??'#83f2e4',2);
   path('M-9 9 Q-23 -3 -14 -13 Q-8 -9 -9 9Z',light??'#a8e8de');
   line('M-10 10 L-14 -9',gold,1.2);dot(-9,10,3,'#fff3ca');
  }else if(d.head==='wizard'){
   path('M-14 11 Q-8 0 -8 -8 L-16 -5 Q-10 -17 0 -14 Q9 -12 13 11Z',dark??navy);
   path('M-6 -10 Q3 -14 9 9 L1 7Z',light??'#5458a4',ink,0);
   path('M-13 5 Q0 8 12 5 L14 11 H-14Z',mid??'#86455d');
   path('M-22 13 Q-14 8 0 9 Q17 8 22 13 Q16 18 0 16 Q-16 18 -22 13Z',mid??'#46427d');
   line('M-19 13 Q0 18 19 13',gold,1.3);
   if(!back){c.save();if(side)c.translate(9,0);path('M0 3 L4 9 L0 14 L-4 9Z',gold);dot(0,9,1.7,'#98fff3',navy);c.restore();}
   line('M-5 -7 L-3 -5 M4 0 L5 2 M-16 12 L-10 11','#ffe39a',1.3);
   dot(-14,-6,1.8,gold);
  }else if(d.head==='warrior'){
   path('M-9 3 Q-7 -10 4 -9 L9 -6 Q0 -5 2 4Z',mid??'#a43434');
   line('M-6 0 Q-5 -6 4 -7',light??'#fa8052',2);
   path('M-14 17 Q-15 0 0 0 Q15 0 14 17 L10 26 L8 16 H-8 L-11 26Z','#5e7486');
   path('M-11 10 Q-8 0 0 2 L-2 11Z',steel,ink,0);
   path('M-14 12 Q0 9 14 12 L14 16 Q0 14 -14 16Z',gold);
   if(!back){const offset=side?10:0;c.save();c.translate(offset,0);path('M-2 3 L2 3 L2 19 L0 21 L-2 18Z',steel);c.restore();}
   if(back){
    path('M-13 16 Q0 13 13 16 L11 26 Q0 29 -11 26Z','#5e7486');
    line('M-11 19 Q0 17 11 19 M-10 23 Q0 21 10 23',steel);
   }
  }else if(d.head==='crafter'){
   path('M-13 12 Q-16 1 -5 0 Q10 -4 13 10 L16 13 H-13Z',mid??'#ae6034');
   line('M-10 5 Q-7 1 -1 2 M3 2 L6 3','#ffe8b593',1.5);
   line('M-12 11 Q0 8 13 10',ink,5);
   line('M-12 10 Q0 7 13 9',light??'#e9aa58',2);
   if(!back)for(const x of side?[8]:[-5,5]){
    dot(x,10,4.8,'#ca7939');dot(x,10,3.3,'#30696d');line('M'+(x-1.6)+' 10 l2 -2','#aafff0',1.4);
   }
  }
 }
 if(slot==='coat'){
  if(side)c.scale(.79,1);
  if(back&&d.coat==='crafter'){
   line('M-7 34 L8 52 M7 34 L-8 52',mid??leather,4);
   line('M-7 33 L8 51 M7 33 L-8 51',light??'#edb66c',1);
   path('M-10 49 H10 L11 54 H-11Z',mid??leather);
   path('M0 51 Q-10 44 -5 54 L-7 60 L0 54 L6 59 L4 54 Q9 46 0 51Z',light??'#edb66c');
  }else if(back&&d.coat!=='plain'){
   const tide=d.coat==='tide',sage=d.coat==='sage',armor=d.coat==='warrior';
   const edge=light??(tide?'#91e7dc':sage?'#c6dc83':gold);
   path('M-11 34 Q0 30 11 34 Q9 46 16 63 Q0 70 -16 63 Q-9 46 -11 34Z',
    mid??(tide?'#246580':sage?'#507748':armor?'#a43434':'#494588'));
   line('M-6 44 L-10 60 M6 44 L10 60 M0 49 L-2 62','#15183654',2.5);
   line(tide?'M-13 61 Q-10 58 -5 62 T5 62 T13 61':'M-13 61 Q0 66 13 61',edge,1.7);
   path('M-12 34 Q0 30 12 34 L0 46Z',dark??(sage?'#284b3b':armor?'#566578':navy));
   line('M-8 36 L0 43 L8 36',edge,1.5);
  }else if(d.coat==='sage'){
   path('M-10 33 L10 33 L8 48 L12 65 L4 67 L0 54 L-5 67 L-12 64 L-8 49Z',dark??'#284b3b');
   path('M-10 33 Q0 37 10 33 L16 47 L-2 54 L-15 44Z',mid??'#507748');
   line('M-13 43 L-2 51 L13 46 M-9 61 L-6 63 M6 63 L9 61',light??'#c6dc83',2);
   line('M-8 36 L4 53',leather,3);
   line('M-9 37 L1 51','#ffeaa4a6',1);
   line('M5 56 L7 61 M-7 56 L-8 60','#fff3b05c',1.5);
   dot(3,43,2.3,gold);
  }else if(d.coat==='tide'){
   path('M-10 32 Q0 38 10 32 L9 48 Q13 62 19 67 Q0 72 -19 67 Q-12 59 -9 48Z',mid??'#246580');
   path('M-7 34 L6 39 L-9 64 L13 61 L17 67 Q0 71 -17 67 L-8 48Z',dark??'#17354f');
   line('M-15 65 Q-10 60 -5 65 T5 65 T15 65 M-11 35 Q0 47 11 35',light??'#91e7dc',2);
   line('M4 51 Q6 59 10 61 M-5 52 L-9 60','#e0ffff6e',1.4);
   line('M-8 49 L8 47',gold,3);dot(0,48,2.4,'#fff1c9');
  }else if(d.coat==='wizard'){
   path('M-9 33 Q0 36 9 33 L11 48 L15 65 Q0 69 -15 65 L-11 48Z',dark??navy);
   path('M-6 35 L3 41 L0 65 L-11 64Z',mid??'#494588',ink,0);
   line('M-8 53 L-10 60 M6 53 L9 60 M-2 53 L-3 61','#1518368c',2);
   line('M-13 62 Q0 66 13 62 M-6 35 L2 42 L1 64',gold,1.6);
   path('M-11 32 L0 38 L11 32 L12 37 L0 44 L-12 37Z',light??'#7063a7');
   dot(0,41,2.5,'#8fffee');line('M-10 50 H10','#986050',3);
  }else if(d.coat==='warrior'){
   path('M-11 33 L0 36 L11 33 L10 51 L12 58 L0 61 L-12 58 L-10 51Z',dark??'#566578');
   path('M-9 35 L0 38 L8 35 L8 45 L0 50 L-8 45Z',steel);
   line('M-6 38 L-6 43 L-2 45 M3 40 L6 39','#fff8d7',1.6);
   line('M0 38 V48 M-8 45 L0 50 L8 45','#627d92',2);
   for(const k of [-1,1]){
    c.save();c.scale(k,1);
    path('M7 35 Q15 30 17 41 L10 44 L6 39Z',mid??'#738da0');
    line('M8 36 Q13 34 15 39',steel,2);dot(12,40,1.4,gold);c.restore();
   }
   line('M-10 53 H10',leather,4);path('M-3 51 H3 V55 H-3Z',gold);
  }else if(d.coat==='crafter'){
   path('M-8 34 L-4 38 H4 L8 34 L10 37 L8 44 L12 61 Q0 64 -12 61 L-8 44 L-10 37Z',mid??leather);
   line('M-6 42 H6 V49 H-6Z M-9 59 H9',light??'#edb66c',1.2);
   line('M-9 54 L-9 58 M7 55 L8 59 M-4 40 H2','#ffe3ad88',1.2);
   line('M-10 51 H10',ink,4);
   path('M-8 50 H2 V58 H-8Z','#c9813a');dot(-3,53,1.5,gold);
   line('M6 56 L8 46',steel,2);line('M5 48 H10',gold,2);
  }
 }
 if(dye&&Object.hasOwn(RARE_DYES,dye)&&light){
  // The woven glint distinguishes earned trim even on similar fabric colors.
  const y=slot==='head'?10:55;
  for(const x of [-7,7]){
   c.save();c.translate(x,y);
   path('M0 -3 L1 -1 L3 0 L1 1 L0 3 L-1 1 L-3 0 L-1 -1Z',light,ink,.8);
   c.restore();
  }
 }
 if(slot==='hand'){
  if(back)c.scale(-1,1);
  const hand=side?6:12;
  c.translate(hand,53);
  if(d.hand==='sage'){
   line('M-1 15 L5 -24 C5 -39 19 -31 12 -25',ink,5);
   line('M-1 15 L5 -24 C5 -39 19 -31 12 -25','#c39158',2.4);
   path('M5 -19 Q15 -21 15 -14 Q8 -12 5 -19Z','#a1d463');
  }else if(d.hand==='tide'){
   line('M0 9 L7 -22',ink,5);line('M0 9 L7 -22',gold,2.3);
   path('M7 -17 L0 -24 L4 -30 L7 -24 L13 -28 L14 -22Z','#2b8398');
   dot(7,-25,4,'#e3fffe');
  }else if(d.hand==='wizard'){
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
 image.dataset.outfitLayer='town-clothes';
 const armor=avatar.querySelector('[data-outfit-layer="armor"]');
 if(armor)avatar.insertBefore(image,armor);else avatar.append(image);
 avatar.setAttribute('viewBox','0 -18 64 98');
}
