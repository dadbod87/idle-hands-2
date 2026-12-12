// Original 64-unit silhouettes for the Bellwether pack and the two-seat outfitter.
const ink='#283535',gold='#ffca63',light='#fff2b7',jade='#25958e',navy='#245363',rust='#b85535',paper='#f8e6ae',steel='#8cb6bb';
const path=(d,fill,w=2.4,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const line=(d,color=ink,w=2.4)=>path(d,'none',w,color);
const circle=(x,y,r,fill,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const oval=(x,y,a,b,fill,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const g=(x,y,angle,content,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`;
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const highlight=(x,y)=>g(x,y,0,path('M0-6L1-1 5 0 1 1 0 6-1 1-5 0-1-1Z','#fff8d7',0));
const band=(d)=>line(d,ink,7)+line(d,gold,3);
const shine=(d)=>line(d,'#fff7cf',2.2);
const jewel=(color)=>path('M9 23L22 9H43L56 23 32 56Z',color)+path('M10 23H56L32 55 21 23 28 9H40L44 23 32 55','#17395e42',1.6)+shine('M14 21L24 12H32M23 27L30 45')+highlight(42,20);
const bell=path('M24 17Q21 4 32 4Q43 4 40 17H35Q37 9 32 9Q27 9 29 17Z',gold)+circle(32,50,7,rust)+path('M7 45Q14 43 15 29C17 8 48 7 49 29Q49 41 57 45L56 51H8Z',gold)+path('M39 16Q45 26 37 47H54L47 31Q46 20 39 16Z','#bd652e',0)+band('M9 46H55')+shine('M21 31Q21 21 30 19')+circle(32,34,5,jade);
const plank=(tone)=>path('M-23-6H21L24-1 21 6H-23L-25 1Z',tone)+line('M-15-2H-3M3 2H13','#8e462b',1.8)+circle(-18,1,1.5,gold,1.2);
const pearl=color=>path('M5 34Q8 49 32 57Q55 50 59 34L43 16H21Z',navy)+path('M6 34Q19 23 32 38Q45 23 58 34L32 54Z',jade)+circle(32,27,18,color)+oval(26,21,5,7,'#fff9dc',0)+line('M16 38L29 50M48 38L35 50','#9ddfd2')+highlight(43,12);
const vial=color=>g(32,33,22,path('M-7-22H7V-10C7-5 20-4 20 10Q18 25 0 25T-20 10C-20-4-7-5-7-10Z','#a6e0da')+path('M-16 5Q-6 0 0 5T16 6Q20 20 0 22Q-18 20-16 5',color,1.4)+path('M-8-28H8L6-19H-6Z','#ac7343')+band('M-9-17H9')+shine('M-13 4Q-11-2-4-3')+circle(7,10,3,light,0));
const leaf=(x,y,angle,color)=>g(x,y,angle,path('M0 0Q-16-10 0-25Q14-9 0 0',color)+line('M0 0V-14',ink,1.5));
const star=path('M32 5L39 23 59 24 44 36 49 56 32 45 14 56 19 36 5 24 25 23Z',gold)+path('M32 9V32L47 52 32 42 17 52 32 32 8 26 26 25Z','#d9793f',0)+circle(32,32,7,jade)+highlight(30,29);
const ring=(n)=>series(n,i=>g(32,32,i*360/n,line('M0-21V-15',light,2)));
export const cargo=[
 ['wind','Gullwing sail','Fittings',line('M31 6V55',ink,5)+path('M27 12Q23 27 5 43L27 40Z',paper)+path('M34 10Q54 17 58 44L35 40Z',jade)+path('M35 18Q46 23 48 36L35 33Z','#79d6b4',0)+path('M6 47L58 46 48 56H17Z',rust)+path('M31 5L49 9 31 14Z',gold)],
 ['oak','Oak strakes','Fittings',g(30,20,-18,plank('#d89953'))+g(33,32,-18,plank('#af603c'))+g(36,43,-18,plank('#e8ad61'))+band('M19 18L31 50M35 12L46 45')],
 ['chime','Brass chime','Fittings',bell],
 ['kit','Shipwright’s kit','Fittings',line('M17 28V17Q17 12 22 12H42Q47 12 47 18V26',ink,8)+line('M17 28V17Q17 12 22 12H42Q47 12 47 18V26',paper,3)+path('M8 26L27 20 54 23 57 48 39 56 8 51Z',rust)+path('M8 26L38 31 54 23 56 35 38 43 9 39Z',gold)+line('M38 31V54')+path('M18 32H28V44H18Z',navy)+circle(23,37,2,light,0)],
 ['glass','Tide glass','Materials',jewel('#76dfcf')],
 ['brass','Mooring brass','Materials',g(32,34,-14,path('M-25 6L-18-12H18L25 6V15H-25Z','#c57735')+path('M-25 6H25L17-12H-17Z',gold)+shine('M-18 0L-14-8H5')+line('M-23 9H23','#ffe687',1.8))+highlight(45,21)],
 ['flax','Coastal flax','Materials',line('M28 57L23 17M30 53L42 16M27 50L11 29','#705433',4)+leaf(26,33,-16,gold)+leaf(34,36,26,'#e59943')+leaf(22,43,-42,'#ffdc83')+band('M20 44L35 41M22 49L34 46')],
 ['lens','Beacon lens','Craft',g(32,32,-6,circle(0,0,24,gold)+circle(0,0,19,navy)+circle(0,0,14,jade,1)+circle(0,0,9,'#91e9df',1))+shine('M18 29Q19 22 26 19')+highlight(36,31)],
 ['hinge','Folding hinge','Craft',g(32,32,-18,path('M-22-17H-4V-11H4V-17H22V17H4V11H-4V17H-22Z',gold)+band('M0-21V21')+series(4,i=>circle(i<2?-13:13,i%2?9:-9,3,rust)))],
 ['wick','Lamp wick','Craft',path('M12 15L48 11 54 47 18 54Z',rust)+series(6,i=>g(32,21+i*5,-9,band('M-16 0H16')))+line('M43 41Q60 41 56 55',ink,6)+line('M43 41Q60 41 56 55',paper,3)],
 ['star','Quay star','Rewards',star],
 ['pearl','Seafoam pearl','Rewards',pearl('#99ffe2')],
 ['flame','Sunset pearl','Rewards',pearl('#ff9670')],
 ['moon','Moonrise pearl','Rewards',pearl('#c9b0fc')],
 ['salve','Kelp salve','Supplies',vial('#47995c')],
 ['oil','Sunset oil','Supplies',vial('#fa8048')],
 ['ink','Squid ink','Supplies',vial('#6656a1')],
 ['compass','Wayfinder','Expedition',circle(32,9,6,gold)+circle(32,32,25,gold)+circle(32,32,21,navy)+ring(12)+g(32,32,35,path('M0-19L6 0 0 19-6 0Z',paper)+path('M0-19L6 0H-6Z',rust,1.5))+circle(32,32,3,gold)],
 ['air','Air bladder','Expedition',path('M24 11H40L44 22Q62 42 42 55H22Q2 42 20 22Z',jade)+path('M25 20Q16 37 21 47Q27 55 37 55Q27 39 37 20Z','#5ad3b6',0)+band('M21 14H43M23 9H41M15 36H49')+circle(32,36,6,gold)+shine('M21 31L25 24')],
 ['key','Sluice key','Expedition',g(32,32,42,band('M0-4V29')+band('M0 23H10M0 14H7')+circle(0,-13,13,gold)+circle(0,-13,7,navy)+highlight(-6,-19))],
 ['chart','Soundings','Expedition',path('M7 14L22 8 40 14 57 7 54 49 39 56 22 49 6 55Z',paper)+path('M22 9L40 14 39 56 22 49Z','#d69d57',1.3)+line('M12 40Q21 16 34 30T49 24',jade,3)+line('M43 15L53 25M53 15L43 25',rust,3)],
 ['cargo','Salvage crate','Rewards',path('M7 17L29 7 57 15 57 46 35 57 7 48Z','#c77743')+path('M7 17L35 25 57 15 29 7Z','#f8c679')+line('M35 25V56M10 20L32 52M10 46L32 27M38 27L54 43',ink,3)+band('M19 13L46 21V50')],
 ['pear','Orchard pear','Garden',line('M32 23Q28 11 36 6',ink,4)+leaf(32,16,75,'#5cad6a')+path('M23 24C25 14 39 14 41 24Q42 30 49 37C63 57 7 65 13 40Q14 34 23 24Z','#e5c451')+shine('M20 43L25 35')+circle(40,43,2,rust,0)],
 ['reed','Salt reeds','Garden',line('M30 55Q28 24 16 11M36 55Q32 34 43 13',ink,3)+g(17,17,-17,oval(0,0,5,11,rust))+g(43,18,17,oval(0,0,5,11,'#c37741'))+leaf(30,53,-42,'#8ec46f')+leaf(35,52,38,'#57996a')+line('M13 56H50',jade,4)]
];
export const svg=([id,name,group,shape])=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" stroke-linejoin="round" stroke-linecap="round"><title>${name}</title>${oval(32,55,22,4,'#132b313b',0)}${shape}</svg>`;
