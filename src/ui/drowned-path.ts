import {bellHouse} from './bell-house.ts';
import {atPond,crossingHint,beside,DIRECTIONS,initialCrossing,stone,type Direction} from '../game/drowned-path.ts';
import type {WickGarden,WickPlace} from '../game/wick-garden.ts';

const prose=[
 'Behind the first bell, a mason has scratched ten names into the stone. One belongs to Mara.',
 'A rope trails from the second bell. The loose end is tied with the same knot the children learned.',
 'The deepest bell sounds underwater. Something stirs in the seed vault to the northeast.'
];
export function drownedPath(host:HTMLElement,garden:WickGarden,place:WickPlace,walk:()=>void,move:(d:Direction)=>Promise<WickGarden>,cue?:(kind:'bell'|'gather')=>void){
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
  content.replaceChildren(bellHouse(state.crossing?.bells??0,!!state.tideSeed));
  if(state.tideSeed){
   write('A silver pod splits in your palm. You learned to grow tide lilies. Return to Willow meadow and plant one for two blossoms in 90 minutes.');
   write('Seed lineage · Founders’ vault · '+(state.tideHarvests??0)+' lily harvests');
   return;
  }
  if(!atPond(place)){
   write('Three memories agree on one thing. There is a bell house beneath Founders’ pond. Bring your lantern to the bank.');
   const b=document.createElement('button');b.type='button';b.textContent='Follow the drowned path';b.onclick=walk;content.append(b);return;
  }
  const c=state.crossing??initialCrossing();
  write('Move your light onto all three bells, then enter the vault in the northeast. Your path is saved after every step.');
  const board=document.createElement('div');board.setAttribute('aria-hidden','true');
  board.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin:10px 0';
  for(let i=0;i<35;i++){
   const tile=stone(i),self=i===c.at;
   const known=c.seen.some(n=>Math.abs(i%7-n%7)+Math.abs(Math.floor(i/7)-Math.floor(n/7))<=1);
   const cell=document.createElement('span');
   const bell='123'.includes(tile)&&!!(c.bells&(1<<(Number(tile)-1)));
   cell.style.cssText='display:grid;place-items:center;aspect-ratio:1;border-radius:5px;font:bold 18px Georgia;color:'+(self?'#183137':'#f9e4a5')+';background:'+(self?'#ffdb88':!known?'#0d202c':tile==='#'?'#164153':bell?'#8b643b':c.seen.includes(i)?'#367574':'#335765');
   cell.textContent=self?'✦':!known?'':tile==='#'?'≈':tile==='V'?'V':tile==='S'?'⌂':tile==='.'?'·':bell?'✓':tile;
   board.append(cell);
  }
  content.append(board);
  const directions=Object.keys(DIRECTIONS) as Direction[];
  const status=write('Row '+(Math.floor(c.at/7)+1)+', column '+(c.at%7+1)+' · '+[1,2,4].filter(bit=>c.bells&bit).length+' / 3 bells. '+message);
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
   const tile=stone(beside(c.at,d));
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
     if(rang)cue?.('bell');
     if(state.tideSeed)cue?.('gather');
     draw(rang?prose[Number(tile)-1]+(state.crossing!.bells===7?' The vault opens to the northeast.':''):'');
     const focus=content.querySelector<HTMLButtonElement>('button[data-step="'+d+'"]:not(:disabled)')??content.querySelector<HTMLButtonElement>('button[data-step]:not(:disabled)')??heading;
     focus.focus({preventScroll:true});
    }catch{status.textContent='Reopen Atlas to check your last confirmed step.';}
   };
   b.dataset.step=d;buttons.set(d,b);controls.append(b);
  }
 }
 draw();
}
