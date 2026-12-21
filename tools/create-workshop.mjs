// Original game scenery. All dimensions are in room pixels (32 per tile).
import {writeFileSync} from 'node:fs';
const ink='#403830';
const paint=(id,w,h,body)=>writeFileSync('public/art/interiors/'+id+'.svg',
 '<svg'+(['rug-shuttle','rug-orchard','rug-burrow'].includes(id)?' preserveAspectRatio="none"':'')+' xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" stroke-linecap="round" stroke-linejoin="round">\n'+body+'\n</svg>\n');
const box=(x,y,w,h,fill,r=0,s=ink,t=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${s}" stroke-width="${t}"/>`;
const path=(d,f='none',s=ink,t=2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${t}"/>`;
const oval=(x,y,w,h,f,s='none',t=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" stroke="${s}" stroke-width="${t}"/>`;
const at=(x,y,body,extra='')=>`<g transform="translate(${x} ${y}) ${extra}">${body}</g>`;
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const gold='#ebbc68',pale='#f9e0a1',pine='#275651';
const definitions=`<defs>
 <linearGradient id="oak" x2="0" y2="1"><stop stop-color="#c58e5b"/><stop offset="1" stop-color="#7c4936"/></linearGradient>
 <linearGradient id="pane" x2="0" y2="1"><stop stop-color="#aed9cf"/><stop offset="1" stop-color="#ffedaa"/></linearGradient>
 <linearGradient id="sun" x2=".5" y2="1"><stop stop-color="#fff6bc" stop-opacity=".58"/><stop offset="1" stop-color="#fff2ab" stop-opacity="0"/></linearGradient>
 <radialGradient id="shade"><stop offset=".52" stop-color="#fff5ba" stop-opacity="0"/><stop offset="1" stop-color="#784434" stop-opacity=".29"/></radialGradient>
 <pattern id="wood" width="182" height="66" patternUnits="userSpaceOnUse">
 ${box(0,0,182,66,'#ddbb87',0,'none')+box(0,0,182,32,'#e7c594',0,'none')}
 ${path('M0 0h182M0 33h182M41 0v33M134 33v33','none','#b28a61',1.5)}
 ${path('M0 2h182M0 35h182M23 20q39 1 54-3M106 24q30-4 49-2M21 53h35M95 43q-26 1-39 4','none','#f1d4a0',1.2)}
 ${path('M7 11h26M54 8q24 3 44-1M85 27h12M85 57q24 0 36-2M146 40h22M8 60h24','none','#cea574',1.1)}
 ${oval(94,13,6,2,'none','#d0a274',1)+oval(96,13,2,1,'#bb9063')+oval(47,6,1.2,1.2,'#a47d55')+oval(129,60,1,1,'#a47d55')}
 </pattern>
</defs>`;
const wall=box(24,24,528,66,'#476b5c',5)+row(26,i=>path('M'+(36+i*20)+' 32v50','none','#385846',1.3))+
 box(21,20,534,12,'url(#oak)',4)+box(21,80,534,12,'#724a37',3)+path('M26 24H550M27 83H550','none','#e4ac6a')+
 [24,100,224,346,470,538].map(x=>box(x,24,14,67,'url(#oak)',2)+path('M'+(x+4)+' 26v58','none','#d09555')+oval(x+8,32,2,2,ink)).join('');
const windowPane=box(0,0,94,57,'#956141',4)+box(6,5,82,46,'url(#pane)',2)+
 path('M7 36l13-10 9 6 16-13 15 13 13-6 14 8v16H7Z','#92b59a','none')+
 path('M7 45l8-16 6 13 5-9 9 17H7M87 38l-7-15-6 14 4-2-6 10-8-8-6 13h29Z','#537d65','none')+
 path('M33 5v46M61 5v46M6 26h82','none','#684832',3)+
 path('M12 23l10-12M17 23l8-9M66 23l10-12','none','#fffee0',2)+box(-4,51,102,7,'#e1ae69',2);
const jars=row(5,i=>at(5+18*i,0,box(1,8-i%3*3,13,16+i%3*3,['#c16b46','#75a49d','#d99e4b','#a5b577','#bc7054'][i],3)+
 box(2,5-i%3*3,11,5,'#e7c897',1)+path('M5 14v5','none','#ffdfa4')+box(0,16,15,5,'#f7dc9f',1,'none')))+box(0,25,98,6,'#c58d54',1);
const leaves=row(7,i=>at(0,0,path('M0 0Q-9-5 0-16Q9-7 0 0','#78a373','#274c40',1.3),'rotate('+(i-3)*31+')'))+
 path('M-9 0H9L6 14H-6Z','#b86142')+box(-11,-2,22,5,'#e39a55',2);
const lamp=path('M0 0v12')+oval(0,21,12,14,'#ffcb6644')+box(-7,13,14,17,'#ffcd65',4)+box(-4,17,8,10,'#fff1a4',2,'none')+
 path('M-9 14l5-5h8l5 5ZM-7 30H7','#93563b');
const fringe=box(2,4,224,116,'#67442d55',5,'none')+
 row(18,i=>path('M-6 '+(4+6.3*i)+'h234','none','#fae1b0',2.8));
const weaveBase=box(0,0,222,116,'#994d39',4,'#633e32',2)+box(5,5,212,106,'#bf7450',1,'#ffd899',1.5)+
 box(15,15,192,86,'#315955',3,'#734131')+box(19,19,184,78,'#346962',2,'#edb673',2)+
 row(13,i=>[10,106].map(y=>at(21+15*i,y,path('M-5 0L0-3L5 0L0 3Z',i%2?'#843d31':pale,'none'))).join(''))+
 row(2,i=>at(42+138*i,58,path('M-17 0L0-21L17 0L0 21Z','#e5ac6d','#193f3c')+path('M-9 0L0-12L9 0L0 12Z','#963f32','none')+oval(0,0,4,4,pale)))+
 at(111,58,path('M-48 0L-29-12L-23-12L0-32L23-12L29-12L48 0L27 12L21 12L0 32L-21 12L-27 12Z','#bd6645','#ffd594',2)+
 path('M-28 0L0-22L28 0L0 22Z','#244d48','#e8aa66',2)+path('M0-16L4-5L16 0L4 5L0 16L-4 5L-16 0L-4-5Z',gold,'none')+oval(0,0,4,4,pale))+
 row(4,i=>at(i%2?190:32,i<2?30:86,oval(0,0,3,3,pale)));
const rug=fringe+weaveBase;
const room=definitions+box(11,19,555,482,'#533e3433',12,'none')+box(15,17,546,479,'#76472e',10)+
 box(23,26,530,462,'url(#wood)',6)+box(24,30,528,457,'url(#shade)',4,'none')+
 path('M24 94H552V110H24Z','#4c383533','none')+wall+at(241,28,windowPane)+at(120,41,jars)+at(359,40,jars)+
 at(48,65,leaves)+at(519,65,leaves)+at(75,30,lamp)+at(489,30,lamp)+
 row(3,i=>path('M'+(248+28*i)+' 92h22l57 161h-34Z','url(#sun)','none'))+
 at(178,230,rug)+box(251,404,106,68,'#935d40',4)+box(255,408,98,61,'#e3b770',3,'none')+
 path('M271 398h66M284 393h40','none','#a07149',2);
paint('joinery-room',576,512,room);
const leg=box(0,0,15,43,'#784534',2)+box(-1,34,17,7,'#513931',1)+path('M4 9v21','none','#b9794c')+oval(7,37,2,2,gold);
const bench=definitions+oval(78,86,77,8,'#51341e44')+at(13,47,leg)+at(131,47,leg)+
 box(23,73,113,8,'#8c5638',2)+box(7,40,146,27,'url(#oak)',3)+
 row(3,i=>at(14+45*i,46,box(0,0,42,16,'#965334',2)+path('M4 3h34','none','#cf9161')+box(15,5,12,6,gold,2)))+
 box(2,4,156,42,'#b47440',4)+box(2,2,156,37,'#dfac68',4)+
 path('M9 12h142M9 25h143M14 42h132','none','#995b38',1.4)+
 path('M12 6h132M15 28h39M101 16h41','none','#ffe0a1',1.4)+
 at(12,9,box(0,0,36,23,'#316362',2)+path('M4 4h27v14H4ZM8 13l7-6 7 6v4H8ZM25 8h4M25 12h4','none','#bfdbc2',1.1),'rotate(5)')+
 at(117,23,box(0,0,24,10,'#fae1a1',2)+row(6,i=>path('M'+(3+i*3.6)+' 1v'+(i%2?5:3),'none','#653c2a',1)),'rotate(-10)')+
 at(55,27,box(0,0,53,7,'#c18649',2)+oval(0,3,4,4,'#f6ce87',ink)+path('M9 2h39','none','#ffe3a0',1))+
 box(8,36,26,12,'#46665e',2)+box(14,43,13,12,'#63867a',2)+path('M6 50h28','none',ink,4)+path('M6 49h28','none','#b69361',1.6)+
 oval(7,50,3,3,gold,ink)+oval(34,50,3,3,gold,ink);
paint('joinery-bench',160,96,bench);
const crate=box(1,6,40,41,'#885034',2)+box(4,11,34,31,'#b67e46',1)+
 path('M12 12v30M21 12v30M30 12v30','none','#795137',1.3)+
 path('M6 14l29 25M6 39l29-25','none','#5d412d',6)+path('M6 14l29 25M6 39l29-25','none','#d49a58',3)+
 box(0,4,42,7,'#f1be77',1)+box(1,41,40,6,'#d49754',1)+
 [5,36].map(x=>oval(x,8,1.3,1.3,ink)+oval(x,44,1.3,1.3,ink)).join('')+
 box(14,19,14,13,'#f7d695',1,'#634329',1.2)+path('M21 28v-6m-3 3 3-3 3 3','none','#825634',1.5);
paint('joinery-crates',72,72,oval(36,64,33,7,'#4c36284d')+at(2,18,crate)+at(32,1,crate,'scale(.91)')+
 at(50,24,oval(1,5,9,3,'#69443055')+path('M-9-3H9L6 5H-6Z',pine)+oval(0,-3,9,3,'#ddd9a3',ink),'rotate(7)'));

// Every replaceable textile covers exactly the original 222 × 116 weave.
// The room beneath supplies the tassels and cast shadow.
const weave=(id,background,edge,woven,thread,motif)=>{
 const textile=box(0,0,222,116,edge,4,ink,2)+box(5,5,212,106,background,2,thread,1.6)+
 box(14,14,194,88,woven,1,edge,2)+box(18,18,186,80,'none',1,thread,1.5)+
 row(15,i=>[10,106].map(y=>at(20+i*13,y,path('M-4 0L0-3L4 0L0 3Z',i%2?edge:thread,'none'))).join(''))+
 row(5,i=>[9,213].map(x=>at(x,27+i*16,oval(0,0,2.5,3,thread))).join(''))+motif;
 paint('rug-'+id,224,118,at(1,1,textile));
};
paint('rug-hearth',224,118,at(1,1,weaveBase));
const bloom=at(0,0,row(8,i=>at(0,0,path('M0-4Q-11-12 0-24Q11-12 0-4',i%2?'#ee9e3d':'#ffd578','#783b32',1.6),'rotate('+i*45+')'))+oval(0,0,8,8,'#903e35',pale));
weave('marigold','#8d9c63','#3b493e','#53644c','#f9d798',
 row(2,i=>at(111,58,path('M16 0Q32-31 54-15T86-26M16 0Q32 31 54 15T86 26','none','#e7bc6a',2)+
 path('M38-19Q31-32 21-30Q23-18 38-19M38 19Q31 32 21 30Q23 18 38 19M73-14Q82-8 86-18ZM73 14Q82 8 86 18Z','#b3c471','#324837',1.4)+at(56,0,bloom,'scale(.65)'),i?'scale(-1 1)':''))+
 at(111,58,bloom,'scale(1.33)'));
const lily=path('M0 0L10-9Q-4-20-14-6Q-21 8-6 12Q10 17 16 4Q19-2 14-5Z','#87a773','#123e45')+
 path('M-8 0l-4-6M-8 4l-5 3M0 5v5M5 4l5 3','none','#c1cf82',1.2);
weave('sluice','#367a87','#183b4b','#265767','#f4d28a',
 row(5,i=>at(23,29+i*14,path('M0 0q7-7 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0','none','#629b9d',2)))+
 at(54,54,lily,'rotate(35)')+at(168,60,lily,'rotate(180)')+
 at(111,58,path('M-35 0L0-33L35 0L0 33Z','#173a45','#f9d798')+
 path('M-23 8Q-21-17-10-15L0-11L10-15Q21-17 23 8L0 15Z','#7c9b5f','#122f36')+
 path('M-17-7L-4 0Q-16 6-17-7ZM17-7L4 0Q16 6 17-7Z','#ffd281','#203c3d')+
 path('M-6 8Q0 5 6 8','none','#203c3d',2)));
// Four pairs of socks are hung as heraldic charges around the laundry crown.
const wine='#752e40',plum='#40243b',silk='#ffeab2',brass='#edb251';
const sock=path('M-7-9H4V1L10 4Q12 9 5 10H-4L-7 7Z',silk,plum,1.7)+
 path('M-7-9H4V-5H-7ZM5 3L10 4Q12 9 5 10Z','#64b5a1',plum,1.3);
const flourish=path('M-32 0Q-54-23-66 0T-89 0M-32 0Q-54 23-66 0T-89 0','none',brass,1.8)+
 path('M-62 0L-54-6L-46 0L-54 6Z',brass,plum,1.4)+
 row(2,i=>at(-64,i?20:-20,at(-8,0,sock,'rotate(12)')+at(8,0,sock,'scale(-1 1) rotate(12)')));
weave('laundry',wine,plum,'#913c47',silk,
 at(111,58,flourish+at(0,0,flourish,'scale(-1 1)')+
 path('M-37 0L0-35L37 0L0 35Z',plum,brass,2.8)+
 path('M-30 0L0-28L30 0L0 28Z','#205753',silk,1.1)+
 path('M-19-10L-8-4L0-19L8-4L19-10L13 7H-13Z',brass,plum)+
 path('M-13 6H13V11H-13Z',silk,plum)+path('M0-6L4 0L0 5L-4 0Z',wine,plum,1.2)+
 oval(0,-19,2.6,2.6,silk,plum)+oval(-18,-10,2.5,2.5,silk,plum)+oval(18,-10,2.5,2.5,silk,plum)+
 path('M-6 15L0 19L6 15','none',brass,2)));

// Nell's shuttle lessons. Each motif crosses the moving horizontal bands.
const spoolThread=path('M-88-28Q-72-17-63-26T-35-19T-8-12M-86 25Q-59 13-53 28T-14 12','none','#ffcf7a',2);
const stitched=(front,back)=>row(2,i=>at(111,58,
 spoolThread+row(4,j=>at(-78+j*14,(j%2?8:-4),path('M-4-3L4-3L7 0L4 3H-4L-7 0Z',j%2?front:back,'none'))),
 i?'rotate(180)':''));
const threadRays=(a,b)=>row(12,i=>at(0,0,path('M0-8L-4-24L0-34L4-24Z',i%2?a:b,'#38283c',1.4),'rotate('+i*30+')'));
weave('shuttle','#b66b48','#523740','#783f41','#ffd786',
 stitched('#82c2b1','#e59953')+at(111,58,threadRays('#d07f54','#ffd080')+
 path('M0-25Q22 0 0 25Q-22 0 0-25Z','#5baba4','#402832')+
 path('M0-14L5 0L0 14L-5 0Z','#f8ce77','#402832'),'rotate(32)'));
weave('orchard','#68904f','#233d3b','#39614b','#ffcc80',
 stitched('#e5914c','#b2cf74')+at(111,58,threadRays('#68914f','#c2c66a')+
 path('M-2-8Q-25-19-20 4Q-15 27 0 20Q14 27 21 1Q23-16 2-8Z','#cb503b','#422339')+
 path('M0-6Q-2-16 7-24M-1-13Q-13-10-19-24Q-1-25-1-13Z','#9bb954','#223e36',3)+oval(-12,0,4,6,'#ffa369')));
weave('burrow','#44938a','#1d313f','#17495a','#ffe193',
 stitched('#7de5c9','#cdea6a')+at(111,58,threadRays('#449a97','#afdb75')+
 path('M0-32L17-5L0 29L-17-5Z','#3c968a','#122c39')+
 path('M0-28L6-4L0 24L-13-5Z','#cef784','none')+
 path('M0-28L-2-4L-13-5Z','#faffc8','none')+
 path('M-28-14L-24-9L-19-7L-25-4L-27 1L-30-5L-36-7L-30-9Z','#fff3b8','none')));

// Nell's paired pincers frame the star earned at Moonpool.
const pincer=path('M-16 17L-35 6L-51 15L-68 10L-79-5L-73-22L-62-8L-49-21L-42-6L-46 0L-33-5Z','#cd5044','#241e39',3)+
 path('M-76-5L-72-16L-63-4L-50-16L-47-9L-59 2L-69 1Z','#ffa15a','none')+
 path('M-73 25L-56 19L-40 25L-31 19M-38-20L-30-25L-22-20','none','#7ecdc6',3);
weave('appeal','#336268','#25253d','#144355','#fac873',at(111,58,
 threadRays('#417177','#63aaa1')+pincer+at(0,0,pincer,'scale(-1 1)')+
 path('M0-30L8-8L28 0L8 8L0 30L-8 8L-28 0L-8-8Z','#f59a42','#392538',3)+
 path('M0-19L4-4L18 0L4 4L0 19L-4 4L-18 0L-4-4Z','#fff5bd','none')));
