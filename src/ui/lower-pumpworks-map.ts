import {LOWER_RECOVERY_STOP} from '../game/lower-recovery.ts';
import {ANNEX_STOPS} from '../game/survey-annex.ts';
import {LOWER_LOOT, type LowerProgress} from '../game/lower-pumpworks.ts';
import {COLLECTOR_BELL, COLLECTOR_SALVAGE_TRAY, levelFor, lowerAreaAt, LIFT_BOTTOM_ID, LIFT_TOP_ID, LOWER_ROOMS, SLUICE_WAYMARKS, WHEELHOUSE_CATWALK, WHEELHOUSE_GUIDE, type LowerRoom} from '../game/lower-pumpworks-room.ts';
import type {Point, Stop} from '../game/world.ts';
import './lower-pumpworks-map.css';

const routeOrder={
  'pumpworks-depths':['depths-stairs-down','depths-bench','depths-exit',LIFT_TOP_ID,'depths-tool-chest',ANNEX_STOPS.intake.id,'depths-gallery','depths-mite-cache','depths-archive','depths-archive-chest'],
  'pumpworks-sluice':['depths-stairs-up',LIFT_BOTTOM_ID,'depths-kiln-chest','depths-spillway',COLLECTOR_SALVAGE_TRAY.id,COLLECTOR_BELL.id,'depths-collector-chest'],
} satisfies Record<LowerRoom,readonly string[]>;
const floorInk={safe:'#d7bc7c',work:'#aaa274',water:'#72978b',danger:'#b57d62'};
const svgNamespace='http://www.w3.org/2000/svg';

function dashedTrail(map:SVGElement,points:readonly Point[]){
  const d='M'+points.map(({x,y})=>x+' '+y).join(' L');
  paint(map,'path',{d,fill:'none',stroke:'#253831','stroke-width':.9});
  paint(map,'path',{d,fill:'none',stroke:'#fff0bc','stroke-width':.46,'stroke-dasharray':'1.15 .7'});
}

function paint(parent:SVGElement,name:string,attributes:Record<string,string|number>,label?:string){
  const part=document.createElementNS(svgNamespace,name);
  for(const [key,value] of Object.entries(attributes))part.setAttribute(key,String(value));
  if(label)part.textContent=label;
  parent.append(part);
  return part;
}

export function lowerPumpworksMap(
  room:LowerRoom,feet:Point,stops:readonly Stop[],progress:LowerProgress|null,walk:(stop:Stop)=>void,
){
  const section=document.createElement('section');
  section.className='depths-route';
  const heading=document.createElement('h3');
  heading.textContent=room===LOWER_ROOMS[0]?'Lower Pumpworks routes':'Lower sluice routes';
  section.setAttribute('aria-label',heading.textContent);
  const figure=document.createElement('figure');
  const map=document.createElementNS(svgNamespace,'svg');
  const {world,spaces,passages}=levelFor(room);
  map.setAttribute('viewBox','2 1 '+(world.width-4)+' '+(world.height-2));
  map.setAttribute('aria-hidden','true');
  const caption=document.createElement('figcaption');
  const area=lowerAreaAt(room,feet);
  caption.textContent='◆ You are here · '+(area?.name??'Connecting passage');
  caption.append(room===LOWER_ROOMS[0]
    ?' · Dashed path leads from the landing to the stairs.'
    :' · Dashed path joins the Kiln and Spillway.');
  figure.append(map,caption);
  for(const [x,y,width,height] of passages)paint(map,'rect',{x,y,width,height,fill:'#89886b'});
  for(const space of spaces){
    const [x,y,width,height]=space.bounds;
    paint(map,'rect',{x,y,width,height,fill:floorInk[space.kind]});
  }
  if(room===LOWER_ROOMS[1]){
    for(const [x,y,width,height] of WHEELHOUSE_CATWALK)paint(map,'rect',{x,y,width,height,fill:'#c89260'});
    dashedTrail(map,WHEELHOUSE_GUIDE.map(([x,y])=>({x,y})));
  }else{
    dashedTrail(map,SLUICE_WAYMARKS.map(({x,y})=>({x:x+.5,y:y+.5})));
  }
  if(area){
    const [x,y,width,height]=area.bounds;
    paint(map,'rect',{x:x+.3,y:y+.3,width:width-.6,height:height-.6,fill:'none',stroke:'#fff0bc','stroke-width':.4});
  }
  const pins=document.createElement('div');
  pins.className='depths-route-list';
  const revealStop=(target:HTMLButtonElement)=>{
    requestAnimationFrame(()=>{
      const panel=pins.closest('dialog'),header=panel?.querySelector('.dialog-head');
      if(!panel?.open||!header||document.activeElement!==target)return;
      const top=header.getBoundingClientRect().bottom+8,bottom=panel.getBoundingClientRect().bottom-8;
      const entry=target.closest('.depths-route-entry')!.getBoundingClientRect();
      const region=entry.height<=bottom-top?entry:target.getBoundingClientRect();
      if(region.top<top)panel.scrollTop+=region.top-top;
      else if(region.bottom>bottom)panel.scrollTop+=region.bottom-bottom;
    });
  };
  pins.addEventListener('focusin',event=>{
    const target=event.target;
    if(target instanceof HTMLButtonElement&&target.matches(':focus-visible'))revealStop(target);
  });
  const updateList:Array<(next:LowerProgress|null)=>void>=[];
  const marks=new Map<string,SVGElement>();
  let recalled:string|undefined,hovered:string|undefined,focused:string|undefined;
  const spotlight=()=>{
    const selected=focused??hovered??recalled;
    for(const [id,mark] of marks)mark.toggleAttribute('data-spotlight',id===selected);
  };
  const ordered=[...routeOrder[room],LOWER_RECOVERY_STOP].flatMap(id=>stops.filter(stop=>stop.id===id));
  for(const [index,stop] of ordered.entries()){
    const x=stop.point.x+.5,y=stop.point.y+.5;
    const isRecovery=stop.id===LOWER_RECOVERY_STOP;
    const routeNumber=isRecovery?'R':String(index+1);
    const mark=paint(map,'g',{transform:`translate(${x} ${y})`,'data-route-marker':stop.id});
    marks.set(stop.id,mark);
    paint(mark,'circle',{class:'depths-map-spotlight',cx:0,cy:0,r:2.2,fill:'none',stroke:'#fff0bc','stroke-width':.52});
    paint(mark,'circle',{class:'depths-map-pin',cx:0,cy:0,r:1.5,fill:isRecovery?'#e8c68e':'#faf0cf',stroke:'#253831','stroke-width':.26});
    paint(mark,'text',{x:0,y:.55,'text-anchor':'middle',fill:'#253831','font-size':1.76,'font-weight':'bold'},routeNumber);
    const entry=document.createElement('div');
    entry.className='depths-route-entry';
    const button=document.createElement('button');
    button.type='button';
    button.className='destination depths-route-stop';
    button.dataset.destination=stop.id;
    button.setAttribute('aria-label','Walk to '+stop.name);
    const number=document.createElement('span');
    number.className='depths-route-number';
    number.setAttribute('aria-hidden','true');
    number.textContent=routeNumber;
    const label=document.createElement('span');
    label.textContent=stop.name;
    const award=Object.values(LOWER_LOOT).find(loot=>loot.stop===stop.id);
    if(award){
      paint(mark,'circle',{class:'depths-map-chest-badge',cx:1.32,cy:-1.23,r:.81,fill:'#253831'});
      paint(mark,'path',{class:'depths-map-chest-lock',d:'M1,-1.21h.64v.43H1z M1.12,-1.21v-.23a.2,.2 0 0 1 .4,0v.23',
        fill:'none',stroke:'#fff0bc','stroke-width':.13});
      paint(mark,'path',{class:'depths-map-chest-check',d:'M.98,-1.22l.24,.23 .45,-.54',
        fill:'none',stroke:'#fff0bc','stroke-width':.18,'stroke-linecap':'round','stroke-linejoin':'round'});
    }
    entry.onpointerenter=()=>{hovered=stop.id;spotlight();};
    entry.onpointerleave=()=>{hovered=undefined;spotlight();};
    button.onfocus=()=>{focused=stop.id;spotlight();};
    button.onblur=()=>{focused=undefined;spotlight();};
    const detail=document.createElement('small');
    detail.id='depths-route-detail-'+stop.id;
    updateList.push(next=>{
      let status='';
      if(stop.id===LOWER_RECOVERY_STOP)status=stop.text;
      else if(stop.id===LIFT_TOP_ID)status=next?.liftOpen?'Shortcut open':next?'Opens from below':'Checking latch…';
      else if(stop.id===LIFT_BOTTOM_ID)status=next?.liftOpen?'Return to the landing':'Unlatch from here';
      else if(stop.id==='depths-exit')status='Exit to the survey locker';
      else if(stop.id==='depths-bench')status='Restore Health and Mana';
      else if(stop.id===ANNEX_STOPS.intake.id)status=next?.archiveClaim?'Survey Annex · use your chart':'Survey Annex · needs the Archive chart';
      else if(stop.id==='depths-archive')status='Pass west for the stairs';
      else if(stop.id==='depths-stairs-down')status='Walk around uncleared chambers';
      else if(stop.id===COLLECTOR_BELL.id)status=next?.collectorClaim?'Optional rematch':'Unlocks after your trophy';
      else if(stop.id===COLLECTOR_SALVAGE_TRAY.id)status=next?.rematchSalvage?.ready?'1 Scrap ready':next?.collectorClaim?'Earned in rematches':'Unlocks after your trophy';
      else if(award)status=!next?'Checking chest…':next[award.field]?'Collected':award.guard&&!next[award.guard]?
        (award.guard==='miteCleared'?'Guarded by the Filter mite':award.guard==='crawlerCleared'?'Guarded by the valve crawler':'Guarded by the Collector'):award.guard?'Ready to open':'Optional salvage';
      else if(stop.id==='depths-gallery'&&next&&!next.miteCleared)status='Filter mite territory';
      if(detail.textContent!==status){
        detail.textContent=status;
        if(status)button.setAttribute('aria-describedby',detail.id);
        else button.removeAttribute('aria-describedby');
      }
      detail.hidden=!status;
      const guarded=!!(award?.guard&&!next?.[award.guard]);
      button.disabled=guarded;
      const stage=award&&next?(next[award.field]?'collected':guarded?'guarded':'ready'):null;
      if(stage&&mark.getAttribute('data-chest-stage')!==stage)mark.setAttribute('data-chest-stage',stage);
      else if(!stage)mark.removeAttribute('data-chest-stage');
    });
    button.append(label);
    button.onclick=()=>walk(stop);
    entry.append(number,button,detail);
    if(isRecovery)pins.prepend(entry);
    else pins.append(entry);
  }
  const x=feet.x+.5,y=feet.y+.5;
  paint(map,'path',{d:`M ${x},${y-1.65} L ${x+1.65},${y} ${x},${y+1.65} ${x-1.65},${y} Z`,
    fill:'#ffda77',stroke:'#253831','stroke-width':.35});
  section.append(heading,figure,pins);
  let current:LowerProgress|null|undefined;
  const updateProgress=(next:LowerProgress|null)=>{
    if(current!==undefined&&current?.revision===next?.revision)return;
    current=next;
    for(const update of updateList)update(next);
  };
  updateProgress(progress);
  const focusStop=(id:string)=>{
    const target=pins.querySelector<HTMLButtonElement>('button[data-destination="'+CSS.escape(id)+'"]:enabled');
    if(!target)return;
    recalled=id;
    target.closest('.depths-route-entry')?.setAttribute('data-route-target','');
    spotlight();
    target.focus({preventScroll:true});
    revealStop(target);
  };
  return {element:section,updateProgress,focusStop};
}
