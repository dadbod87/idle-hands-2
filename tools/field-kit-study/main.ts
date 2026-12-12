import {confirmFit,FIT_KIT,firstFit,inspectFit} from '../../src/design/field-kit-fit.ts';
import {FIELD_WEAPONS} from '../../src/game/field-weapons.ts';

const items=Object.keys(FIT_KIT) as Array<keyof typeof FIT_KIT>;
const shelf=document.querySelector<HTMLElement>('.kit')!;
const fit=document.querySelector<HTMLElement>('.fit')!;
const title=document.querySelector<HTMLHeadingElement>('#fit-title')!;
const explanation=document.querySelector<HTMLParagraphElement>('#equip-effect')!;
const confirm=document.querySelector<HTMLButtonElement>('#confirm')!;
const cancel=document.querySelector<HTMLButtonElement>('#cancel')!;
const status=document.querySelector<HTMLParagraphElement>('#equip-status')!;
const main=document.querySelector<HTMLElement>('#main-hand')!;
const off=document.querySelector<HTMLElement>('#off-hand')!;
const tiles=new Map<keyof typeof FIT_KIT,HTMLButtonElement>();
let state=firstFit();
let selection:ReturnType<typeof inspectFit>|null=null;

for(const id of items){
 const item=FIT_KIT[id];
 const button=document.createElement('button');
 button.type='button';
 button.setAttribute('aria-pressed','false');
 const name=document.createElement('strong');name.textContent=item.name;
 const rarity=document.createElement('em');
 rarity.textContent=item.rarity+' · '+item.source;
 const role=document.createElement('span');role.textContent=item.role;
 if(id==='blade'||id==='bow'){
  const art=document.createElement('img');art.src=FIELD_WEAPONS[id].art;art.alt='';
  button.append(art);
 }else{
  const art=document.createElement('span');art.className=id;art.setAttribute('aria-hidden','true');
  button.append(art);
 }
 button.append(name,rarity,role);
 button.onclick=()=>{
  selection=inspectFit(state,id);
  status.textContent='';
  render();
  title.focus();
 };
 tiles.set(id,button);
 shelf.append(button);
}
function closeSelection(){
 const id=selection?.item;
 selection=null;
 render();
 if(id)tiles.get(id)?.focus();
}
function render(){
 main.textContent=state.main?FIT_KIT[state.main].name:'Empty';
 off.textContent=state.off?FIT_KIT[state.off].name:state.main&&FIT_KIT[state.main].hands===2?'Both hands in use':'Empty';
 for(const [id,button] of tiles)button.setAttribute('aria-pressed',String(id===selection?.item));
 fit.hidden=!selection;
 if(!selection)return;
 const item=FIT_KIT[selection.item];
 title.textContent=item.name;
 explanation.textContent=selection.already?'Already equipped.':
  selection.packed.length?'Will pack '+selection.packed.map(id=>FIT_KIT[id].name).join(' and ')+'.':
  'Fits without packing another item.';
 confirm.setAttribute('aria-disabled',String(selection.already));
}
confirm.onclick=()=>{
 if(!selection||selection.already)return;
 const next=confirmFit(state,selection);
 if(!next){
  status.textContent='The loadout changed. Inspect the item again.';
  closeSelection();
  return;
 }
 state=next;
 status.textContent=FIT_KIT[selection.item].name+' equipped.';
 closeSelection();
};
cancel.onclick=closeSelection;
render();
