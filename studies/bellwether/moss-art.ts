import {trees} from './moss.ts';
function at(x:number,y:number,body:string,scale=1){
 return `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
}
export function sapling(id:number){
 const [,shade,light]=trees[id];
 const crown=id===5?'<path d="M0-100L-26-60H-16L-35-35H-21L-41-13H41L21-35H35L16-60H26Z" fill="'+shade+'"/><path d="M0-100L-26-60L-8-68L-23-41L-5-52L-30-20L0-35Z" fill="'+light+'"/>':
 [[0,-73],[-19,-51],[20,-54],[0,-46]].map(([x,y],i)=>at(x,y,`<ellipse rx="23" ry="${id===1?33:22}" fill="${shade}"/><path d="M-21 2Q-21-25 4-21Q17-18 19-7L6-10L8-4L-8-9L-11-3Z" fill="${light}"/><circle cx="-9" cy="1" r="3" fill="#fff4ce"/>`,i===3?.75:1)).join('');
 return `<ellipse rx="37" ry="9" fill="#14353966"/><path d="M-11 0L-5-26L-18-43L-5-36L0-68L5-35L20-49L6-23L11 0Z" fill="#713e30" stroke="#432f29" stroke-width="2"/>${crown}`;
}
const pine='<path d="M-3 0V-16H3V0" fill="#3a3030"/><path d="M0-72L-16-41H-9L-22-24H-14L-27-6H27L14-24H22L9-41H16Z" fill="#143e40"/><path d="M0-72L-16-41L-2-48L-17-27L-4-31L-18-13L3-21Z" fill="#38725d"/>';
const cabin='<path fill="#9b583a" stroke="#402a29" stroke-width="3" d="M-36 0V-32H34V0Z"/><path d="M-45-29L-24-57H19L44-29Z" fill="#603137" stroke="#3d2934" stroke-width="3"/><path d="M-40-34L-24-57H19L33-43L9-46L-9-40Z" fill="#ce6841"/><path d="M-25-20H-11V-7H-25ZM12-20H25V-7H12Z" fill="#ffde78"/><path d="M-5 0V-18H6V0Z" fill="#382537"/>';
const pool='<ellipse rx="42" ry="14" fill="#154352"/><ellipse rx="37" ry="11" fill="#64cbba"/><path d="M-25-2H2M6 4H25" stroke="#d8f9cb" stroke-width="3"/>';
const stone='<path d="M-30 0L-22-22L-5-34L12-30L30 0Z" fill="#495056"/><path d="M-30 0L-22-22L-5-34L12-30L-11-18Z" fill="#aaa998"/>';
const arch='<path d="M-28 0V-30Q0-72 28-30V0" stroke="#c1ab78" stroke-width="14" fill="none"/><path d="M-35-29Q0-74 35-29L21-34L2-39L-20-28Z" fill="#527442"/>';
const scenes=[
 cabin+at(32,-8,'<circle r="17" fill="none" stroke="#422936" stroke-width="6"/><path stroke="#422936" stroke-width="4" d="M-17 0H17M0-17V17M-12-12L12 12M-12 12L12-12"/>'),
 at(-19,0,pine,.8)+at(11,0,sapling(0),.59),
 at(-20,0,cabin,.6)+at(12,1,'<path d="M-20 0Q-19-63 0-56Q19-58 20 0Z" fill="#ffc556" stroke="#563724" stroke-width="3"/><path stroke="#a85e24" stroke-width="5" d="M-13-35H13M-16-23H16M-18-10H18"/><circle cy="-8" r="6" fill="#422c28"/>'),
 stone+at(0,-8,stone,.82)+at(0,-29,stone,.6),
 pool+at(7,-6,stone,.48),at(0,2,sapling(3),.88),stone+'<path fill="#172438" d="M-13 0Q0-39 14 0Z"/>',
 at(0,-13,stone,1.3)+pool+'<path d="M-10-48H8L17-2H-13Z" fill="#9eeae0"/>',
 stone+at(0,-21,stone,.69)+at(3,-38,stone,.45),arch,pool+at(-23,-4,pine,.58)+at(20,0,pine,.46),
 at(-32,0,sapling(2),.72)+at(23,0,sapling(1),.76)+at(0,0,cabin,.8)
];
export function wildMap(path:number[],mist:boolean[]){
 const xy=(i:number)=>[80+i%4*160,80+Math.floor(i/4)*140];
 const road=(points:number[],color:string,width:number)=>`<polyline points="${points.map(i=>xy(i).join(',')).join(' ')}" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${width}" fill="none"/>`;
 const row=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const lines=(c:string,w:number)=>row(4,i=>road([i,i+8],c,w))+row(3,i=>road([4*i,4*i+3],c,w));
 return `<svg viewBox="0 0 640 420" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="grove" x2=".35" y2="1"><stop stop-color="#92ad65"/><stop offset="1" stop-color="#315e49"/></linearGradient></defs>
 <rect width="640" height="420" fill="url(#grove)"/>
 <path d="M0 34Q230 115 282 165T480 220T630 420" stroke="#245969" stroke-width="32" fill="none"/>
 <path d="M0 34Q230 115 282 165T480 220T630 420" stroke="#82c8b0" stroke-width="19" fill="none"/>
 ${row(112,i=>at((i*197)%666-12,(i*57)%470,i%7?pine:sapling(i%6),.45+i%4*.14))}
 ${lines('#543829',16)}${lines('#cf9d61',10)}${road(path,'#ffea89',6)}
 ${scenes.map((body,i)=>{const [x,y]=xy(i);return at(x,y,'<ellipse rx="50" ry="18" fill="#d4bb69" stroke="#64472b" stroke-width="4"/>'+body+(mist[i]?'<path d="M-52-27Q-23-33 43-25M-30-14Q15-20 54-12" fill="none" stroke="#d8f7f5" stroke-width="8" stroke-linecap="round" opacity=".83"/>':''))}).join('')}
 </svg>`;
}
