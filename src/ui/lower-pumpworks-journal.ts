import {lowerReturn} from '../game/lower-return.ts';
import {LOWER_LOOT, type LowerProgress, type LowerView} from '../game/lower-pumpworks.ts';
import {isLowerRoom} from '../game/lower-pumpworks-room.ts';
import type {Point,Room,Stop} from '../game/world.ts';

export function readyGuardedChests(room:Room,progress:LowerProgress|null){
  if(!progress||!isLowerRoom(room))return [];
  return Object.values(LOWER_LOOT).filter(chest=>
    chest.room===room&&chest.guard&&progress[chest.guard]&&!progress[chest.field]);
}

export function lowerPumpworksJournal(options:{
  view:LowerView|null;
  now:()=>number;
  load:()=>Promise<LowerView>;
  room:Room;
  position:Point;
  stops:readonly Stop[];
  focusReward:(stop:string)=>void;
  returnLabel:string;
  go:()=>void;
}){
  const card=document.createElement('details');
  card.className='places-group depths-journal-report';
  card.hidden=true;

  const ready=document.createElement('div');
  ready.hidden=true;
  const distanceTo=(id:string)=>{
    const point=options.stops.find(stop=>stop.id===id)?.point;
    return point?Math.hypot(point.x-options.position.x,point.y-options.position.y):Infinity;
  };

  function render(view:LowerView){
    const progress=view.progress;
    if(!isLowerRoom(options.room)&&progress.revision===0)return;
    const available=readyGuardedChests(options.room,progress).sort((a,b)=>distanceTo(a.stop)-distanceTo(b.stop));
    for(const chest of available){
      const reward=document.createElement('section');
      reward.className='journal-ready-return depths-ready-chest';
      reward.dataset.readyReward=chest.stop;
      const heading=document.createElement('h3');
      heading.textContent=chest.name+' unlocked';
      const find=document.createElement('button');
      find.type='button';
      find.className='destination';
      find.textContent='Show on route card';
      find.setAttribute('aria-label','Find '+chest.name+' on the route card');
      find.onclick=()=>options.focusReward(chest.stop);
      reward.append(heading,find);
      ready.append(reward);
    }
    ready.hidden=available.length===0;
    const chests=Object.values(LOWER_LOOT);
    const collected=chests.filter(chest=>progress[chest.field]).length;
    const summary=document.createElement('summary');
    summary.textContent='Lower Pumpworks · '+collected+'/'+chests.length+' chests';
    const list=document.createElement('dl');
    for(const chest of chests){
      const name=document.createElement('dt'),status=document.createElement('dd');
      name.textContent=chest.name;
      status.textContent=progress[chest.field]?(chest.field==='kilnClaim'?'Collected · Patchwork Screen pattern learned':'Collected'):chest.guard&&!progress[chest.guard]?'Guarded':'Ready to open';
      list.append(name,status);
    }
    const note=document.createElement('p');
    note.textContent=progress.liftOpen?'Freight lift shortcut open.':'The freight lift opens from the lower sluice.';
    const restore=document.createElement('p');
    restore.textContent='Rest at the lamplit bench to restore Health and Mana.';
    const route=document.createElement('button');
    route.type='button';
    route.className='destination';
    route.textContent=options.returnLabel;
    route.onclick=options.go;
    const resume=document.createElement('section');
    resume.setAttribute('aria-label','Expedition notes');
    const update=()=>{
      const lines=lowerReturn(view,options.now());
      resume.replaceChildren(...lines.map(text=>{
        const line=document.createElement('p');
        line.textContent=text;
        return line;
      }));
    };
    card.ontoggle=()=>{if(card.open)update();};
    card.append(summary,route,resume,list,note,restore);
    card.hidden=false;
  }

  if(options.view)render(options.view);
  else void options.load().then(view=>{if(card.isConnected)render(view);}).catch(()=>{
    if(!card.isConnected)return;
    const retry=document.createElement('summary');
    retry.textContent='Lower Pumpworks · Reopen Journal to retry loading your route';
    card.append(retry);
    card.hidden=false;
  });
  return {card,ready};
}
