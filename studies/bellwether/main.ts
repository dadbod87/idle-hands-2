import {fishPanel,readCast,shoals} from './angling.ts';
import {marketPanel,bedText} from './market-ui.ts';
import {ripe,type Trade} from './market.ts';
import {woodlandPanel} from './moss-ui.ts';
import {kits,kitAccess,airAt,kitArt} from './dive-kit.ts';
import {guildDesk} from './guild-ui.ts';
import {seals,guildJobs} from './guild.ts';
const desk=guildDesk();
import {shoreSky} from './shore-sky.ts';
import {friends,portrait,unlocked} from './companions.ts';
const sky=shoreSky();
import {dock} from './procession-ui.ts';
import {sponsors,boats,name as sailName} from './procession.ts';
const pier=dock();
import {makeKiln} from './glass-ui.ts';
import {order} from './glass.ts';
const kiln=makeKiln();
import {achieved,challenges} from './charter.ts';
import {chances} from './policy.ts';
import {pearls,colors,act,empty,materials,goods,artisans,tides,titles,rank,works,price,quantity,prizes,loom,fits,board,depthOpen,canStep,type Move} from './coast.ts';
import {wildlife,scenery,additions} from './art.ts';
import {labels,route,points,distance,links,type XY} from './geography.ts';
import {icon} from './icons.ts';
const el=(id:string)=>document.getElementById(id)!;
const modal=document.querySelector('dialog')!;
const key='ih2.study.bellwether.v1';
let s=empty(),history:Move[]=[],saved:string|null=null,storage='Saved in this browser';
try{
 saved=localStorage.getItem(key);
 if(saved!==null){
  const log=JSON.parse(saved);
  if(!Array.isArray(log))throw Error();
  let draft=empty();
  for(const move of log){
   const next=act(draft,move);
   if(next===draft)throw Error();
   draft=next;
  }
  s=draft;history=log;
 }
}catch{storage='Session only · unavailable or invalid save left untouched'}
let timer=0;
function notice(msg:string){
 el('notice').textContent=msg;
 clearTimeout(timer);timer=window.setTimeout(()=>el('notice').textContent='',3200);
}
let at=s.dive?6:9,pos=points[at],walking=false,zoom=1,frame=0,path:number[]=[],screen='';
const ids=[0,1,2];
const hint=()=>ids.find(i=>!s.survey.includes(i))??(s.choice?7:s.home===null?3:s.book===0?7:s.restored<3&&s.relics>=price[s.restored]?8:6);
const pile=(values:number[])=>`<div class="pile">${materials.map((m,i)=>`<span>${icon(m)}${values[i]} ${m}</span>`).join('')}</div>`;
function refresh(){
 const next=hint();
 el('changes').innerHTML=additions(s);
 el('stats').innerHTML=materials.map((m,i)=>`<span>${icon(m)}${s.stock[i]} ${m}</span>`).join('')+`<span>${icon('relic')}${s.relics} Stars</span>`;
 el('chapter').textContent=s.dive?tides[s.dive.depth]:next<3?`Low-water chart · ${s.survey.length} / 3`:titles[rank(s)]+' · '+s.book+(s.book===1?' ledger':' ledgers');
 el('task').textContent=s.dive?'Recover both seals and reach the exit.':next<3?'Survey the three gold markers.':next===3?'Choose a coastal home.':next===7?'Complete Iona’s harbor orders.':next===8?'Fund a change on the waterfront.':'Explore the vault or visit Iona for more work.';
 el('go').textContent=s.dive?'Resume dive':next===3?'Tour homes':labels[next];
 el('spots').innerHTML=points.slice(0,9).map(([x,y],i)=>`<button class="spot ${i<3&&!s.survey.includes(i)||i===next?'quest':s.survey.includes(i)||s.home===i-3?'done':''} ${at===i?'near':''}" style="left:${x/14.4}%;top:calc(${y/9.4}% + 26px)" data-to="${i}"><span class="label">${s.survey.includes(i)?'✓ ':s.home===i-3?'⌂ ':''}${labels[i]}</span></button>`).join('');
}
el('birds').innerHTML=wildlife();
const gulls=Array.from(el('birds').querySelectorAll<SVGGElement>('.gull')).map(node=>({
 node,x:Number(node.dataset.x),y:Number(node.dataset.y)
}));
let vista=0;
function leaveVista(){
 if(!vista)return;
 window.clearTimeout(vista);vista=0;
 el('window').classList.remove('vista');
 draw();
}
function admire(){
 leaveVista();
 if(s.fleet.moored===null)return;
 el('window').classList.add('vista');
 vista=window.setTimeout(leaveVista,4800);
 draw();
}
function draw(){
 sky.follow(pos,s.friend,walking);
 for(const {node,x,y} of gulls)node.classList.toggle('airborne',Math.hypot(x-pos[0],y-pos[1])<92);
 const w=el('window').clientWidth,h=el('window').clientHeight;
 const k=vista?Math.max(w/1440,h/940,Math.min(1.6,w/315,h/280)):Math.max(w/1440,h/940,w<600?.84:.65)*zoom;
 const viewX=vista?456:pos[0],viewY=vista?784:pos[1]-Math.min(90,h/k*.18);
 const offset=(v:number,length:number,n:number)=>Math.min(0,Math.max(v-length*k,v/2-n*k));
 Object.assign(el('map').style,{width:1440*k+'px',height:940*k+'px',transform:`translate(${offset(w,1440,viewX)}px,${offset(h,940,viewY)}px)`});
 el('hero').setAttribute('x',String(pos[0]-32));el('hero').setAttribute('y',String(pos[1]-72));
 el('hero').setAttribute('viewBox',frame*64+' 0 64 80');
 el('shadow').innerHTML=`<ellipse cx="${pos[0]}" cy="${pos[1]}" rx="17" ry="6" fill="#25383377"/>`;
}
function walk(target:number){
 leaveVista();
 if(walking)return;
 modal.close();el('notice').textContent='';
 if(s.dive)return show('dive');
 const trail=route(at,target);
 walking=true;
 function leg(){
  if(!trail.length){
   walking=false;frame=0;draw();refresh();el('route').setAttribute('points','');
   if(at<9)show('site');
   return;
  }
  el('route').setAttribute('points',[at,...trail].map(i=>points[i].join(',')).join(' '));
  const from=points[at],to=points[trail.shift()!],dx=to[0]-from[0],dy=to[1]-from[1];
  const direction=Math.abs(dx)>Math.abs(dy)?dx>0?14:21:dy>0?0:7;
  const start=performance.now();
  function tick(now:number){
   const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)*.48/distance(from,to)));
   pos=[from[0]+dx*t,from[1]+dy*t];frame=direction+1+Math.floor(now/85)%6;draw();
   if(t<1)requestAnimationFrame(tick);
   else{at=points.indexOf(to);leg()}
  }
  requestAnimationFrame(tick);
 }
 leg();
}
function btn(text:string,action:string,id=-1,enabled=true,primary=false){
 return `<button class="${primary?'primary':''}" data-action="${action}" data-id="${id}" ${enabled?'':'disabled'}>${text}</button>`;
}
const go=(id:number)=>btn(labels[id],'travel',id);
function panel(tag:string,title:string,body:string){
 el('tag').textContent=tag;el('heading').textContent=title;
 el('body').innerHTML=body;
 if(!modal.open)modal.showModal();
}
const jewel=(i:number)=>`<span class="pearl" style="background-color:${colors[i]}"></span> ${pearls[i]} pearl`;
function percent(){
 const cell=new Uint8Array(1);
 do{crypto.getRandomValues(cell)}while(cell[0]>=200);
 return cell[0]%100;
}
const homes=['A pear orchard on the west bank, sheltered by a stream.','A timber lodge beside a lily pond, sheltered by the pines.','A lantern tower and a high garden above the beacon road.'];
function fishing(last:number|null=null){
 screen='fishing';
 panel('Old mooring · '+s.released+' / 3 released','Read the tide',fishPanel(s.released,last)+
  (s.released===shoals.length?go(s.home===null?hint():s.home+3):''));
 if(last!==null)el('body').querySelector<HTMLButtonElement>('[data-action=cast][data-id="'+last+'"]')?.focus();
 else modal.scrollTop=0;
}
function show(page:string){
 leaveVista();
 if(screen!==page){modal.scrollTop=0;path=[]}
 screen=page;
 if(!s.dive&&page==='guild')return panel(seals(s)+' earned seals','Quay guilds',desk.jobs(s));
 if(!s.dive&&page==='colors')return panel(seals(s)+' earned seals','House colors',desk.wardrobe(s));
 if(!s.dive&&page==='shop')return panel('Mossbank · '+s.moss.market.coins+' crowns','Farm & market',marketPanel(s.moss,Date.now()));
 if(!s.dive&&page==='moss')return panel('Woodland trail · Delivery '+(s.moss.runs+1),'Mossbank',woodlandPanel(s.moss,materials));
 if(page==='friends'){
  const open=unlocked(s);
  return panel('Coastal companions · '+open.filter(Boolean).length+' / '+friends.length,'Travel together',
   '<p>Take one friend on the coastal roads. They never change your drops or costs.</p>'+
   friends.map(([name,goal,story],i)=>`<div class="friend"><svg viewBox="-26 -21 52 42" aria-hidden="true">${portrait(i)}</svg><div><h3>${name}</h3><p>${open[i]?story:goal+' to meet this friend.'}</p>${open[i]?btn(s.friend===i?'Walking with you':'Invite '+name,'companion',i,s.friend!==i):''}</div></div>`).join('')+
   (s.friend===null?'':btn('Walk alone','companion',-1))+btn('Back to logbook','log'));
 }
 if(page==='log')return panel('Offline study · '+storage,'Harbor log',`<p id="sky-label" class="muted">${sky.report()}</p>
 ${s.dive||!s.survey.includes(1)?'':btn('Fish at Old mooring · '+s.released+'/3 released','travel',1)}
 ${s.dive?'':btn('Guild orders · '+guildJobs(s).filter(j=>j.ready).length+' ready','guild')}
 ${s.dive?'':btn('Companions · '+(s.friend===null?unlocked(s).filter(Boolean).length+' met':friends[s.friend][0]),'friends')}
 ${s.dive?'':btn(s.book?'Mossbank · Woodland trail':'Mossbank · Bind a ledger to travel','moss',-1,s.book>0)}
 ${s.dive||!s.book?'':btn('Farm & market · '+s.moss.market.coins+' crowns','shop')}
 <p class="sign">${titles[rank(s)]} · ${s.book} ${s.book===1?"ledger":"ledgers"} bound</p>${pile(s.stock)}
 <h3>Trade</h3>${goods.map((m,i)=>s.goods[i]+' '+m).join(' · ')}
 <h3>Lantern procession</h3>${s.book<3?'Bind three ledgers to sponsor a boat.':s.fleet.launched+' voyages · '+Math.min(boats,s.fleet.launched)+' sails · '+sponsors(s.book,s.fleet)+' launches available at Iona’s bench'}
 <h3>Expeditions</h3>${tides.map((t,i)=>t+' × '+s.wins[i]+' ('+s.medals[i]+' charters)').join(' · ')}
 <h3>Waterfront · ${s.relics} stars</h3>${works.map((w,i)=>(s.restored>i?'✓ ':'')+w).join(' · ')}
 <h3>${s.home===null?'No estate':labels[s.home+3]}</h3>${s.designs.length} of 6 designs earned
 <p class="muted">This solo preview has its own progress. No currency or property carries into town. Use Places or walk the roads with arrow keys.</p>`);
 if(page==='places')return panel('Select a destination','Quay roads',labels.slice(0,9).map((_,i)=>go(i)).join(''));
 if(s.dive)return divePanel();
 if(page==='fleet')return panel('Voyage '+(s.fleet.launched+1),'Lantern procession',pier.form(s));
 if(page==='locker'&&s.survey.length===3){
  const open=kitAccess(s);
  return panel('Choose before diving','Dive gear','<p>Equipment stays with you even if you retreat. Switch freely between dives. Pearl odds stay the same.</p>'+
   kits.map((item,i)=>`<div class="friend">${kitArt(i)}<div><h3>${item.name}</h3><p>${item.note}</p>${open[i]?btn(s.kit===i?'Equipped':'Equip '+item.name,'kit',i,i!==s.kit):'<p class="muted">'+item.source+'.</p>'}</div></div>`).join('')+btn('Back to vault','site'));
 }
 if(page==='rack')return rack();
 if(page==='kiln')return panel('Glassworks · Panel '+(s.glass.completed+1),order(s.glass.completed).name,kiln.form(s));
 if(at===1&&s.survey.includes(1))return fishing();
 if(at<3)return panel('Survey · '+(at+1)+'/3',labels[at],`<p class="sign">${['A pale line of ground glass catches the sun.','The mooring ring hums as the tide slips away.','A scrap of sailcloth points across the sound.'][at]}</p>`+(s.survey.includes(at)?'Charted. Supplies collected.':btn(icon(materials[at])+' Mark the tide · +2 '+materials[at],'survey',at,true,true)));
 if(s.survey.length<3)return panel('Uncharted',labels[at],'Finish your low-water chart first.'+go(hint()));
 if(at<=5){
  const [x,y]=points[at],owned=s.home===at-3;
  return panel(owned?'Your estate':'Coastal estates',labels[at],`<svg class="art" viewBox="${x-166} ${y-229} 332 254"><use href="#base"/><use href="#changes"/></svg><p>${homes[at-3]}</p>`+
   (owned?btn('House colors · design a banner','colors'):'')+
   (owned?(s.designs.map(i=>btn((s.display.includes(i)?'Put away ':'Place ')+prizes[i],'display',i)).join('')||'Earn garden designs at Iona’s bench.'):
    (s.home!==null?`<p>Moving releases ${labels[s.home+3]}. All designs move with you.</p>`:'One estate across all towns. Moves are free here.')+btn(s.home===null?'Settle here':'Confirm move','home',at-3,true,true))+
    (owned?'<h3>Gate lights · '+s.relics+' stars</h3><p class="muted">Find a pearl in the vault or trade five stars. Extra finds give two stars each.</p>'+ids.map(i=>s.pearls[i]?btn(jewel(i)+(s.glow===i?' · Extinguish':' · Light'),'light',i):btn(jewel(i)+' · 5 stars','exchange',i,s.relics>=5)).join(''):'')+go(3+(at-2)%3)+go(7));
 }
 if(at===6)return panel('Repeatable expedition','Tide vault','<p>Find both seals, then surface at the arch. Keep all finds and one of each supply on escape. Retreat costs only this dive’s haul. A bonus charter pays a star on escape. Complete 1, 5 and 12 per tier to upgrade your estate badges.</p>'+btn('Dive gear · '+kits[s.kit].name,'locker')+'<p class="muted">'+kits[s.kit].note+'</p>'+tides.map((t,i)=>'<div class="card">'+jewel(i)+' · '+chances[i]+'% on escape'+btn(t+' · '+(depthOpen(s,i)?airAt(s.kit,i)+' air · '+s.wins[i]+' clears':'Clear '+tides[i-1]+' twice'),'dive',i,depthOpen(s,i))+'</div>').join(''));
 if(at===7)return bench();
 return panel('Pier works · '+s.relics+' stars','Rebuild the quay','<p>Bring stars from vaults or bound ledgers.</p>'+works.map((w,i)=>btn(w+(s.restored>i?' ✓':' · '+price[i]+' stars'),'restore',-1,s.restored===i&&s.relics>=price[i])).join('')+go(7)+go(6));
}
function bench(){
 if(s.choice)return panel('Ledger complete · +1 star','Choose a garden design',prizes.map((p,i)=>s.designs.includes(i)?'':btn(p,'choose',i)).join(''));
 const orders=goods.map((g,i)=>{
  const n=quantity(s.book,i),done=s.shipped.includes(i);
  return `<div class="row card"><div><strong>${artisans[i]} · ${n} ${g}</strong><div class="muted">${done?'Delivered':s.packed[i]?'Packed':n+' '+materials[i]+' needed'}</div></div>${done?'✓':s.packed[i]?btn('Deliver','ship',i,true,true):btn('Make','make',i,s.stock[i]>=n)}</div>`;
 }).join('');
 panel('Iona’s bench · Ledger '+(s.book+1),'Harbor orders',pile(s.stock)+(s.book>=3?btn('Lantern procession · '+sponsors(s.book,s.fleet)+' launches','fleet'):'')+(s.book>=2?btn('Glassworks · '+s.glass.completed+' fired','kiln'):'<p class="muted">Bind two ledgers to open the glassworks.</p>')+orders+
 btn(s.designs.length<6?'Bind for a design and a star':'Bind for two stars','bind',-1,s.shipped.length===3,true)+btn('Gather supplies · sorting rack','rack')+go(6));
}
function rack(){
 const {slots,order}=loom(s.gathers);
 panel('Supply shed','Sorting rack',`<p>Follow the sequence below. Start anywhere. Move one slot horizontally or vertically. Use each slot once.</p><div class="pile">${order.map((v,i)=>`<span aria-label="${materials[v]}">${i<path.length?'✓':i+1}${icon(materials[v])}</span>`).join('')}</div><div class="grid loom">`+
 slots.map((v,i)=>{
  const hot=fits(s.gathers,[...path,i]);
  return `<button class="tile ${hot?'hot':path.includes(i)?'chosen':''}" data-action="pick" data-id="${i}" ${hot?'':'disabled'}>${icon(materials[v])}${materials[v]}</button>`;
 }).join('')+'</div>'+btn('Undo','undo',-1,path.length>0)+btn('Collect all three · bonus '+materials[s.gathers%3],'weave',-1,path.length===5,true)+btn('Return to orders','site'));
}
function divePanel(){
 const d=s.dive!;
 const rooms=board(d.seed,d.depth);
 const met=achieved(d,rooms);
 const charter=`<div class="charter">${met?'★':'☆'} ${challenges[d.charter]} · +1 star on escape</div>`;
 const tiles=rooms.map((kind,i)=>{
  const here=d.room===i,seen=d.visited.includes(i),hot=canStep(d,i);
  const label=here?'You':seen&&kind!=='surge'?'Used':({seal:'Seal',relic:'Star',cache:'Cache',air:'+'+kits[d.kit].vent+' air',surge:'−'+kits[d.kit].wave+' air',channel:'Water',entry:'Entry',exit:'Exit'})[kind];
  return `<button data-action="step" data-id="${i}" class="tile ${here?'here':hot?'hot':seen?'seen':''}" ${hot?'':'disabled'}>${icon(here?'here':seen&&kind!=='surge'?'channel':kind)}${label}</button>`;
 }).join('');
 panel(tides[d.depth]+' · '+d.keys+'/2 seals',d.room===3?'The way is clear':d.air+' air left',`<p>${kits[d.kit].name} · Move one square for 1 air. Orange waves cost ${kits[d.kit].wave}. Take both seals to open the exit.</p>${charter}<div class="grid">${tiles}</div>`+
 pile(d.haul)+(d.relic?'★ Star aboard':'')+(d.room===3?btn('Surface and bank haul','leave',-1,true,true):(rooms.some((_,i)=>canStep(d,i))?'':'<p>No moves left.</p>')+btn('Retreat · lose this haul','abort')));
}
function commit(move:Move){
 const charterWon=s.dive&&move.type==='leave'&&achieved(s.dive,board(s.dive.seed,s.dive.depth));
 const bonus=s.dive&&move.type==='leave'&&move.roll<chances[s.dive.depth]?
  (s.pearls[s.dive.depth]?'Duplicate pearl · +2 stars':pearls[s.dive.depth]+' pearl · Gate lights unlocked'):'';
 const next=act(s,move);
 if(next===s)return;
 if(storage.startsWith('Saved')){
  try{
   if(localStorage.getItem(key)!==saved){
    modal.close();notice('Another tab changed the save. Reload to continue.');return;
   }
   saved=JSON.stringify([...history,move]);localStorage.setItem(key,saved);
  }catch{storage='Session only · could not save';notice(storage)}
 }
 history.push(move);s=next;refresh();path=[];
 if(move.type==='cast'){
  const fish=shoals[move.round];
  panel('Catch & release · '+s.released+' / 3',fish.name,
   '<p class="sign">'+fish.note+'</p>'+(s.released===shoals.length?
    '<p>+1 star · Shoal sign earned. It follows you to any coastal home.</p>'+go(s.home===null?hint():s.home+3):
    btn('Read the next tide','fish',-1,true,true)));
  modal.scrollTop=0;
  el('body').querySelector<HTMLButtonElement>('button')?.focus();
  return;
 }
 if(['home','survey','choose','restore','leave','abort'].includes(move.type)){
  modal.close();notice(({home:'Welcome to '+labels[at],survey:at===1&&s.survey.length!==3?'Tide marked · +2 Brass · Return here to fish':s.survey.length===3?'Chart complete · Meet Pipkin in Logbook':'Tide marked · +2 '+materials[at],choose:'Design unlocked · Visit your estate',restore:works[s.restored-1]+' restored',leave:(bonus||'Surfaced · Supplies stored')+(charterWon?' · Charter earned ★':''),abort:'Retreated safely'} as Record<string,string>)[move.type]);return;
 }
 if(move.type==='market'){
  const top=modal.scrollTop;
  show('shop');
  const next=el('body').querySelector<HTMLElement>('[data-job="'+move.job+'"][data-id="'+move.id+'"]:enabled');
  next?.focus({preventScroll:true});modal.scrollTop=top;
  return;
 }
 if(['owl','trail','deliver','plant','rewind','restart'].includes(move.type)){
  show('moss');
  if(move.type==='plant'||move.type==='owl'){
   const list=el('body').querySelector<HTMLDetailsElement>(move.type==='plant'?'.nursery':'.naturalist')!;
   list.open=true;
   list.querySelector('summary')!.focus();
  }else{
   modal.scrollTop=0;
   el('body').querySelector<HTMLElement>('[data-action=deliver],.trailmap button:enabled,[data-action=rewind]:enabled')?.focus({preventScroll:true});
  }
  return;
 }
 if(move.type==='sign'){
  show('guild');
  const result=document.createElement('p');result.className='sign';result.setAttribute('role','status');
  result.textContent='Order sealed · +1 '+materials[move.bonus]+' · '+seals(s)+' seals';
  el('body').prepend(result);modal.scrollTop=0;
  return;
 }
 if(move.type==='fly'){
  modal.close();
  if(s.home!==null)walk(s.home+3);
  return;
 }
 if(move.type==='companion'){
  modal.close();draw();
  notice(s.friend===null?'Walking alone':friends[s.friend][0]+' joined you.');return;
 }
 if(move.type==='launch'||move.type==='moor'){
  modal.close();admire();notice((s.fleet.moored===null?'Mooring cleared':sailName(s.fleet.moored)+' at the west pier')+(move.type==='launch'?' · +1 '+materials[move.bonus]:''));
  return;
 }
 if(move.type==='fire'||move.type==='hang'){
  modal.close();notice(move.type==='fire'?'Glass fired · +1 star · Now at the pier':'New panel on display');return;
 }
 show(s.dive?'dive':'site');
}
function editPanel(type:string,id:number){
 const scroll=modal.scrollTop;
 kiln.update(type,id);
 show('kiln');
 const target=type==='tile'?'[data-action=tile][data-id="'+id+'"]':type==='finish'?'#finish':'[data-action=reset]';
 el('body').querySelector<HTMLElement>(target)?.focus({preventScroll:true});
 modal.scrollTop=scroll;
}
el('body').onchange=e=>{
 const target=e.target;
 if(target instanceof HTMLSelectElement&&target.id==='finish')editPanel('finish',Number(target.value));
};
el('body').onclick=e=>{
 const button=(e.target as Element).closest('button');
 if(!button||button.disabled)return;
 const id=Number(button.dataset.id),type=button.dataset.action!;
 if(type==='fish')return fishing();
 if(type==='cast'){
  if(at!==1||screen!=='fishing')return;
  if(!readCast(s.released,id)?.caught)return fishing(id);
  return commit({type,round:s.released,id});
 }
 if(type==='shop')return show('shop');
 if(type==='market')return commit({type,job:button.dataset.job as Trade['job'],id,quote:Number(button.dataset.quote),time:Date.now()});
 if(type==='owl')return commit({type,show:id===1});
 if(type==='moss')return show('moss');
 if(type==='hint')return panel('Woodland trail · Delivery '+(s.moss.runs+1),'Mossbank',woodlandPanel(s.moss,materials,true));
 if(type==='trail'||type==='plant')return commit({type,id});
 if(type==='rewind'||type==='restart')return commit({type});
 if(type==='deliver')return commit({type,round:id,roll:percent()});
 if(type==='locker')return show('locker');
 if(type==='colors'){desk.start(s);return show('colors')}
 if(type==='guild')return show('guild');
 if(type==='sign')return commit(desk.claim(s,id));
 if(type==='fly')return commit(desk.fly(id));
 if(['supply','dye','cut','mark'].includes(type)){
  const top=modal.scrollTop;
  desk.update(type,id);show(type==='supply'?'guild':'colors');
  el('body').querySelector<HTMLElement>('[data-action="'+type+'"][data-id="'+id+'"]')?.focus({preventScroll:true});
  modal.scrollTop=top;return;
 }
 if(type==='friends'||type==='log')return show(type);
 if(type==='fleet')return show('fleet');
 if(type==='launch')return commit(pier.action());
 if(['paint','stow','cargo','assist','clearhold'].includes(type)){
  const top=modal.scrollTop;
  pier.update(type,id);
  show('fleet');
  el('body').querySelector<HTMLElement>('[data-action="'+type+'"][data-id="'+id+'"]')?.focus({preventScroll:true});
  modal.scrollTop=top;return;
 }
 if(type==='kiln')return show('kiln');
 if(type==='tile'||type==='reset')return editPanel(type,id);
 if(type==='fire')return commit(kiln.action());
 if(type==='travel')return walk(id);
 if(type==='rack'||type==='site')return show(type);
 if(type==='pick'||type==='undo'){
  if(type==='pick')path.push(id);else path.pop();
  return rack();
 }
 commit(type==='leave'?{type,roll:percent()}:type==='weave'?{type,path}:{type,id} as Move);
};
modal.onclose=()=>{if(!modal.open){screen='';path=[]}};
el('spots').onclick=e=>{const b=(e.target as Element).closest('button');if(b)walk(Number(b.dataset.to))};
el('close').onclick=()=>modal.close();
el('go').onclick=()=>walk(hint());
el('places').onclick=()=>{if(!walking)show(s.dive?'dive':'places')};
el('journal').onclick=()=>{if(!walking)show('log')};
el('closer').onclick=()=>{leaveVista();zoom=Math.min(2,zoom+.25);draw()};
el('farther').onclick=()=>{leaveVista();zoom=Math.max(1,zoom-.25);draw()};
window.onresize=draw;
window.onkeydown=e=>{
 if(modal.open||walking||s.dive||e.altKey||e.ctrlKey||e.metaKey)return;
 const delta:Record<string,XY>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
 if(!delta[e.key])return;
 const [a,b]=delta[e.key];
 const options=links.filter(l=>l.includes(at)).map(l=>l[0]===at?l[1]:l[0]);
 const score=(i:number)=>((points[i][0]-pos[0])*a+(points[i][1]-pos[1])*b)/distance(points[i],pos);
 const best=options.sort((x,y)=>score(y)-score(x))[0];
 if(score(best)>0)walk(best);
};
if(document.body.hasAttribute('data-packaged')){
 const [rig,hat]=location.hash.slice(1).split('/');
 const base=el('hero').querySelector('image')!;
 if(['aster','bea','casey','devon'].includes(rig))base.setAttribute('href','/art/travelers/resident-'+rig+'.svg');
 if(['clerk','inkwood','brass','valve'].includes(hat)){
  const overlay=base.cloneNode() as SVGImageElement;
  overlay.setAttribute('href','/art/headwear/'+hat+'.svg');
  el('hero').append(overlay);
 }
}
el('base').innerHTML=scenery();refresh();draw();
if(s.dive)show('dive');
if(!storage.startsWith('Saved'))notice(storage);

// Update timers in place so a focused control never moves during a countdown.
setInterval(()=>{
 if(!modal.open||screen!=='shop'||document.hidden)return;
 const f=s.moss,now=Date.now();
 el('body').querySelectorAll<HTMLElement>('[data-bed]').forEach(row=>{
  const i=Number(row.dataset.bed),p=f.market.beds[i];
  if(!p)return;
  const label=row.querySelector<HTMLElement>('[data-growth]')!,value=bedText(f.market,i,f.runs,now);
  if(label.textContent!==value)label.textContent=value;
  row.querySelector('button')!.disabled=!ripe(p,f.runs,now);
 });
},1000);
