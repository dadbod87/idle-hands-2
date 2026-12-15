import {previewToggle} from './workshop-plan.ts';
import {RUGS,rugLock,type Rug,type RugRights} from '../game/workshop-rugs.ts';
export type RugControls={visitNell:VoidFunction;weaving:()=>{title:string;rank:number};rights:()=>RugRights;read:()=>Rug;apply:(id:Rug)=>boolean};
export function workshopRugs(controls:RugControls,visit:()=>void,inside:boolean,room:(id:Rug)=>HTMLElement){
 const panel=document.createElement('details');
 panel.className='river-journal workshop-rugs';
 const heading=document.createElement('summary');
 heading.textContent='Workshop rugs';
 const options=document.createElement('div');
 options.className='rug-options';
 const preview=document.createElement('img');
 preview.width=224;preview.height=118;
 const note=document.createElement('p');
 const status=document.createElement('p');status.setAttribute('role','status');
 const apply=document.createElement('button');apply.type='button';apply.textContent='Lay this rug';
 const go=document.createElement('button');go.type='button';go.textContent='Visit workshop';go.onclick=visit;go.hidden=inside;
 let choice=controls.read();
 const sample=previewToggle(()=>room(choice));
 const buttons=RUGS.map(rug=>{
  const button=document.createElement('button');button.type='button';
  button.textContent=rug.name;
  button.onclick=()=>{choice=rug.id;paint();};
  options.append(button);return button;
 });
 function paint(error=false){
  const rights=controls.rights(),current=controls.read();
  const rug=RUGS.find(r=>r.id===choice)!;
  const lock=rugLock(choice,rights);
  for(const [index,button] of buttons.entries()){
   const option=RUGS[index]!;
   button.setAttribute('aria-pressed',String(option.id===choice));
   button.textContent=option.name+(rugLock(option.id,rights)?' · Locked':'');
  }
  sample.refresh();
  preview.src=rug.art;preview.alt=rug.name+' rug';
  note.textContent=lock||rug.story;
  apply.disabled=!!lock||current===choice;
  status.textContent=error?'Could not save the rug. Check browser storage.':'On the floor · '+RUGS.find(r=>r.id===current)!.name;
 }
 apply.onclick=()=>paint(!controls.apply(choice));
 panel.ontoggle=()=>{if(panel.open){choice=controls.read();paint();}};
 const loom=document.createElement('button');
 loom.type='button';loom.onclick=controls.visitNell;
 const skill=controls.weaving();
 loom.textContent='Visit Nell · Weaving '+skill.rank+' / 3 · '+skill.title;
 panel.append(heading,preview,options,note,sample.root,apply,go,status,loom);
 return panel;
}
