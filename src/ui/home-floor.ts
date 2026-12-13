import {homeDisplay,homeSlots,type HomeLayout} from '../game/live-home-layout.ts';
import {furnishingIcon} from '../game/home-identity.ts';
import {PROPS,type WorkshopState,type PropId} from '../game/live-workshop.ts';

export function floorCells(plot:HomeLayout){
 const placed=homeDisplay(plot);
 return homeSlots(plot.level).map(nook=>({
  id:nook.id,label:nook.label,prop:placed[nook.id]??null,
  row:nook.y<=8?1:2,column:nook.x===19?4:nook.x===13?3:nook.x===10?2:1,
 }));
}

// Only select an existing position. Moving or packing an item always requires
// the owner's normal explicit action with the current workshop revision.
export function homeFloor(plot:HomeLayout,motif:WorkshopState['commission']['motif'],slot:HTMLSelectElement,prop:HTMLSelectElement){
 const root=document.createElement('details');
 root.className='home-floor';
 const summary=document.createElement('summary');
 const cells=floorCells(plot);
 summary.textContent='Room layout · '+cells.filter(cell=>!cell.prop).length+' of '+cells.length+' free';
 const grid=document.createElement('div');
 grid.style.setProperty('--nooks',String(cells.length/2));
 const note=document.createElement('p');
 note.setAttribute('role','status');
 const buttons=cells.map(cell=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.homeNook=cell.id;
  button.style.gridColumn=String(cell.column);
  button.style.gridRow=String(cell.row);
  const image=document.createElement('img');
  image.alt='';
  image.width=38;image.height=38;
  const caption=document.createElement('span');
  caption.textContent=cell.column===4?'Annex':cell.id.split('-')[1];
  button.append(image,caption);
  button.onclick=()=>{
   slot.value=cell.id;
   slot.dispatchEvent(new Event('change',{bubbles:true}));
  };
  grid.append(button);
  return {button,cell,image};
 });
 function update(){
  const proposed=prop.value as PropId;
  for(const {button,cell,image} of buttons){
   const active=slot.value===cell.id;
   const shown=cell.prop||(active&&proposed);
   button.setAttribute('aria-pressed',String(active));
   button.setAttribute('aria-label',cell.label+' · '+(cell.prop?PROPS[cell.prop].name:'empty'));
   image.hidden=!shown;
   if(shown)image.src=furnishingIcon(shown,motif);
   image.classList.toggle('proposed',!cell.prop);
   if(active)note.textContent=cell.label+' · '+(cell.prop?PROPS[cell.prop].name+' is here. Return it to your bag to make room.':
    proposed?'Previewing '+PROPS[proposed].name+'. Use Place above to confirm.':'Empty.');
  }
 }
 slot.addEventListener('change',update);
 prop.addEventListener('change',update);
 root.append(summary,grid,note);
 update();
 return root;
}
