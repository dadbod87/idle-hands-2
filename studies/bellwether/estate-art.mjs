// Elevations for the land office. Each image is self-contained at 420×196.
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const dark='#343d38',cream='#ffedbf',timber='#78462e',light='#ffc85d';
const path=(d,c=dark,w=2,stroke=dark)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const line=(d,c=dark,w=2)=>path(d,'none',w,c);
const rect=(x,y,w,h,c,b=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${dark}" stroke-width="${b}"/>`;
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const g=(x,y,body,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const pine=(x,y,k)=>g(x,y,rect(-4,-53,8,53,timber)+many(3,i=>g(0,-28*i,path('M-33-17L0-75 33-17Q0-5-33-17','#236553')+path('M-30-18L0-71 5-49-12-24Z','#529369',0),1-i*.13)),k);
const orchard=(x,y,k,fruit)=>g(x,y,path('M-8 0L-4-39-21-56-14-59 0-43 19-69 23-60 6-36 9 0Z',timber)+
 many(5,i=>g(Math.cos(i*1.25)*20,-68+Math.sin(i*1.25)*13,oval(0,0,26,24,dark)+oval(0,-1,24,22,i%2?'#679347':'#427b4c')+oval(-5,-9,14,8,'#9fb74b')))+
 (fruit?many(14,i=>oval(33*Math.cos(i*2.2),-63+24*Math.sin(i*1.4),3,4,i%3?'#ffe17a':'#ee8541')):''),k);
function pane(x,y,lit,k=1){
 return g(x,y,rect(-14,-34,28,36,timber)+rect(-10,-30,20,27,lit?light:'#90c8c4',1)+
 line('M0-29V-3M-10-19H10',dark,2)+rect(-17,-3,34,5,cream,1)+
 (lit?oval(0,-16,21,23,'#ffe17e30'):''),k);
}
const themes=[
 ['#c3573b','#fff0c6','#fb9c5e'],['#315756','#b1794c','#609385'],['#31636d','#ecead5','#669895'],
 ['#4e8496','#f8e3b5','#83c1c2'],['#773e41','#c78d58','#d4764e']
];
function cottage(id,lit){
 const [roof,wall,trim]=themes[id];
 const high=id===1||id===4;
 const attic=(k)=>g(0,-45,path('M-47 0L0-73 47 0Z',wall)+line('M-53 3L0-76 53 3',dark,10)+line('M-53 2L0-77 53 2',trim,5)+pane(0,-7,lit,.78),k);
 const door=path('M-17 0V-34Q0-55 17-34V0Z',id===0?'#256b63':timber)+
  line('M-10-33V-2M0-41V-2M10-33V-2','#ffdb9e60')+oval(9,-16,2,2,light)+oval(0,-30,6,6,lit?light:cream);
 const roofline=path('M-102-51L-79-100H79L102-51Z',roof)+
  many(5,i=>line('M'+(-81-i*4)+' '+(-94+i*9)+'h'+(162+i*8),trim,1.7))+
  rect(-104,-54,208,8,trim)+line('M-76-100H76',trim,4);
 const tower=rect(-25,-105,50,104,cream)+rect(-30,-116,60,39,roof)+many(3,i=>rect(-24+i*17,-112,14,30,lit?light:cream,1.7))+
  path('M-36-116L0-157 36-116Z',roof)+line('M-28-122H28',trim,4)+pane(0,-22,lit);
 const arcade=rect(-104,-72,208,74,wall)+rect(-110,-82,220,14,roof)+many(5,i=>g(-80+i*40,0,
  path('M-15 0V-43Q0-67 15-43V0Z','#674939')+(i===2?door:pane(0,-10,lit,.77))))+
  many(10,i=>rect(-102+i*21,-94,12,14,wall));
 return oval(0,1,124,14,'#3d4b334d')+(id===3?arcade:
  rect(-91,-65,182,66,wall)+many(5,i=>line('M-90 '+(-46+9*i)+'h180','#342e272e',1.5))+
  rect(-76,-127,17,44,'#ab7355')+rect(-79,-130,23,8,'#d2946c')+roofline+
  (id===4?g(-48,-10,attic(1.04))+g(48,-10,attic(1.04)):attic(high?1.35:.94))+
  rect(-91,-48,7,48,timber)+rect(84,-48,7,48,timber)+pane(-58,-9,lit)+pane(58,-9,lit)+door+
  (id===2?g(74,0,tower):''))+
  rect(-23,-3,46,6,'#d4b780')+rect(-31,3,62,6,'#bc9562');
}
export function elevation(id,trees,lit){
 const dusk=lit,water=id>=3;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 196" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">`+
 rect(0,0,420,196,dusk?'#365470':'#9bced0',0)+oval(332,35,21,21,dusk?'#ffebbf':'#fff2bb')+
 (dusk?many(25,i=>oval(i*87%419,4+i*79%63,1,1,cream)):'')+
 path('M0 70L38 30 89 59 132 14 195 65 260 24 301 52 383 30 420 54V122H0Z',dusk?'#314d5d':'#739e8d',0)+
 path('M0 76Q61 22 181 95Q295 42 420 80V171H0Z',dusk?'#274449':'#498064',0)+
 rect(0,104,420,96,water?'#418b92':'#96b461',0)+
 (water?many(45,i=>line('M'+(i*177%417)+' '+(111+i*109%80)+'h13','#b9dcbd',1.4)):'')+
 (id===4?path('M0 91L56 87 98 141 90 181H0Z','#755d4c')+path('M19 87H49Q54 160 71 184H27Z','#94dde0')+line('M29 90L39 174M41 104L54 179',cream,3):'')+
 oval(207,142,water?156:240,37,dusk?'#557363':'#acc36b')+
 many(9,i=>pine(14+i*51,121,.45+i%4*.08))+
 (id===0?orchard(66,144,.92,true):pine(90,144,.93))+
 (id===2?pine(349,151,.77):orchard(347,139,.71,id===0))+
 g(208,147,cottage(id,lit),id===2?.9:.94)+
 path('M184 156L226 156 257 195H130Z','#dcb982',0)+
 (id===1?oval(314,173,58,18,'#7d895c')+oval(314,171,54,16,'#559e9a')+many(5,i=>oval(287+i*12,168+Math.sin(i)*7,9,4,'#b9d075')):'')+
 (trees?orchard(55,180,1.2,true)+orchard(376,174,.97,true):'')+
 (lit?many(2,i=>g(i?256:151,171,line('M0 0V-32',dark,4)+oval(0,-29,21,21,'#ffca5252')+rect(-6,-35,12,14,light))):'')+
 '</svg>';
}
