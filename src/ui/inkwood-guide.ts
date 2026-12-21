import {inkwoodNest} from '../art/inkwood-nest.ts';
import {paintWoodlandTree} from '../art/woodland.ts';
import {readParcel,ECHO_CLEFT} from '../game/unclaimed-parcel.ts';
import {readSketches,sightings} from '../game/inkwood-wildlife.ts';
import {INKWOOD_BRIAR_PATH} from '../game/briar-hollow-room.ts';
import {hasMica} from '../game/moon-mica.ts';
import {postMoth} from '../game/moonpool.ts';
import {capState,pearlEarned} from '../game/counterclerk.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
type Guide={body:HTMLElement;storage:Store;open:(title:string)=>void;walk:(id:string)=>void;victory:boolean;back?:()=>void};

function draw(c:CanvasRenderingContext2D){
 c.save();c.scale(2,2);
 const sky=c.createLinearGradient(0,0,0,242);
 sky.addColorStop(0,'#3c6355');sky.addColorStop(.51,'#96a460');sky.addColorStop(1,'#507658');
 c.fillStyle=sky;c.fillRect(0,0,320,242);
 c.lineCap='round';c.lineJoin='round';
 const road=new Path2D('M159 250Q93 205 142 170L207 120Q232 103 161 87L89 62 M149 168L85 143 M138 189L234 204');
 for(const [color,w] of [['#505837',23],['#b99967',19],['#ecd096',13]] as const){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(road);
 }
 for(let i=0;i<78;i++){
  const x=(i*139)%320,y=(i*43)%243;
  c.fillStyle=i%4?'#263f3944':'#ffd9868c';c.fillRect(x,y,3,2);
 }
 for(const [x,y,k,scale] of [[13,48,0,.54],[61,42,2,.54],[117,34,4,.44],[175,52,9,.47],[229,42,3,.61],[300,56,1,.6],[270,70,7,.47],[6,130,4,.62],[304,160,6,.7],[276,147,2,.45],[14,224,0,.62],[55,241,11,.6],[305,232,3,.66],[111,259,5,.55]]){
  c.save();c.translate(x-64*scale,y-131*scale);c.scale(scale,scale);paintWoodlandTree(c,k);c.restore();
 }
 c.save();c.translate(200,52);c.scale(.59,.59);inkwoodNest(c,true);c.restore();
 const arch=(x:number,y:number,fill:string)=>{
  c.fillStyle='#203739';c.beginPath();c.arc(x,y,23,Math.PI,2*Math.PI);c.fill();
  c.fillStyle=fill;c.beginPath();c.arc(x,y,17,Math.PI,2*Math.PI);c.fill();
 };
 arch(75,132,'#4dbcb9');arch(231,193,'#d59343');
 c.strokeStyle='#ffedb1';c.lineWidth=3;c.stroke(new Path2D('M66 131L70 121L74 131M76 131L81 114L84 131M231 190V181'));
 c.restore();
}

export function guideLink(h:Guide){
 const {body,storage}=h;
 if(!readParcel(storage)?.has('receipt'))return;
 const button=(name:string,host:HTMLElement,action:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=action;
  b.className='destination';host.append(b);return b;
 };
 button('Inkwood · Trail map',body,()=>{
  h.open('Inkwood trail map');
  const book=readSketches(storage),pages=book?.pages.length??0;
  const active=book?.active?sightings[book.active]:null;
  const plate=readParcel(storage)?.has('plate'),stamp=postMoth(storage)!=='waiting';
  const cave=!plate?'Listen for three bells among the roots. The wren left a clue on your receipt.':
   !stamp?'Descend into Moonpool. The dead letter office has been rattling for eleven winters.':
   !hasMica(storage)?'Look for a loose flake above the north bank. The two mirrors should face each other.':
   !pearlEarned(storage)?'Inspect Moon mica for a hearing. The crab has a very small claims court.':
   !capState(storage)?'One heart. Six tides. Visit Moon mica for Night court and a deputy cap.':
   'Stamp is a deputy. Night court still takes appeals at Moon mica.';
  const sites=[
   {name:'Birdwatching',id:'lookout',x:24,y:24,done:pages===3,detail:pages+'/3 sketches. '+(active?'Follow the '+active.name+' trail at '+(active.site==='old-sign'?'the retired post.':'the inspection stump.'):pages===3?'All three visitors can be carved at your bench.':'Study the tracks at the lookout. Weather changes who comes by.')},
   {name:'Retired post',id:'old-sign',x:72,y:46,done:true,detail:'Two tiny signatures. One very warm nest. Pip sends his regards.'},
   {name:'Echo Cleft',id:ECHO_CLEFT.id,x:24,y:63,done:!!capState(storage),detail:cave},
   {name:'Briar Hollow',id:INKWOOD_BRIAR_PATH.id,x:73,y:87,done:h.victory,detail:h.victory?'The Bailiff has lost his case. Try the hedge drill or visit the woodland press.':'Spar with the Bailiff beyond the arch. Step aside when he charges. Entry is optional.'},
  ];
  const page=document.createElement('section');page.className='inkwood-page';body.append(page);
  const info=document.createElement('div');
  const map=document.createElement('div');map.className='inkwood-chart';
  const art=document.createElement('canvas');art.width=640;art.height=484;art.setAttribute('aria-hidden','true');
  const brush=art.getContext('2d');if(brush)draw(brush);
  map.append(art);page.append(map,info);
  const line=document.createElement('p');line.setAttribute('role','status');info.append(line);
  let selected=0;
  const pins=sites.map(({name,x,y,done},i)=>{
   const b=button((done?'✓ ':'')+name,map,()=>choose(i));
   b.style.left=x+'%';b.style.top=y+'%';return b;
  });
  const go=button('',info,()=>h.walk(selected===0&&active?active.site:sites[selected].id));
  if(h.back)button('Back to signed receipt',info,h.back);
  function choose(i:number){
   selected=i;const site=sites[i];
   pins.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   line.textContent=site.detail;
   go.textContent=i===0&&active?'Track the '+active.name:'Walk to '+site.name;
  }
  const next=sites.findIndex(s=>!s.done);
  choose(active?0:!plate?2:Math.max(0,next));
 });
}
