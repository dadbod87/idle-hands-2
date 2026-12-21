import {fishMark,shoals} from './angling.ts';
import {stall} from './market-ui.ts';
import {owl} from './field-notes.ts';
import {sapling} from './moss-art.ts';
import {banner} from './guild.ts';
import {vessel} from './procession.ts';
import {pane} from './glass.ts';
import {points,links} from './geography.ts';
import {colors,rand,type State} from './coast.ts';

const ink='#343c37';
const g=(x:number,y:number,content:string,scale=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`;
const path=(d:string,fill:string,stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line=(d:string,c:string,w=2)=>path(d,'none',c,w);
const ellipse=(x:number,y:number,rx:number,ry:number,c:string)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const rect=(x:number,y:number,w:number,h:number,c:string,r=1,stroke='none',width=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`;
const use=(id:string,x:number,y:number,s=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
const many=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shadow=(w:number)=>ellipse(7,1,w,Math.round(w*.24),'#244c4038');
const cliff='M-40 -60H1475V198L1390 216 1362 255 1395 332 1330 378 1295 465 1258 513 1287 603 1234 657 1165 682 1101 685 1049 655 992 686 923 670 858 716 804 699 743 711 684 689 615 699 565 674 478 670 438 642 366 663 291 632 219 644 150 603 167 537 119 498 147 411 78 389-42 407Z';
const inlet='M-40 255Q116 273 106 165T360 80Q512 66 452 199T566 272Q628 265 664 230L678 243Q623 306 530 293T428 180Q476 83 377 98T134 176Q143 322-40 279Z';
function crown(index:number){
 const [dark,mid,light,glint]=[['#375c46','#537b48','#82a553','#bdd271'],['#355e55','#497e5e','#76a557','#b5c963'],['#734e3c','#ab643c','#d88a42','#f5bd5c'],['#535c37','#879546','#b7b94d','#e4d773']][index];
 const rng=rand(index+686);
 return shadow(41)+path('M-19 1Q-5-6-8-33L-23-51-20-55-6-43-3-71H6L7-47 19-60 23-55 7-35Q4-9 17 1L6-2 2 3-5-2Z','#845639',ink,2.6)+line('M-4-7L-3-27M4-6L1-22','#d69a56')+
 path('M-43-47Q-56-62-45-70Q-50-88-32-91Q-28-107-9-102Q1-117 16-103Q34-106 35-91Q49-89 44-72Q60-57 42-48Q42-30 25-32Q18-17 1-27Q-15-18-26-32Q-46-27-43-47Z',dark,'#294739',2.5)+
 many(17,i=>{
  const theta=i*2.399,r=Math.sqrt(i)*8.4;
  const x=Math.round(r*Math.sin(theta)),y=Math.round(r*.91*Math.cos(theta))-67;
  return g(x,y,path('M-16 4Q-23-6-13-9Q-9-18 0-13Q10-17 13-8Q24-2 15 6Q14 14 6 11Q-1 18-8 11Q-16 15-16 4Z',y> -50?dark:mid)+path('M-15 2Q-18-6-10-7Q-5-16 1-10Q12-13 13-4Q6-6 4 2Q-3-2-6 4Q-11 0-15 2Z',y>-48?mid:light)+path('M-10-3q-1-7 6-5q-1 5-6 5M0-6q3-6 8-3q-2 4-8 3',glint),.85+rng()*.24);
 })+(index===0?many(9,i=>g(-30+(i*17%62),-82+(i*29%46),ellipse(0,0,4,4,'#bd472a')+ellipse(-1,-1,1.5,1.5,'#ffcb64')+line('M0-4l2-3',ink,1.5))):'');
}
function fir(){
 return shadow(29)+rect(-5,-37,10,37,'#775339',1,ink)+many(4,i=>{
  const n=37-i*5;
  return g(0,-16-i*24,path(`M${-n} 0Q-17-12 0-53Q13-17 ${n} 0L19-2 26 6 8 4 0 10-16 5-25 6-17-1Z`,'#2f5948','#294737')+path(`M${-n+4}-2L0-49 19-10 3-16 6-7-5-10-15 0-13-8Z`,i>1?'#659853':'#4f8360')+line('M-11-22l10-19M-2-30l6 8','#a8be68'));
 });
}
function roof(w:number,h:number,c:string,light:string){
 const pitch=(y:number)=>w+(h-y)*.21;
 return path(`M${-w} 0L${-pitch(0)} ${h}H${pitch(0)}L${w} 0Z`,c,ink,3)+
 many(6,i=>{const y=i*h/6,r=w+y*.21;
 return line(`M${-r} ${y}h${2*r}`,light,2)+line(`M${-r} ${y+3}h${2*r}`,'#2927324a',2)+many(10,j=>line(`M${Math.round(-r+(j+.45+(i%2)*.35)*r/5)} ${y}v${h/6}`,'#32262144',1.3))})+rect(-w-4,-4,2*w+8,7,light,3,ink)+rect(-pitch(0)-3,h-2,pitch(0)*2+6,7,'#815332',2,ink);
}
const windowPane=(x:number,y:number)=>g(x,y,rect(-14,-20,28,35,'#633f30',4,ink)+rect(-10,-16,20,26,'url(#pane)',2,ink)+line('M0-15V9M-9-3H9','#f0cf95',2.6)+rect(-17,12,34,5,'#c48f51',1,ink));
const flag=(x:number,y:number,c:string)=>g(x,y,line('M0 0v-79',ink,4)+line('M-1 0v-79','#dab16e',2)+ellipse(0,-81,4,4,'#f3c657')+`<g class="flag">${path('M0-76Q15-82 40-72L31-65 43-55Q16-65 0-55Z',c,ink)}${path('M9-67l6-5 6 5-6 5z','#ffe2a0')}</g>`);
const lantern=(x:number,y:number)=>g(x,y,ellipse(0,0,28,28,'url(#glow)')+rect(-6,-8,12,17,'#ffd46e',3,ink)+path('M-9-8L0-16 9-8Z','#44554b',ink)+line('M0-5V4','#fff8b2',3));
function house(kind:number){
 const [tile,light,plaster,timber]=[['#ad4b31','#e5824e','#ffdfaa','#855336'],['#31575c','#598281','#b9804d','#583d31'],['#315d63','#5a928b','#f3edcf','#437571'],['#97603c','#cc9658','#e4ba77','#71482e']][kind];
 const lodge=kind===1,shop=kind===3,w=shop?71:lodge?91:79;
 const center=path('M-24 2V-52Q0-82 24-52V2Z','#6d4533',ink,3)+path('M-17 0V-47Q0-68 17-47V0Z',kind===0?'#447168':'#955435',ink)+
 line('M-11-35V-4M-4-35V-4M4-35V-4M11-35V-4','#372e2b69')+ellipse(0,-41,8,8,'#f6c36b')+ellipse(10,-17,2.6,2.6,'#ffd980');
 const gable=path('M-36-57V-92L0-130 36-92V-57Z',plaster,ink,3)+line('M-45-86L0-136 45-86',ink,12)+line('M-45-88L0-138 45-88',light,7)+line('M-34-60H34',timber,6)+windowPane(0,-85);
 return shadow(w+25)+rect(-w-6,-14,2*w+12,16,'#9a8a70',2,ink)+rect(-w,-85,2*w,73,plaster,2,ink,3)+
 many(8,i=>line(`M${-w} ${-79+i*8}h${2*w}`,'#5c3b302e',1.5))+
 [-w+4,-w/2+10,w/2-10,w-4].map(x=>rect(x-3,-79,7,67,timber,1,ink,1.5)).join('')+
 rect(-w-3,-73,2*w+6,12,'#32212749')+rect(-29,-7,58,8,'#947b55',1,ink)+rect(-35,0,70,8,'#c7a575',2,ink)+
 windowPane(-w*.67,-39)+windowPane(w*.67,-39)+center+
 rect(w-36,-145,22,56,'#af805e',2,ink)+rect(w-40,-149,30,10,'#cda079',1,ink)+
 g(0,-128,roof(w-3,58,tile,light))+
 (shop?many(9,i=>g(-73+i*16,-68,path('M0 0h16l2 18q-10 14-18 0Z',i%2?'#2e7971':'#f7d38b',ink,1.6)))+rect(-62,-22,124,23,'#9c5c36',2,ink)+line('M-62-23H62','#e2ae65',5)+lantern(-36,-35)+lantern(35,-35):gable)+
 (lodge?rect(-98,-15,196,13,'#ab7849',2,ink)+many(6,i=>rect(-90+(i<3?i*21:80+i*20-15),-39,6,26,timber,1,ink)):'')+
 lantern(-29,-46)+(kind===2?flag(-59,-124,'#c75434'):'');
}
function definitions(){
 return `<defs>
 <linearGradient id="sea" x2="0.23" y2="1"><stop stop-color="#80c4ad"/><stop offset=".63" stop-color="#52a799"/><stop offset="1" stop-color="#246976"/></linearGradient>
 <linearGradient id="grass" x2=".25" y2="1"><stop stop-color="#779d61"/><stop offset=".5" stop-color="#abc36e"/><stop offset="1" stop-color="#dfca80"/></linearGradient>
 <linearGradient id="pane" x2="0" y2="1"><stop stop-color="#b86d39"/><stop offset="1" stop-color="#ffe68f"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#fff5a6" stop-opacity=".85"/><stop offset="1" stop-color="#ffae32" stop-opacity="0"/></radialGradient>
 <clipPath id="island"><path d="${cliff}"/></clipPath>
 ${[0,1,2,3].map(i=>`<g id="tree${i}">${crown(i)}</g><g id="house${i}">${house(i)}</g>`).join('')}
 <g id="fir">${fir()}</g>
 <g id="bush">${shadow(21)+ellipse(-8,-7,12,10,'#477544')+ellipse(7,-6,12,10,'#5a873d')+ellipse(0,-14,11,10,'#86a849')+path('M-8-3q-9-9 0-12q6 7 0 12M2-7q0-12 11-10Q14-9 2-7','#acca59')}</g>
 <g id="stone">${shadow(18)+path('M-16 0l3-11 11-7 14 4 6 11-8 6-18 1Z','#877868','#605b4c')+path('M-13-9L0-16 12-13 6-6-6-4Z','#c3b996')}</g>
 <g id="flower">${line('M0 0l-1-10M0-3l5-4','#507445',2)+ellipse(-1,-10,4,4,'currentColor')+ellipse(-1,-10,1.8,1.8,'#77462a')}</g>
 <g id="wave">${line('M0 0q10 5 20 0t21 0m8 2h7','#d4f6d48c',2.5)}</g>
 </defs>`;
}
function water(){
 const roll=rand(82);
 return rect(0,0,1440,940,'url(#sea)')+
 many(200,i=>g(roll()*1440,roll()*940,ellipse(0,0,30+roll()*92,5+roll()*12,i%2?'#183f6410':'#c4fbcc13')))+
 '<g class="ripples">'+many(185,()=>use('wave',roll()*1440,roll()*940,.3+roll()))+'</g>'+
 path(cliff,'#9ed6b8','#d0f0cd',51)+path(cliff,'#a6885e','#6bb3a3',38)+
 g(0,14,path(cliff,'#866952','#635749',3))+g(0,7,path(cliff,'#b6935e','#cbac6b',3))+
 path(cliff,'url(#grass)','#f4d994',11);
}
function garden(){
 const r=rand(65);
 const loop=links.filter(([a])=>a!==1).map(([a,b])=>'M'+points[a].join(' ')+'L'+points[b].join(' ')).join('');
 return '<g clip-path="url(#island)">'+
 many(185,i=>ellipse(Math.round(r()*1440),Math.round(r()*730),35+r()*110,12+r()*37,i%2?'#59895417':'#faffbb17'))+
 many(480,()=>g(r()*1440,r()*690,path('M-4 0l-3-6 5 4 1-7 2 6 4-1-3 4Z','#44693c55'),.45+r()))+
 path(inlet,'#58988a','#e7d797',15)+path(inlet,'#72b2a1','#38766d',3)+
 line('M50 278Q120 279 118 185M310 101Q457 52 459 139M444 224Q453 300 579 275','#a0dcca',4)+
 ellipse(867,239,77,31,'#ddcc8e')+ellipse(868,238,72,28,'#39776c')+ellipse(870,241,70,25,'#78b49a')+use('wave',832,239,.75)+
 line(loop,'#9d9659',49)+line(loop,'#dcc083',43)+line(loop,'#ead09a',32)+
 links.map(([a,b])=>{
  if(a===1)return '';
  const [x,y]=points[a],[u,v]=points[b];
  return many(27,()=>{const t=r();return g(x+(u-x)*t+r()*20-10,y+(v-y)*t+r()*24-12,rect(0,0,3+r()*7,2+r()*3,'#87684535',2),1,r()*60-30);});
 }).join('')+'</g>'+
 many(37,i=>{const x=30+(i*137)%1410;return use(i%3?'fir':'tree1',x,43+r()*63,.63+r()*.65);})+
 [[215,305],[502,273],[529,339],[824,368],[844,410],[250,542],[1201,510],[968,184],[460,580],[715,606],[1170,178],[990,566]].map(([x,y],i)=>g(x,y,
 many(8,j=>use('bush',j*10-36,r()*15,.4+.4*r()))+`<g color="${['#ffdf72','#fff6d5','#ed8259'][i%3]}">`+many(23,()=>use('flower',r()*94-45,r()*25,.52+r()*.75))+'</g>')).join('')+
 [[139,340,1],[174,305,0],[216,377,0],[170,459,1],[215,512,3],[247,583,1],[397,320,0],[442,344,0],[466,436,3],[648,213,4],[692,236,4],[936,226,4],[979,182,1],[1123,240,4],[1289,198,4],[1306,307,4],[1302,366,1],[1244,428,1],[1189,514,3],[815,413,1],[773,398,3],[789,338,4],[518,594,1],[486,621,3],[936,368,3],[677,610,1],[840,605,0],[1048,573,4],[609,128,1],[369,222,0]].map(([x,y,k])=>use(k===4?'fir':'tree'+k,x,y,.67+r()*.4)).join('')+
 [[579,285],[575,271],[489,254],[900,264],[913,232],[810,232],[812,242],[265,207],[269,455],[263,590],[1058,618],[1241,591],[1343,276],[898,656],[443,637],[757,655]].map(([x,y])=>use('stone',x,y,.6+r()*.55)).join('');
}
function fence(x:number,y:number,n:number,angle=0){
 return g(x,y,line(`M0-5h${22*n}M0-15h${22*n}`,'#67523c',6)+line(`M0-6h${22*n}M0-16h${22*n}`,'#efd09a',3)+
 many(n+1,i=>g(i*22,0,path('M-4 0v-19l4-5 4 5V0Z','#e2bd7b','#5a4f39',1.6))),1,angle);
}
function yard(k:number){
 const [x,y]=points[k+3];
 const left=k===0?-123:-118;
 return g(x,y-18,ellipse(4,-4,114,30,'#947f4d38')+fence(left,-82,3,-6)+fence(43,-82,3,7)+
 (k===0?g(-107,-33,many(4,i=>g(0,i*12,rect(-16,-7,32,11,'#9b703b',3)+use('bush',-6,0,.4)+use('bush',7,0,.4)))):k===1?use('fir',-97,-9,.75):use('stone',-98,0,1.2))+
 use('house'+k,0,-10,k===1?.94:1)+estateDetail(k)+
 fence(-110,11,3,5)+fence(44,17,3,-5)+use('bush',-61,9,.8)+use('bush',67,10,.9)+
 many(9,i=>g(i<5?i*8-77:33+i*5,10+i%3*3,'<g color="#fff3ac">'+use('flower',0,0,.81)+'</g>')));
}
function lighthouse(){
 return shadow(72)+ellipse(0,-9,58,18,'#937c58')+path('M-35-12L-21-130H21L35-12Q0 4-35-12Z','#f9e2b2',ink,3)+
 path('M-29-64L-25-100Q0-87 25-100L29-64Q0-51-29-64Z','#b64831')+
 path('M10-128H21L35-12 13-6Z','#704a343a')+rect(-10,-35,20,29,'#415751',7,ink)+rect(-6,-87,12,16,'#f9d163',4,ink)+
 rect(-33,-136,66,11,'#61513f',2,ink)+rect(-20,-169,40,32,'#fee394',3,ink)+line('M-8-169v30M8-169v30','#71543a',3)+
 path('M-29-169L0-196 29-169Z','#b9462d',ink,3)+line('M0-192v-16',ink,3)+ellipse(0,-207,4,4,'#ffcf6b')+
 '<g class="beacon">'+ellipse(0,-153,63,63,'url(#glow)')+'</g>';
}
function vault(){
 return shadow(85)+many(14,i=>use('stone',Math.cos(i)*64,-18-Math.abs(Math.sin(i)*54),1.75))+
 path('M-55 0V-37A55 55 0 0 1 55-37V0Z','#827c67',ink,4)+path('M-38 0V-35A38 38 0 0 1 38-35V0Z','#162f31',ink,4)+
 many(9,i=>g(0,-35,line('M0-39V-56','#4d5045',3),1,-90+i*22.5))+
 path('M-13-92H13L8-68H-8Z','#c89c50',ink)+ellipse(0,-83,4,4,'#8edeca')+
 many(5,i=>line(`M${-24+i*12}-59v${14+(i%2)*10}`,'#465c53',5))+
 path('M-36-2Q-15-19 36-7L44 7H-45Z','#60a89b')+use('wave',-22,0,.8)+lantern(-51,-22)+lantern(51,-22);
}
const post=(x:number,y:number)=>g(x,y,rect(-7,-33,14,40,'#916340',2,ink)+ellipse(0,-34,8,4,'#e0b773')+line('M-7-18H7M-7-11H7','#f8de96',3));
function pier(n:number){
 return g(620,680,rect(-44,0,90,n*12,'#66492f',3,ink)+many(n,i=>rect(-44+(i%2)*2,i*12,88,11,i%3?'#af7c4b':'#c7965c',1,'#70482d',1))+many(3,i=>post(-40,10+i*54)+post(42,10+i*54))+flag(42,116,'#bd5735'));
}
// Paint broken slivers below the waterline, with the sail colors fading
// first. The hull moves independently so its reflection stays in the water.
function reflectedSail(x:number,y:number,size:number){
 return g(x,y,ellipse(4,1,71,10,'#14364d60')+
  '<g class="wake">'+many(10,i=>{
   const v=7+i*6,u=5*Math.sin(i*2.35),w=39-i*3.8;
   return line('M'+u+' '+v+'h-'+w,'#f6d8a0'+(85-i*8).toString(16).padStart(2,'0'),3)+
    line('M'+(u+4)+' '+(v+2)+'h'+w*.84,'#df7852'+(94-i*9).toString(16).padStart(2,'0'),4)+
    line('M'+(u-2)+' '+(v+1)+'h5','#152e4388',3);
  })+line('M-69 2q10 -3 20 0t19 0M28 6q14 3 25 -1t18 0','#aad9ce99',2)+'</g>',size);
}
function skiff(){
 return shadow(56)+path('M-60-7Q-18-34 61-11Q39 26-27 18Z','#6b4734',ink)+path('M-60-7Q-10-42 61-11Q10 12-60-7Z','#c18a52',ink)+
 path('M-43-10Q-7-33 48-12Q10 4-43-10Z','#315b5b',ink)+line('M-15-20v13M12-20v12','#e3b46e',6)+
 line('M0-11V-91',ink,4)+path('M-4-85L-48-26Q-25-19-6-27Z','#f7e8bf',ink)+path('M5-76Q43-47 38-29L6-26Z','#cb6443',ink)+line('M-4-69L-34-27','#dba24f',4);
}
export function scenery(){
 return definitions()+water()+garden()+[0,1,2].map(yard).join('')+
 use('house3',570,413,1.07)+flag(491,401,'#da7541')+
 g(1124,619,lighthouse())+g(1233,244,vault())+
 g(629,712,path('M-45 0L54 8L50 23L59 39L51 57L57 66L52 82L57 104L41 113L23 111L9 115L-45 112Z','#12344362')+
  many(3,i=>line('M-72 '+(i*41+10)+'q10 6 26 1M37 '+(i*41+14)+'q20 5 29 -1','#a0d4bd99',2)))+pier(12)+
 g(338,637,many(6,i=>rect(i*22,-i%2*5,23,19,'#ada688',4,'#635f53'))+post(7,3)+line('M10-18H104','#dce6b2',4))+
 g(795,681,rect(-30,-57,60,41,'#b98b4f',2,ink)+line('M-23-15V1M23-15V1',ink,6)+rect(-21,-49,29,24,'#fae7b5')+line('M-16-43H2M-16-36H-2','#936c40'))+
 reflectedSail(987,824,1.2)+reflectedSail(246,815,.9)+
 '<g class="boat">'+g(987,803,skiff(),1.2,6)+'</g>'+g(246,797,skiff(),.9,-8)+
 many(12,i=>use('stone',1245+i*15,770+Math.sin(i*.32)*35,.5+(i%5)*.16))+
 many(10,i=>use('stone',i*17,520-Math.sin(i*.38)*24,1+i%3*.3));
}
export function additions(s:State){
 let svg='';
 if(s.survey.includes(1)){
  svg+=g(686,744,line('M-28 8Q12 -67 52 -12',ink,4)+line('M-28 8Q12 -67 52 -12','#edbf74',1.6)+
   line('M52 -12L59 38','#faf2c3',1.4)+ellipse(59,39,15,4,'#bfeedd55')+ellipse(59,37,5,7,'#ff9b57')+rect(54,35,10,3,'#fff2bf'));
  svg+=many(s.released,i=>g(711+i*25,752+(i%2)*14,fishMark(i),.55));
 }
 if(s.fleet.moored!==null)svg+='<g class="boat" data-procession="'+s.fleet.moored+'">'+g(456,807,vessel(s.fleet.moored),1.22)+'</g>';
 if(s.restored>0)svg+=g(685,795,rect(0,0,178,37,'#654633',2,ink)+many(16,i=>rect(i*11,1,10,35,'#c2925b'))+post(164,1)+post(164,34)+flag(164,35,'#34776a'))+g(774,854,skiff(),.71);
 if(s.glass.front)svg+=g(769,625,pane(s.glass.front),.79);
 if(s.restored>1)svg+=many(6,i=>g(410+i*104,640+Math.sin(i)*23,line('M0 0V-38',ink,4)+lantern(0,-40)));
 if(s.restored>2)svg+=many(34,i=>use('bush',682+i*9,686+Math.sin(i*.4)*12,.73)+g(682+i*9,681+Math.sin(i*.4)*12,'<g color="#fce491">'+use('flower',0,0)+'</g>'));
 if(s.home!==null){
  const [x,y]=points[s.home+3];
  if(s.released===shoals.length)svg+=g(x+82,y-3,'<g data-shoal-sign="">'+
   shadow(20)+rect(-3,-48,6,48,'#a57447',1,ink)+rect(-26,-43,52,28,'#204c48',6,ink)+
   rect(-23,-40,46,22,'none',4,'#f0ce80',1)+g(3,-29,fishMark(2),.82)+'</g>');
  if(s.moss.market.level>=3)svg+=g(x-102,y+95,stall(s.moss.market.level),.76);
  if(s.moss.planted!==null)svg+=g(x-103,y+18,'<g data-nursery="'+s.moss.planted+'">'+sapling(s.moss.planted)+'</g>',1.12);
  if(s.livery)svg+=g(x+121,y-12,line('M0 0V-122',ink,5)+line('M0 0V-122','#daae76',2)+g(0,-81,banner(s.livery),1.05));
  const on=(i:number)=>s.display.includes(i);
  const color=s.glow===null?'':colors[s.glow];
  const lamps=color?[-1,1].map(sign=>g(39*sign,0,
   line('M0 0V-33',ink,4)+ellipse(0,-29,18,18,color+'55')+
   path('M-9-29L0-45 9-29 0-18Z',color,ink)+ellipse(-2,-32,2,4,'white'))).join(''):'';
  const badges=s.medals.map((count,i)=>count===0?'':g(-100+i*19,-9,
   path('M-8-17H8V-2L0 5-8-2Z',colors[i],ink)+
   ellipse(0,-8,5,5,count>=12?'#f8c14d':count>=5?'#eceeed':'#b97a4f')+
   line('M-4-8h8M0-12v8',ink,1.4))).join('');
  const glass=s.glass.front?g(76,-59,pane(s.glass.front),.72):'';
  svg+=g(x,y,glass+badges+lamps+(on(0)?flag(-83,-29,'#d45131'):'')+
   (on(1)?lantern(-46,-25)+lantern(46,-25):'')+
   (on(2)?use('tree0',-121,-15,.85):'')+
   (on(3)?g(104,0,ellipse(0,0,26,12,'#616650')+ellipse(0,-4,24,11,'#8ecbc1')+line('M0-2Q-6-41-15-14M0-4Q5-38 15-16','#ecffe8',3)):'')+
   (on(4)?path('M-32 3V-24Q0-64 32-24V3H25V-22Q0-50-25-22V3Z','#b37645',ink)+lantern(0,-37):'')+
   (on(5)?g(0,-161,line('M0 0v-44M-15-25h31',ink,3)+path('M-15-38Q-3-26 7-42L17-43 8-38Q3-24-15-38Z','#f8ca64',ink)):'')+
   (s.moss.owl?g(69,14,owl(),.84):'')+
   rect(-21,-7,42,10,'#1b746a',2,ink)+line('M-15-2h30','#eac574'));
 }
 return svg;
}

// Three different silhouettes and water features read from walking height.
function estateDetail(kind:number){
 if(kind===0)return g(-130,-26,
  ellipse(0,0,35,14,'#887b53')+ellipse(0,-3,31,12,'#76c7be')+
  line('M-21-4h18M4 0h16','#e4ffe4')+
  rect(-14,-38,9,34,'#8d623e',1,ink)+rect(-20,-47,20,15,'#bc8051',2,ink)+
  line('M-7-37Q14-42 15-10','#63a8a4',7)+line('M-7-38Q13-41 15-10','#ccf6eb',3)+
  ellipse(15,-7,6,2,'#d7f6e0')+use('bush',-21,7,.48));
 if(kind===1)return g(0,-36,
  path('M-58-60L0-154 58-60Z','#915b38',ink,3)+
  many(7,i=>line(`M${-10-i*6} ${-125+i*10} h${20+i*12}`,'#613c2b',3))+
  line('M-66-53L0-161 66-53',ink,15)+line('M-66-56L0-164 66-56','#588b82',8)+
  ellipse(0,-98,17,17,'#382f28')+ellipse(0,-98,13,13,'#ffd882')+
  line('M0-112v28M-14-98H14','#623c2a',3)+
  line('M-48-4V-63H48V-4',ink,10)+line('M-48-5V-63H48V-5','#c38d56',5)+
  line('M-48-42l20-20M48-42L28-62','#754324',6))+
  g(118,-7,ellipse(0,0,45,21,'#887e59')+ellipse(0,-2,41,18,'#418886')+
   ellipse(0,0,37,13,'#75bfb3')+line('M-23-5h13M7 4h17','#c3f7ef')+
   many(4,i=>ellipse(-22+i*8,6+Math.sin(i)*3,7,4,'#738f3e'))+
   path('M-9 7l-5-6 6 2 2-6 2 6 6-2-4 6Z','#ffd0b7')+
   many(5,i=>g(18+i*4,-7+Math.sin(i)*4,line('M0 0v-16','#4e753a',2)+ellipse(0,-18,2,6,'#84462e'))));
 if(kind!==2)return '';
 return g(69,-30,ellipse(0,0,33,9,'#5c513964')+
  path('M-23 0V-113H23V0Q0 9-23 0','#fff0cd',ink,3)+
  path('M9 2V-110H22V0Z','#dac28f')+
  many(5,i=>line('M-22 '+(-4-i*11)+'h44','#c6a671',1.3))+
  windowPane(0,-36)+rect(-25,-100,50,36,'#30545a',2,ink)+
  many(3,i=>rect(-21+i*15,-96,12,27,'#ffda85',2,ink))+
  rect(-31,-66,62,7,'#56867b',2,ink)+
  path('M-34-99L0-158 34-99Z','#34706c',ink,3)+
  path('M-31-101L0-154-7-101Z','#72a397')+
  line('M-24-112h48M-15-129h30',ink)+ellipse(0,-158,5,5,'#eebe68'));
}
export function wildlife(){
 return [[395,601],[588,756],[655,779],[1152,637],[808,679],[288,415]].map(([x,y],i)=>
 g(x,y,`<g class="gull" data-x="${x}" data-y="${y}">`+
 line('M-4-4v6M2-4v6','#9e5227',2)+
 path('M-15-10Q2-11 4-13C2-23 17-21 13-11Q9 1-4-4Z','#fff9e8',ink,1.4)+
 ellipse(10,-15,1.4,1.4,ink)+path('M13-15l7 2-7 2Z','#e78d39')+
 '<g class="wing">'+path('M3-10Q-8-13-15-8Q-7-3 3-7Z','#93a7a7',ink,1.2)+'</g></g>',.8+i%2*.16)).join('');
}
