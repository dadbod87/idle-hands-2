import {homeDisplay,homeSlots,type HomeLayout} from '../game/live-home-layout.ts';
import {furnishingCopies,furnishingIcon} from '../game/home-identity.ts';
import {PROPS,type WorkshopState,type PropId} from '../game/live-workshop.ts';

export function floorCells(plot:HomeLayout){
 const placed=homeDisplay(plot);
 return homeSlots(plot.level).map(nook=>({
  id:nook.id,label:nook.label,prop:placed[nook.id]??null,
  row:nook.y<=8?1:2,column:nook.x===19?4:nook.x===13?3:nook.x===10?2:1,
 }));
}

type House=HomeLayout&{yard?:Record<string,PropId|null>};
type Source={area:'bag'|'indoor'|'yard'|'rental';slot:string;label:string};

export function furnitureSources(state:WorkshopState,plot:House,id:PropId,housing:boolean){
 const result:Source[]=[];
 const {available}=furnishingCopies(state,plot,id);
 if(available)result.push({area:'bag',slot:'',label:'Bag · '+available+' free'});
 for(const cell of floorCells(plot))if(cell.prop===id)
  result.push({area:'indoor',slot:cell.id,label:'House · '+cell.label});
 if(housing){
  for(const [slot,item] of Object.entries(plot.yard??{}))if(item===id)
   result.push({area:'yard',slot,label:'Yard · '+slot.replaceAll('-',' ')});
  for(const [slot,item] of Object.entries(state.placements))if(item===id)
   result.push({area:'rental',slot,label:'Rental · '+slot.replaceAll('-',' ')});
 }
 return result;
}

export function sourceKey(source:Source){return source.area+'/'+source.slot;}

// Only select an existing position. Moving or packing an item always requires
// the owner's normal explicit action with the current workshop revision.
export function homeFloor(plot:House,state:WorkshopState,housing:boolean,slot:HTMLSelectElement,prop:HTMLSelectElement){
 const motif=state.commission.motif;
 const origin=document.createElement('select');
 const label=document.createElement('label');
 label.append('Take furniture from',origin);
 let sources:Source[]=[];
 function choices(){
  sources=prop.value?furnitureSources(state,plot,prop.value as PropId,housing):[];
  origin.replaceChildren(...sources.map(item=>new Option(item.label,sourceKey(item))));
  label.hidden=sources.length<2;
 }
 choices();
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
  const from=sources.find(choice=>sourceKey(choice)===origin.value);
  for(const {button,cell,image} of buttons){
   const active=slot.value===cell.id;
   const moving=from?.area==='indoor'&&from.slot===cell.id;
   button.toggleAttribute('data-origin',moving);
   const shown=cell.prop||(active&&from&&proposed);
   button.setAttribute('aria-pressed',String(active));
   button.setAttribute('aria-label',cell.label+' · '+(cell.prop?PROPS[cell.prop].name:'empty'));
   image.hidden=!shown;
   if(shown)image.src=furnishingIcon(shown,motif);
   image.classList.toggle('proposed',!cell.prop);
   if(active)note.textContent=cell.label+' · '+(cell.prop?PROPS[cell.prop].name+' is here. Return it to your bag to make room.':
    from?'Previewing '+PROPS[proposed].name+' from '+from.label+'. Use Place above to confirm.':
    proposed?'Return a copy to your bag first.':'Empty.');
  }
 }
 slot.addEventListener('change',update);
 prop.addEventListener('change',()=>{choices();update();});
 origin.addEventListener('change',update);
 root.append(summary,label,grid,note);
 update();
 return {root,source:()=>origin.value};
}
