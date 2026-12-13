import {POND_NOTES,type PondNote} from '../audio/pond-bells.ts';
import {bellHouse} from './bell-house.ts';
import {atPond,TIDES,nextTide,nextSong,wantedBell,crossingHint,beside,DIRECTIONS,initialCrossing,stone,type Direction} from '../game/drowned-path.ts';
import type {WickAction,WickGarden,WickPlace} from '../game/wick-garden.ts';

const verses=[
 'Mara unfolds a wet timetable. Someone penciled a second departure between midnight and one.',
 '“That was my brother’s watch.” Mara holds the page to the light. Ten small handprints shine through, just like the ones on the skiff.',
 'The last bell brings back his reply. “All ten aboard. Tell my sister I kept the light.” Mara ties a brass crown around your lantern.'
];
const prose=[
 'Behind the first bell, a mason has scratched ten names into the stone. One belongs to Mara.',
 'A rope trails from the second bell. The loose end is tied with the same knot the children learned.',
 'The deepest bell sounds underwater. Something stirs in the seed vault to the northeast.'
];
export function drownedPath(host:HTMLElement,garden:WickGarden,place:WickPlace,walk:()=>void,move:(d:WickAction)=>Promise<WickGarden>,refresh:()=>void,cue?:(kind:PondNote|'gather')=>void){
 const box=document.createElement('section');host.append(box);
 box.style.cssText='color:#fce7ae;background:linear-gradient(#152d3c,#124844);border:1px solid #968058;border-radius:14px;padding:14px;margin:12px 0';
 let state=garden;
 function write(text:string,tag='p'){
  const el=document.createElement(tag);el.textContent=text;el.style.color='inherit';content.append(el);return el;
 }
 const heading=document.createElement('h3');heading.textContent='The Drowned Path';heading.style.color='inherit';box.append(heading);
 heading.tabIndex=-1;
 const content=document.createElement('div');box.append(content);
 function draw(message=''){
  content.replaceChildren(bellHouse(state.crossing?.bells??0,!!state.tideSeed&&!state.diving));
  if(state.tideSeed&&!state.diving){
   if(state.dives)write('Crossings completed · '+state.dives+' · Last dive '+(state.crossing?.steps??0)+' steps');
   if(!state.dives)write('A silver pod splits in your palm. You learned to grow tide lilies. Return to Willow meadow and plant one for two blossoms per harvest.');
   write('Seed lineage · Founders’ vault · '+(state.tideHarvests??0)+' lily harvests');
   const chart=nextTide(state),site=TIDES[chart];
   write('Lantern glass · '+TIDES[state.glass??0].glass);
   let pending=false;
   const choose=(text:string,action:WickAction)=>{
    const b=document.createElement('button');b.type='button';b.textContent=text;
    b.onclick=async()=>{
     if(pending)return;
     pending=true;
     try{state=await move(action);if(box.isConnected)refresh();}
     catch{write('Reopen Atlas to check your last action.');}
    };
    content.append(b);
   };
   for(const [i,tide] of TIDES.entries()){
    if(state.best?.[i])write(tide.name+' · Best route in '+state.best[i]+' steps');
    if(i<=(state.dives??0)&&i!==(state.glass??0))choose('Wear '+tide.glass,('glass'+i) as WickAction);
   }
   write('Next dive · '+site.name+' · '+site.glass+' glass. Bring one bloom to the pond. Your lantern keeps your place between visits.');
   const songs=state.songs??0;
   if((state.dives??0)>=3){
    write('Bell songs · '+songs+' completed · '+(songs>=3?'Brass crown earned · Bell pearl dye ready in your Wardrobe':'Finish three to crown your lantern'));
    if(songs&&state.crossing?.score){
     const last=state.crossing;
     if(songs<=3)write(verses[songs-1]);
     write('Best for '+TIDES[last.chart!].name+' · '+last.score+' · '+state.songBest?.[last.chart+'-'+last.score]+' steps');
    }
    if(songs){
     const journal=document.createElement('details');
     const summary=document.createElement('summary');
     summary.textContent='The last watch · '+Math.min(songs,3)+' / 3 pages';
     summary.style.cssText='cursor:pointer;padding:12px 0';
     journal.append(summary);
     for(const line of verses.slice(0,songs)){
      const page=document.createElement('p');page.textContent=line;journal.append(page);
     }
     content.append(journal);
    }
    const best=state.songBest?.[chart+'-'+nextSong(state)];
    if(best)write('Your record for the next song · '+best+' steps');
    write('Optional route · '+nextSong(state).split('').join(' → ')+'. Bells only ring in order. Other bells are safe to cross. Choose one route for one bloom.');
   }
   if(!state.flowers)write('Grow a grave bloom or tide lily at Willow meadow to dive again.');
   if(state.flowers>0){
    if(atPond(place)){
     choose('Dive into '+site.name+' · 1 bloom','dive');
     if((state.dives??0)>=3)choose('Play the bell song · 1 bloom','song');
    }
    else{
     const route=document.createElement('button');route.type='button';route.textContent='Take a bloom to the pond';route.onclick=walk;content.append(route);
    }
   }
   return;
  }
  if(!atPond(place)){
   write(state.diving?'Your expedition is waiting at the pond. Return without spending another flower.':'Three memories agree on one thing. There is a bell house beneath Founders’ pond. Bring your lantern to the bank.');
   const b=document.createElement('button');b.type='button';b.textContent='Follow the drowned path';b.onclick=walk;content.append(b);return;
  }
  const c=state.crossing??initialCrossing();
  const chart=c.chart??0;
  heading.textContent=chart===0?'The Drowned Path':TIDES[chart].name;
  write('Move your light onto all three bells, then enter the vault in the northeast. Your path is saved after every step.');
  if(c.score)write('Bell song · '+c.score.split('').join(' → ')+' · '+(wantedBell(c)?'Find bell '+wantedBell(c):'Enter the vault'));
  if(c.score&&cue){
   const play=document.createElement('button');play.type='button';
   play.textContent='Hear the sequence';
   play.onclick=async()=>{
    if(play.disabled)return;
    play.disabled=true;
    for(const n of c.score!){
     if(!play.isConnected||document.hidden)break;
     play.textContent='Bell '+n;
     cue(POND_NOTES[Number(n)-1]);
     await new Promise(resolve=>setTimeout(resolve,540));
    }
    play.textContent='Hear the sequence';play.disabled=false;
   };
   content.append(play);
  }
  const board=document.createElement('div');board.setAttribute('aria-hidden','true');
  board.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin:10px 0';
  for(let i=0;i<35;i++){
   const tile=stone(i,chart),self=i===c.at;
   const known=c.seen.some(n=>Math.abs(i%7-n%7)+Math.abs(Math.floor(i/7)-Math.floor(n/7))<=1);
   const cell=document.createElement('span');
   const bell='123'.includes(tile)&&!!(c.bells&(1<<(Number(tile)-1)));
   cell.style.cssText='display:grid;place-items:center;aspect-ratio:1;border-radius:5px;font:bold 18px Georgia;color:'+(self?'#183137':'#f9e4a5')+';background:'+(self?'#ffdb88':!known?'#0d202c':tile==='#'?'#164153':bell?'#8b643b':c.seen.includes(i)?'#367574':'#335765');
   cell.textContent=self?'✦':!known?'':tile==='#'?'≈':tile==='V'?'V':tile==='S'?'⌂':tile==='.'?'·':bell?'✓':tile;
   board.append(cell);
  }
  content.append(board);
  const directions=Object.keys(DIRECTIONS) as Direction[];
  const status=write((c.steps??0)+' steps · Row '+(Math.floor(c.at/7)+1)+', column '+(c.at%7+1)+' · '+[1,2,4].filter(bit=>c.bells&bit).length+' / 3 bells. '+message);
  status.setAttribute('role','status');
  const controls=document.createElement('div');controls.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px';content.append(controls);
  const hint=document.createElement('button');hint.type='button';hint.textContent='Listen for an echo';
  hint.onclick=()=>{const d=crossingHint(c);if(d)status.textContent=(c.bells===7?'A draft from the vault':'A faint chime')+' leads '+d+'.';};
  content.append(hint);
  const keys:Record<string,Direction>={ArrowUp:'north',ArrowDown:'south',ArrowLeft:'west',ArrowRight:'east'};
  const buttons=new Map<Direction,HTMLButtonElement>();
  controls.onkeydown=e=>{
   const direction=keys[e.key];
   if(!direction||e.altKey||e.ctrlKey||e.metaKey)return;
   e.preventDefault();e.stopPropagation();if(!e.repeat)buttons.get(direction)?.click();
  };
  let busy=false;
  for(const d of directions){
   const tile=stone(beside(c.at,d),chart);
   const b=document.createElement('button');b.type='button';b.style.cssText='min-width:0;white-space:normal;min-height:44px;padding:6px';
   b.textContent=d[0].toUpperCase()+d.slice(1)+(tile==='V'?' · Vault':tile&&'123'.includes(tile)?' · Bell '+tile:'');
   b.disabled=!tile||tile==='#'||(tile==='V'&&c.bells!==7);
   b.onclick=async()=>{
    if(busy)return;
    busy=true;
    try{
     state=await move(d);
     if(!box.isConnected)return;
     const rang=state.crossing!.bells!==c.bells;
     if(rang)cue?.(POND_NOTES[Number(tile)-1]);
     if(state.tideSeed&&!state.diving)cue?.('gather');
     const silent=c.score&&!rang&&'123'.includes(tile)&&!(c.bells&(1<<(Number(tile)-1)));
     draw(silent?'Bell '+tile+' stays quiet. Find bell '+wantedBell(c)+' first.':rang?(chart===0?prose[Number(tile)-1]:'A shard of '+TIDES[chart].glass+' glass answers the bell.')+(state.crossing!.bells===7?' The vault opens to the northeast.':''):'');
     const focus=content.querySelector<HTMLButtonElement>('button[data-step="'+d+'"]:not(:disabled)')??content.querySelector<HTMLButtonElement>('button[data-step]:not(:disabled)')??heading;
     focus.focus({preventScroll:true});
    }catch{status.textContent='Reopen Atlas to check your last confirmed step.';}
   };
   b.dataset.step=d;buttons.set(d,b);controls.append(b);
  }
 }
 draw();
}
