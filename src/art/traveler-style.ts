import {DYES,dyeOf,RARE_DYES} from '../game/dye-tub.ts';
import type {Dress,SLOTS} from '../game/traveler-style.ts';
import type {Facing} from './kit.ts';
import {KERCHIEF_RIG_WIDTH} from './field-kerchief.ts';
import {residentArt} from './variety.ts';

// The grip stays fixed on the sleeve as carried objects swing around it.
export function grip(rig:string,facing:Facing){
 const sign=facing==='north'||facing==='west'?-1:1;
 const reach=facing==='east'||facing==='west'?6:12;
 return {reach,x:sign*reach*KERCHIEF_RIG_WIDTH[residentArt(rig)],y:53,sign};
}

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
 const metal=d[slot]==='warrior'||d[slot]==='smith'||slot==='hand';
 const half=slot==='hand'?10:15;
 const sun=facing==='west'||(back&&slot==='hand')?-1:1;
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
  if(d.head==='angler'){
   path('M-14 12 Q-14 -4 2 -3 Q14 -2 14 10 L20 14 Q9 18 -4 16 L-20 20Z',mid??'#dba038');
   line('M-12 10 Q1 5 13 10',dark??'#835833',3.3);
   line('M-16 16 Q1 10 16 14 M-9 4 Q-6 0 0 0',light??'#fff1a3',1.8);
   dot(-9,10,2.4,'#dc5c38');
  }else if(d.head==='ranger'){
   path('M-15 16 Q-18 0 3 -4 L16 7 L10 13 Q-4 8 -15 16Z',mid??'#416447');
   path('M-16 9 Q-7 13 16 6 L14 13 Q0 17 -15 16Z',dark??'#203d37');
   path('M-11 10 Q-23 0 -16 -14 Q-7 -8 -11 10Z',light??'#d89745');
   line('M-10 10 L-16 -9 M-15 -5 L-12 -7 M-14 0 L-18 -3','#fff2b8',1.2);
   dot(-10,11,2.4,gold);
  }else if(d.head==='smith'){
   path('M-14 21 L-14 8 Q-12 -1 0 -1 Q14 -2 14 10 V22 L10 20 L9 13 H-10 L-10 22Z',dark??'#484252');
   path('M-13 11 L-11 -5 H12 L14 11Z',mid??'#6a7585');
   line('M-10 -3 H10 M-10 8 H11',light??steel,2);
   if(!back)path('M-9 0 H10 V5 H-9Z','#ef9746');
   for(const x of [-13,13])dot(x,12,2.5,'#d38543');
  }else if(d.head==='carpenter'){
   path('M-14 12 Q-16 1 -7 0 L9 -1 Q14 2 14 11Z',mid??'#3d7280');
   line('M-10 5 L9 3 M-3 1 L-2 9',light??'#8dd2cf');
   path(back?'M-14 10 H14 V14 H-14Z':side?'M-14 10 H17 L22 14 L7 15 H-14Z':'M-14 11 Q1 7 14 11 L13 15 Q0 12 -14 15Z',dark??'#294556');
   line('M-12 17 L-16 0','#f5be48',3);line('M-16 0 L-16 -3','#ce5145',2);
  }else if(d.head==='sage'){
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
  if(d.coat==='angler'){
   path('M-11 34 Q0 39 11 34 L15 52 L8 54 L6 45 H-6 L-8 54 L-15 52Z',mid??'#e3a240');
   path('M-8 41 H8 L11 63 L3 65 L0 56 L-3 65 L-11 63Z',dark??'#284e50');
   line(back?'M-8 35 L7 50 M8 35 L-7 50':'M-7 35 V43 M7 35 V43',leather,3);
   if(!back){
    line('M-6 45 H6 V51 H-6Z',light??'#a4cbc0');
    for(const x of [-7,7])dot(x,41,1.5,gold);
   }
   line('M-10 60 H-4 M4 60 H10',light??'#a4cbc0',2);
  }else if(d.coat==='ranger'){
   path('M-12 34 L9 33 L13 43 L17 60 L5 58 L-4 66 L-15 62Z',dark??'#203e35');
   path('M-12 34 Q-2 39 11 33 L16 45 L-8 56 L-16 46Z',mid??'#467347');
   line('M-13 45 L-7 52 L13 44 M-11 60 L-5 62 L3 56',light??'#c5d572',1.8);
   line('M-8 34 L6 52',leather,4);line('M-9 35 L5 52','#d99551');
   path('M2 49 H12 V57 L8 59 H2Z','#a55331');dot(7,52,1.5,gold);
   if(!back)dot(-4,40,2.1,gold);
  }else if(d.coat==='smith'){
   path('M-12 34 L0 39 L11 34 L15 48 L9 50 L12 63 H-12 L-9 50 L-15 48Z',dark??'#423c42');
   path('M-7 35 L0 38 L7 35 L8 44 L12 62 L-11 62 L-8 44Z',mid??'#8a422b');
   line(back?'M-8 35 L8 53 M8 35 L-8 53':'M-6 42 H6 V48 H-6Z',light??'#e49150',2);
   line('M-10 51 H10',ink,4);
   for(const x of [-7,7])for(const y of [38,58])dot(x,y,1.4,gold);
   path('M-3 49 H3 V54 H-3Z',steel);
  }else if(d.coat==='carpenter'){
   path('M-12 34 Q0 37 12 34 L15 48 L9 47 L12 59 Q0 64 -12 59 L-9 46 L-15 48Z',mid??'#347083');
   for(const x of [-6,-2,2,6])line('M'+x+' 37v21',light??'#bce5d9',1.2);
   line('M-11 50 H11',dark??leather,4);
   path('M-10 48 H1 L-1 58 H-10Z','#b86c30');
   line('M-8 51 L-9 42 M-5 51 L-4 44',gold,2);
   dot(-4,54,1.6,gold);
  }else if(back&&d.coat==='crafter'){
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
  const anchor=grip(rig,facing);
  c.translate(anchor.reach,anchor.y);
  // Leave a clear outline on the broadest rig, including the float.
  if(!side)c.scale(.89,1);
  if(d.hand==='angler'){
   line('M-2 8 Q12 -38 20 -35',ink,3.5);
   line('M-2 8 Q12 -38 20 -35','#deb479',1.6);
   line('M20 -35 L22 -8','#ebfbd9',1);
   dot(22,-6,2.5,'#ed6249');line('M20 -6 H24','#fff5cc',1.3);
   dot(1,-3,3,gold);dot(1,-3,1,leather);
   line('M6 -14 L8 -13 M11 -25 L13 -24',navy,1.4);
  }else if(d.hand==='ranger'){
   dot(5,7,13,'#ffbe3e1c','#ffbe3e08');
   dot(5,7,9,'#ffcb4830','#ffca5212');
   line('M0 0 Q5 -10 10 0',ink,2);
   line('M1 -1 Q4 -7 7 -3',gold,1);
   path('M-2 3 L5 -2 L12 3 L10 14 H0Z','#a76232');
   path('M1 4 H9 L8 11 H2Z','#ffce55');
   line('M0 3 H10 M0 13 H10',gold,1.3);
   path('M3 9 Q3 7 6 5 Q9 11 5 11 Q3 11 3 9Z','#fffde0',ink,0);
   line('M8 5 V10','#c4662d',1);
  }else if(d.hand==='smith'){
   line('M-3 6 L11 -13 L9 -18 M3 6 L6 -13 L13 -17',ink,4);
   line('M-3 6 L11 -13 L9 -18 M3 6 L6 -13 L13 -17',steel,1.8);
   path('M7 -18 L11 -23 L16 -19 L13 -15Z','#ef7840');
   line('M9 -18 L11 -21 L13 -19','#fff6a3',1.6);
   dot(4,-5,2,gold);
  }else if(d.hand==='carpenter'){
   line('M0 5 L5 -13 H17',ink,6);
   line('M0 5 L5 -13 H17','#e9a448',3.5);
   line('M8 -14 V-12 M12 -14 V-12 M1 -4 H4 M2 -8 H5',ink,1);
   line('M6 -14 H15','#fff1a6',1);
   dot(5,-13,2,gold);
  }else if(d.hand==='sage'){
   line('M-1 15 L5 -24 C5 -39 19 -31 12 -25',ink,5);
   line('M-1 15 L5 -24 C5 -39 19 -31 12 -25','#c39158',2.4);
   path('M5 -19 Q15 -21 15 -14 Q8 -12 5 -19Z','#a1d463');
   line('M6 -18 L12 -16','#37623b',1);
   dot(9,-26,2.6,'#e56543');
  }else if(d.hand==='tide'){
   dot(7,-25,10,'#6ffff927','#50fff609');
   line('M0 9 L7 -22',ink,5);line('M0 9 L7 -22',gold,2.3);
   path('M7 -17 L0 -24 L4 -30 L7 -24 L13 -28 L14 -22Z','#2b8398');
   dot(7,-25,4,'#81efeb');
   line('M5 -25 L7 -27 L9 -25','#faffec',1.6);
   line('M3 -13 L7 -12 M2 -10 L6 -9',navy,1.4);
  }else if(d.hand==='wizard'){
   if(side)c.rotate(.32);
   line('M-1 15 L3 -24 L0 -30 M3 -24 L8 -29',ink,4.5);
   line('M-1 15 L3 -24 L0 -30 M3 -24 L8 -29','#ba814e',2.1);
   dot(4,-31,7,'#88f4ee33','#94fff433');
   path('M4 -38 L9 -31 L4 -25 L-1 -31Z','#51cfcf');line('M2 -31 L4 -35','#ebffff',2);
   path('M4 -37 L8 -31 L4 -26 L5 -31Z','#326687',ink,0);
   line('M0 -8 L4 -8 M1 -12 L4 -12',gold,2);
  }else if(d.hand==='warrior'){
   path('M-8 -10 Q1 -14 10 -10 L9 2 Q7 10 1 13 Q-6 10 -7 2Z',gold);
   path('M-5 -8 Q1 -10 7 -8 L6 2 L1 9 L-4 2Z','#883c33');
   line('M-6 -9 Q0 -12 8 -9','#fff4bc',1.3);
   line('M1 -7 V6 M-3 -2 H5',gold,1.6);dot(1,-2,3,steel);
  }else if(d.hand==='crafter'){
   c.rotate(.36);line('M0 6 V-15',ink,5);line('M0 6 V-15','#e1a562',2.5);
   path('M-7 -19 H7 V-10 H-7Z','#8f5331');line('M-5 -17 H5','#edb66c',2);
   path('M-6 -19 L-3 -22 H9 L7 -19Z','#c78c50',ink,1);
   path('M7 -19 L9 -22 V-13 L7 -10Z','#693a26',ink,1);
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
