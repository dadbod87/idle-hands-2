import {frameAvailable,frames,type Frame} from '../game/print-frame.ts';

export function framePicker(selected:Frame,rights:Parameters<typeof frameAvailable>[1],fit:(id:Frame)=>boolean){
 const box=document.createElement('details'),heading=document.createElement('summary');
 box.className='print-frames';
 const announce=document.createElement('p');
 announce.setAttribute('role','status');
 const buttons=new Map<Frame,HTMLButtonElement>();
 const paint=(choice:Frame)=>{
  heading.textContent='Frame · '+frames[choice].name;
  for(const [id,button] of buttons)button.setAttribute('aria-pressed',String(choice===id));
 };
 box.append(heading,announce);
 for(const id of Object.keys(frames) as Frame[]){
  const {name,hint}=frames[id];
  const button=document.createElement('button');
  button.type='button';button.dataset.frame=id;
  button.disabled=!frameAvailable(id,rights);
  button.textContent=button.disabled?name+' · '+hint:name;
  button.onclick=()=>{
   if(!fit(id)){announce.textContent='Could not save that finish. Your frame stays as it was.';return;}
   paint(id);
   announce.textContent=name+' fitted. '+({post:'Forwarding address confirmed. Eventually.',briar:'The court has turned over a new leaf.',midnight:'Postage paid in moths.',guild:'Six sides. The bees checked.',walnut:'A solid choice. Literally.'})[id];
  };
  buttons.set(id,button);box.append(button);
 }
 announce.textContent='Fit a finish to the stand for free. Change it any time without replacing the print.';
 paint(selected);return box;
}
