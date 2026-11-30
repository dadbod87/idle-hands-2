import {LOWER_LOOT, type LowerProgress, type LowerView} from '../game/lower-pumpworks.ts';

export function lowerPumpworksJournal(options:{
  progress:LowerProgress|null;
  load:()=>Promise<LowerView>;
  inside:boolean;
  returnLabel:string;
  go:()=>void;
}){
  const card=document.createElement('details');
  card.className='places-group depths-journal-report';
  card.hidden=true;

  function render(progress:LowerProgress){
    if(!options.inside&&progress.revision===0)return;
    const chests=Object.values(LOWER_LOOT);
    const collected=chests.filter(chest=>progress[chest.field]).length;
    const summary=document.createElement('summary');
    summary.textContent='Lower Pumpworks · '+collected+'/'+chests.length+' chests';
    const list=document.createElement('dl');
    for(const chest of chests){
      const name=document.createElement('dt'),status=document.createElement('dd');
      name.textContent=chest.name;
      status.textContent=progress[chest.field]?'Collected':chest.guard&&!progress[chest.guard]?'Guarded':'Uncollected';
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
    card.append(summary,list,note,restore,route);
    card.hidden=false;
  }

  if(options.progress)render(options.progress);
  else void options.load().then(view=>{if(card.isConnected)render(view.progress);}).catch(()=>{});
  return card;
}
