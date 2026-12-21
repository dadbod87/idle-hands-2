import {gearSets} from './gear-sets.ts';
import {bagFinder,type BagResult} from './bag-finder.ts';
import {BIRD_BOX} from '../game/alder-joinery.ts';
import {CROP_IDS,type CropId} from '../game/garden.ts';
import {isYardOnlyFurnishing} from '../game/bench-furnishings.ts';
import type {PaperDollView} from './bag-paper-doll.ts';
import {bindBagDrag} from './bag-drag.ts';
import {BagItemPreview} from './bag-item-preview.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import {BagEquipmentTray,showEquippedGear} from './bag-equipment-tray.ts';
import {headwearName} from '../art/headwear.ts';
import {INKWOOD_HOOD,CLERK_CAP,BRASS_VISOR,VALVE_HELMET,EARNED_HEADWEAR,ownsHeadwear,type EarnedHeadwear,type TownHeadwear} from '../game/earned-headwear.ts';
import type {OrchardPantry} from '../game/orchard.ts';
import type {WorkshopState as LegacyWorkshopState} from '../game/workshop.ts';
type WorkshopState=LegacyWorkshopState|CurrentWorkshopState;
import {bagStacks,BAG_GROUPS,type AlderBag,type BagGroup,type BagStack} from '../game/bag.ts';
import type {PropId,WorkshopState as CurrentWorkshopState} from '../game/live-workshop.ts';

type BagActions={
 alder?:()=>AlderBag|undefined;
 alderRack?:()=>void;
 birdBox?:()=>void;
 orchardFirst?:{read:()=>boolean;set:(value:boolean)=>boolean};
 seedRoute?:(crop:CropId)=>{label:string;open:()=>void};
 equipSaw:()=>void;
 fieldGear?:HTMLElement[];
 paperDoll?:()=>PaperDollView;
 openSawLesson?:()=>void;
 backToWork?:()=>void;
 wardrobe?:{editResident?:()=>void;clothes?:boolean;label:string;open:()=>void};
 townHeadwear?:{wear:(item:TownHeadwear['worn'])=>void;trail?:()=>void;carpentry?:()=>void};
};

const POCKET_LABELS:Record<BagGroup,string>={furniture:'Furniture',materials:'Materials',garden:'Garden',equipment:'Equipment'};
const SHORT_POCKETS:Record<BagGroup,string>={furniture:'Decor',materials:'Stock',garden:'Garden',equipment:'Gear'};
const COUNT_KEYS:Record<BagGroup,string>={furniture:'Unplaced copies',materials:'Carried materials',garden:'Kept items',equipment:'Drag to equip. Tap for actions.'};
const POCKET_NOTES:Record<BagGroup,string>={
 furniture:'Collect finished crafts to put them here.',
 materials:'Gather Scrap, Timber and Supplies at the marked depots.',
 garden:'Pick up seeds for your allotment and harvest crops to keep here.',
 equipment:'',
};

/** Stable inventory slots. Arrangement is a browser preference, independent of carried items. */
export class BagView {
 readonly root=document.createElement('section');
 private rationPreference?:HTMLButtonElement;
 private slots=new Map<string,{card:HTMLElement;count:HTMLElement;detail:HTMLElement;image:HTMLImageElement;fallback:HTMLElement;origin?:HTMLElement;choose?:HTMLButtonElement;move:HTMLButtonElement}>();
 private groups=new Map<BagGroup,HTMLElement>();
 private status=document.createElement('p');
 private countKey=document.createElement('p');
 private note=document.createElement('p');
 private readonly fieldGear?:HTMLElement[];
 private readonly readAlder?:()=>AlderBag|undefined;
 paperDoll?:()=>PaperDollView;
 private readonly gearTray:BagEquipmentTray;
 private readonly previews:BagItemPreview;
 private pocket:BagGroup='furniture';
 private headwearCards=new Map<EarnedHeadwear,{card:HTMLElement;title:HTMLElement;state:HTMLElement;wear:HTMLButtonElement;find:HTMLButtonElement;notice:HTMLElement}>();
 private townHeadwear?:TownHeadwear;
 private readonly pockets=new Map<BagGroup,HTMLButtonElement>();
 private readonly equipAction=document.createElement('button');
 private readonly sawLesson=document.createElement('button');
 private readonly equipmentNotice=document.createElement('p');
 private readonly orderButton=document.createElement('button');
 private readonly orderStatus=document.createElement('p');
 private readonly orderBar=document.createElement('div');
 private readonly layoutKey:string;
 private readonly pocketKey:string;
 private readonly items:Map<string,BagStack>;
 private editing=false;
 private selected:string|null=null;
 private dragged:string|null=null;
 private readonly dragBindings:(()=>void)[]=[];
 private readonly dragNotice=document.createElement('p');
 private inspected:string|null=null;
 private readonly addStack:(stack:BagStack)=>void;

 constructor(state:WorkshopState,private orchard?:()=>OrchardPantry|null,chooseFurniture?:(id:PropId)=>void,owner='local',equipment?:BagActions,chooseYard?:(id:PropId)=>void){
  this.layoutKey='ih2:bag-layout:v1:'+owner;
  this.pocketKey='ih2:bag-pocket:v1:'+owner;
  this.readAlder=equipment?.alder;
  const stacks=bagStacks(state,{},this.orchard?.(),equipment?.alder?.());
  this.items=new Map();
  this.previews=new BagItemPreview(this.root);
  this.root.className='canvas-bag';this.root.dataset.bagPocketView='furniture';this.root.setAttribute('aria-label','Your bag');
  this.countKey.className='bag-intro bag-count-key';this.countKey.id='bag-count-key';this.countKey.textContent=COUNT_KEYS.furniture;
  const filters=document.createElement('div');filters.className='bag-pockets';filters.setAttribute('role','group');filters.setAttribute('aria-label','Bag pockets');
  for(const group of BAG_GROUPS){
   const button=document.createElement('button');
   button.type='button';
   button.dataset.bagPocket=group;
   const wide=document.createElement('span'),short=document.createElement('span');
   wide.className='bag-pocket-wide';
   wide.textContent=POCKET_LABELS[group];
   short.className='bag-pocket-short';
   short.textContent=SHORT_POCKETS[group];
   button.append(wide,short);
   button.setAttribute('aria-pressed',String(group==='furniture'));
   button.onclick=()=>{
    this.openPocket(group);
    try{localStorage.setItem(this.pocketKey,group);}catch{/* The pocket still works without saved preferences. */}
   };
   this.pockets.set(group,button);
   filters.append(button);
  }
  this.status.className='bag-status';
  this.status.setAttribute('role','status');
  const shortcuts=document.createElement('div');shortcuts.className='bag-shortcuts';for(const [label,selector]of [['Arrange furniture','select[aria-label="Furniture to place"]']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.bagArrange='';button.onclick=()=>this.arrange();shortcuts.append(button);}
  this.orderButton.type='button';
  this.orderButton.textContent='Move stacks';
  this.orderButton.setAttribute('aria-pressed','false');
  this.orderButton.onclick=()=>this.setEditing(!this.editing);
  shortcuts.append(this.orderButton);
  this.orderStatus.className='bag-order-status';
  this.orderStatus.setAttribute('role','status');
  this.orderBar.className='bag-order-bar';
  this.orderBar.hidden=true;
  const done=document.createElement('button');
  done.type='button';
  done.textContent='Done moving';
  done.onclick=()=>{this.setEditing(false);this.orderButton.focus();};
  this.orderBar.append(this.orderStatus,done);
  this.dragNotice.className='bag-drag-notice';
  this.dragNotice.setAttribute('role','status');
  const statusSlot=document.createElement('div');
  statusSlot.className='bag-status-slot';
  statusSlot.append(this.status);
  this.root.append(filters,shortcuts,this.countKey,statusSlot,this.dragNotice);
  for(const group of BAG_GROUPS){const list=document.createElement('ul');list.className='bag-slots';list.setAttribute('aria-describedby',this.countKey.id);list.setAttribute('aria-label',POCKET_LABELS[group]);list.hidden=group!=='furniture';this.groups.set(group,list);this.root.append(list);}
  this.addStack=stack=>{
   this.items.set(stack.id,stack);
   const card=document.createElement('li');card.className='bag-slot';card.dataset.bagItem=stack.id;
   const art=document.createElement('div');art.className='bag-slot-art';const image=document.createElement('img');image.alt='';image.width=64;image.height=64;image.loading='lazy';const fallback=document.createElement('span');fallback.className='bag-art-fallback';fallback.setAttribute('aria-hidden','true');fallback.hidden=true;image.onerror=()=>{image.hidden=true;fallback.hidden=false;};image.onload=()=>{image.hidden=false;fallback.hidden=true;};art.append(image,fallback);
   const name=document.createElement(stack.group==='equipment'?'h4':'h3');name.textContent=stack.name;const count=document.createElement('span');count.className='bag-stack-count';count.setAttribute('role','img');art.append(count);const detail=document.createElement('p');detail.className='bag-slot-detail';card.append(art,name,detail);
   const itemSource=itemOrigin('bag:'+stack.id);
   const origin=itemSource?originLabel(itemSource):undefined;
   if(stack.group!=='equipment'){
    const inspect=document.createElement('button');
    inspect.type='button';
    inspect.className='bag-item-handle';
    inspect.setAttribute('aria-label','Inspect '+stack.name);
    inspect.setAttribute('aria-expanded','false');
    detail.id='bag-detail-'+stack.id;
    detail.hidden=true;
    if(origin){
     origin.hidden=true;
     origin.id='bag-origin-'+stack.id;
     card.append(origin);
    }
    inspect.setAttribute('aria-controls',origin?detail.id+' '+origin.id:detail.id);
    count.id='bag-count-'+stack.id;
    inspect.setAttribute('aria-describedby',count.id);
    inspect.onclick=()=>this.inspect(this.inspected===stack.id?null:stack.id);
    this.previews.bind(inspect,()=>{
     const quantity=count.textContent??'';
     const meaning=stack.group==='furniture'?'ready to place':stack.group==='materials'?'carried':'kept';
     return {name:stack.name,detail:quantity==='?'?'Count pending':quantity+' '+meaning,origin:itemSource};
    });
    image.draggable=false;
    art.replaceWith(inspect);
    inspect.append(art);
    inspect.after(count);
    this.dragBindings.push(bindBagDrag(this.root,inspect,art,(x,y)=>{
     const target=document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-bag-item]');
     const to=target?.dataset.bagItem;
     return target&&to&&this.root.contains(target)&&this.canSwap(stack.id,to)
      ?{element:target,hint:'Drop to swap',accept:()=>this.swap(stack.id,to,inspect)}:null;
    },()=>this.pocket===stack.group&&card.dataset.canDrag==='true'&&!this.editing));
   }
   const preference=equipment?.orchardFirst;
   if(stack.id==='orchard-snack'&&preference){
    const control=document.createElement('button');
    control.type='button';
    control.className='bag-choose-spot';
    control.textContent='Use orchard snacks first';
    control.hidden=true;
    control.title='In Lower Pumpworks, use orchard snacks while you have them. An orchard cooldown still applies.';
    control.setAttribute('aria-pressed',String(preference.read()));
    control.setAttribute('aria-description',control.title);
    control.onclick=()=>{
     const selected=!preference.read();
     const saved=preference.set(selected);
     control.setAttribute('aria-pressed',String(preference.read()));
     this.status.textContent=(selected?'Orchard snacks first.':'Oatcake first.')+
      (saved?'':' This browser could not save the preference.');
    };
    this.rationPreference=control;
    card.append(control);
   }
   let choose:HTMLButtonElement|undefined;
   const yard=isYardOnlyFurnishing(stack.id);
   const birdBox=stack.id===BIRD_BOX.id;
   const alder=stack.id==='alder-offcut'&&equipment?.alderRack;
   const chooseSpot=birdBox?equipment?.birdBox:yard?chooseYard&&(()=>chooseYard(stack.id as PropId)):chooseFurniture&&(()=>chooseFurniture(stack.id as PropId));
   const crop=stack.group==='garden'?CROP_IDS.find(id=>stack.id===id+'-seed'):undefined;
   const seed=crop&&equipment?.seedRoute?.(crop);
   if(seed||alder||chooseSpot&&stack.group==='furniture'){
    choose=document.createElement('button');
    choose.type='button';
    choose.className=yard?'bag-choose-spot bag-yard-route':'bag-choose-spot';
    choose.textContent=seed?.label??(alder?'Walk to Wren’s rack':birdBox?'Arrange your bird box':yard?'Choose a yard spot':'Choose a spot');
    choose.setAttribute('aria-label',seed?seed.label+' · '+stack.name:choose.textContent+' for '+stack.name);
    choose.hidden=true;
    choose.onclick=seed?.open||(alder||chooseSpot||null);
    card.append(choose);
   }
   const move=document.createElement('button');
   move.type='button';
   move.className='bag-move-stack';
   move.hidden=true;
   move.onclick=()=>{
    if(!this.selected||this.selected===stack.id)this.select(this.selected===stack.id?null:stack.id);
    else this.swap(this.selected,stack.id);
   };
   move.ondragstart=event=>{
    if(!this.editing||!event.dataTransfer){event.preventDefault();return;}
    this.dragged=stack.id;
    event.dataTransfer.setData('text/plain',stack.name);
    event.dataTransfer.effectAllowed='move';
    this.select(stack.id);
   };
   move.ondragend=()=>{if(this.dragged){this.dragged=null;this.select(null);}};
   card.ondragover=event=>{
    if(this.canSwap(this.dragged,stack.id)){
     event.preventDefault();
     if(event.dataTransfer)event.dataTransfer.dropEffect='move';
    }
   };
   card.ondrop=event=>{
    const from=this.dragged;
    if(!this.canSwap(from,stack.id))return;
    event.preventDefault();
    this.dragged=null;
    this.swap(from!,stack.id);
   };
   if(stack.group!=='equipment')card.append(move);
   if(stack.id==='saw'){
    detail.setAttribute('role','status');
    card.dataset.bagEquipSlot='tool';
    this.equipAction.type='button';
    this.equipAction.dataset.bagEquipToggle='';
    this.equipAction.className='bag-equip-action';
    this.equipAction.hidden=true;
    this.equipAction.onclick=()=>equipment?.equipSaw();
    this.equipmentNotice.className='bag-equip-notice';
    this.equipmentNotice.setAttribute('role','status');
    this.sawLesson.type='button';
    this.sawLesson.className='bag-equip-action';
    this.sawLesson.textContent='Visit Nella’s workshop';
    this.sawLesson.onclick=()=>equipment?.openSawLesson?.();
    this.sawLesson.hidden=true;
    card.append(this.equipAction,this.sawLesson,this.equipmentNotice);
    if(equipment?.backToWork){
     const back=document.createElement('button');
     back.type='button';
     back.className='bag-equip-back';
     back.textContent='Back to pine work';
     back.onclick=equipment.backToWork;
     card.append(back);
    }
   }
   this.slots.set(stack.id,{card,count,detail,image,fallback,origin,choose,move});
   this.groups.get(stack.group)!.append(card);
  };
  for(const stack of stacks)this.addStack(stack);
  let appearance:HTMLElement|undefined;
  if(equipment?.wardrobe){
   const wardrobe=equipment.wardrobe;
   appearance=document.createElement('section');
   appearance.className='bag-appearance bag-wardrobe-shortcut';
   const title=document.createElement('h3'),look=document.createElement('p'),edit=document.createElement('button');
   title.textContent=wardrobe.clothes?'Outfit':'Headwear';
   look.textContent=wardrobe.label;
   edit.type='button';
   edit.textContent=wardrobe.clothes?'Wardrobe':'Edit headwear';
   edit.onclick=wardrobe.open;
   const current=document.createElement('div');
   current.append(title,look);
   appearance.append(current,edit);
   if(wardrobe.editResident){
    const resident=document.createElement('button');
    resident.type='button';
    resident.textContent='Edit headwear';
    resident.onclick=wardrobe.editResident;
    appearance.append(resident);
   }
  }
  if(equipment?.townHeadwear)for(const item of EARNED_HEADWEAR){
   const {wear,trail,carpentry}=equipment.townHeadwear;
   const card=document.createElement('section'),title=document.createElement('h4'),state=document.createElement('p'),icon=document.createElement('span');
   const action=document.createElement('button'),find=document.createElement('button'),notice=document.createElement('p');
   card.className='bag-appearance bag-earned-headwear';
   card.dataset.earnedHeadwear=item;
   card.dataset.bagEquipSlot='headwear';
   card.dataset.bagSingleInspector='';
   const picture=document.createElement('div');
   picture.className='bag-slot-art bag-headwear-art';
   icon.className='bag-headwear-icon';
   icon.style.backgroundImage='url(/art/headwear/'+item+'.svg)';
   icon.setAttribute('aria-hidden','true');
   picture.append(icon);
   card.hidden=true;
   title.textContent=headwearName[item];
   title.tabIndex=-1;
   state.setAttribute('role','status');
   action.type=find.type='button';
   action.className=find.className='bag-headwear-action';
   action.dataset.bagEquipToggle='';
   action.onclick=()=>{
    // Native disabling can throw keyboard focus out of the dialog while
    // a request is pending. Park it on the same item, away from actions.
    if(document.activeElement===action)title.focus({preventScroll:true});
    wear(action.dataset.worn==='true'?null:item);
   };
   find.textContent=item===INKWOOD_HOOD?'Open trail journal':'Open Nella’s workshop';
   find.onclick=()=>{if(item===INKWOOD_HOOD)trail?.();else carpentry?.();};
   notice.setAttribute('role','status');
   card.append(picture,title,state,action,find,notice);
   this.root.append(card);
   this.headwearCards.set(item,{card,title,state,wear:action,find,notice});
  }
  this.restoreOrder();
  this.fieldGear=equipment?.fieldGear;
  const equipmentList=this.groups.get('equipment')!;
  if(this.fieldGear)equipmentList.prepend(...this.fieldGear);
  equipmentList.dataset.bagGearDetails='';
  const movableGear=[...Array.from(equipmentList.children) as HTMLElement[],...Array.from(this.headwearCards.values(),entry=>entry.card)];
  this.gearTray=new BagEquipmentTray(this.root,movableGear,owner,this.previews,equipment?.paperDoll,appearance);
  equipmentList.before(this.gearTray.root);
  // A crowded pocket needs its filter above the expandable tools at large text.
  filters.after(this.gearTray.filterControl,bagFinder(()=>{
   const results:BagResult[]=[];
   for(const [id,item] of this.items){
    if(item.group==='equipment')continue;
    const slot=this.slots.get(id)!;
    const tile=slot.card.querySelector<HTMLButtonElement>('.bag-item-handle');
    if(!tile||slot.card.hidden)continue;
    results.push({key:'stack:'+id,name:item.name,pocket:POCKET_LABELS[item.group],amount:slot.count.textContent??'',open:()=>{
     if(this.editing)this.setEditing(false);
     this.openPocket(item.group);
     this.inspect(id);
     this.focusCardAction(slot.card,tile);
    }});
   }
   for(const gear of this.gearTray.findableGear())results.push({
    ...gear,pocket:POCKET_LABELS.equipment,open:()=>{this.openPocket('equipment');gear.open();},
   });
   return results;
  },owner),gearSets(owner,()=>this.gearTray.findableGear().map(piece=>({
   ...piece,open:()=>{this.openPocket('equipment');piece.open();},
  })),equipment?.paperDoll));
  this.note.className='bag-note';
  this.paintPocketNote('furniture');
  this.root.append(this.note,this.orderBar);
  this.root.addEventListener('focusin',this.focused);
  try{
   const saved=localStorage.getItem(this.pocketKey);
   const pocket=BAG_GROUPS.find(group=>group===saved);
   if(pocket&&pocket!==this.pocket)this.openPocket(pocket);
  }catch{/* Keep the default pocket when preferences are unavailable. */}
 }
 private paintPocketNote(group:BagGroup){
  this.note.textContent=POCKET_NOTES[group]+' Inspecting never uses an item.';
 }
 openPocket(group:BagGroup,focus=false){
  this.pocket=group;
  this.previews.hide();
  this.root.dataset.bagPocketView=group;
  this.paintPocketNote(group);
  this.inspect(null);
  for(const [item,{card}] of this.headwearCards)card.hidden=!this.showHeadwear(item);
  if(group==='equipment'&&this.editing)this.setEditing(false);
  else this.select(null);
  this.orderButton.disabled=group==='equipment';
  this.countKey.textContent=group==='equipment'&&matchMedia('(pointer:coarse)').matches
   ?'Hold to drag. Tap for actions.':COUNT_KEYS[group];
  for(const [id,list] of this.groups)list.hidden=id!==group;
  this.gearTray.open(group==='equipment');
  for(const [id,button] of this.pockets)button.setAttribute('aria-pressed',String(id===group));
  if(focus)this.pockets.get(group)?.focus();
 }

 equipmentStatus(message:string){
  if(this.equipmentNotice.textContent!==message)this.equipmentNotice.textContent=message;
 }

 updateEquipment(saw:WorkshopState['carpentry']['saw'],blocked:boolean){
  const card=this.slots.get('saw')!.card;
  showEquippedGear(card,saw.equipped);
  if(card.dataset.bagEquipOwned!==String(saw.owned)){
   card.dataset.bagEquipOwned=String(saw.owned);
   card.dataset.bagInventoryOwned=String(saw.owned);
  }
  const label=saw.equipped?'Put away':'Equip saw';
  if(this.equipAction.textContent!==label)this.equipAction.textContent=label;
  if(this.equipAction.hidden===saw.owned)this.equipAction.hidden=!saw.owned;
  if(this.equipAction.disabled!==blocked)this.equipAction.disabled=blocked;
  if(this.sawLesson.hidden!==saw.owned)this.sawLesson.hidden=saw.owned;
  if(this.sawLesson.disabled!==blocked)this.sawLesson.disabled=blocked;
 }

 private showHeadwear(item:EarnedHeadwear){
  if(this.pocket!=='equipment'||!this.townHeadwear)return false;
  if(item===BRASS_VISOR||item===VALVE_HELMET)return ownsHeadwear(this.townHeadwear,item);
  return item===INKWOOD_HOOD||this.townHeadwear.clerkOwned!==undefined;
 }

 updateHeadwear(headwear:TownHeadwear|undefined,blocked:boolean){
  this.townHeadwear=headwear;
  for(const [item,{card,state,wear,find}] of this.headwearCards){
   const hidden=!this.showHeadwear(item);
   if(card.hidden!==hidden)card.hidden=hidden;
   const owned=!!headwear&&ownsHeadwear(headwear,item);
   const worn=owned&&headwear?.worn===item;
   showEquippedGear(card,worn);
   if(card.dataset.bagEquipOwned!==String(owned)){
    card.dataset.bagEquipOwned=String(owned);
    card.dataset.bagInventoryOwned=String(owned);
   }
   const unlock=item===INKWOOD_HOOD?'Record all three Inkwood discoveries to earn it.':'Record your first completed easel with Nella to earn it.';
   const text=worn?'Wearing · visible to nearby residents':owned?'Earned · put away':unlock;
   if(state.textContent!==text)state.textContent=text;
   const label=worn?(item===VALVE_HELMET?'Put helmet away':item===BRASS_VISOR?'Put visor away':item===CLERK_CAP?'Put cap away':'Put hood away'):'Wear '+headwearName[item];
   if(wear.textContent!==label)wear.textContent=label;
   if(wear.dataset.worn!==String(worn))wear.dataset.worn=String(worn);
   if(wear.hidden===owned)wear.hidden=!owned;
   if(find.hidden!==owned)find.hidden=owned;
   if(wear.disabled!==blocked)wear.disabled=blocked;
   if(find.disabled!==blocked)find.disabled=blocked;
  }
 }

 headwearNotice(item:EarnedHeadwear,message:string){
  const notice=this.headwearCards.get(item)?.notice;
  if(notice&&notice.textContent!==message)notice.textContent=message;
 }

 private restoreOrder(){
  try{
   const saved:unknown=JSON.parse(localStorage.getItem(this.layoutKey)??'null');
   if(!Array.isArray(saved))return;
   for(const [group,list] of this.groups){
    const ids=new Set(saved.filter((id):id is string=>typeof id==='string'&&this.items.get(id)?.group===group));
    for(const id of this.items.keys())if(this.items.get(id)?.group===group)ids.add(id);
    for(const id of ids)list.append(this.slots.get(id)!.card);
   }
  }catch{/* A blocked preference or an older save leaves the default layout available. */}
 }

 private setEditing(editing:boolean){
  this.editing=editing;
  if(editing)this.inspect(null);
  this.dragged=null;
  this.orderButton.setAttribute('aria-pressed',String(editing));
  this.root.classList.toggle('bag-order-editing',editing);
  this.orderBar.hidden=!editing;
  this.select(null);
 }

 private select(id:string|null,message?:string){
  this.selected=id;
  if(this.editing)this.orderStatus.textContent=message??(id
   ?'Choose a stack to swap with '+this.items.get(id)!.name+'.'
   :'Pick two stacks to swap, or drag a Move button.');
  for(const [itemId,{card,move}] of this.slots){
   const selected=id===itemId;
   move.hidden=!this.editing;
   move.draggable=this.editing;
   move.textContent=selected?'Cancel':id?'Swap here':'Move';
   move.setAttribute('aria-label',(selected?'Cancel moving ':id?'Swap with ':'Move ')+this.items.get(itemId)!.name);
   card.classList.toggle('bag-moving-stack',selected);
  }
 }

 private inspect(id:string|null){
  this.previews.hide();
  this.inspected=id;
  if(this.rationPreference)this.rationPreference.hidden=id!=='orchard-snack';
  for(const [item,{card,detail,origin}] of this.slots){
   const handle=card.querySelector<HTMLButtonElement>('.bag-item-handle');
   if(!handle)continue;
   const open=id===item;
   card.toggleAttribute('data-bag-item-inspected',open);
   detail.hidden=!open;
   if(origin)origin.hidden=!open;
   handle.setAttribute('aria-expanded',String(open));
  }
 }

 private canSwap(from:string|null,to:string){
  return from!==null&&from!==to&&this.items.get(from)?.group===this.items.get(to)?.group;
 }

 private swap(from:string,to:string,handle?:HTMLButtonElement){
  if(!this.canSwap(from,to))return;
  const source=this.slots.get(from)!;
  const target=this.slots.get(to)!;
  const sibling=source.card.nextSibling;
  const list=source.card.parentElement!;
  if(sibling===target.card)list.insertBefore(target.card,source.card);
  else{
   list.insertBefore(source.card,target.card);
   list.insertBefore(target.card,sibling);
  }
  const ids=[...this.groups.values()].flatMap(pocket=>Array.from(pocket.children,card=>(card as HTMLElement).dataset.bagItem)).filter(id=>id&&this.items.has(id));
  let message=this.items.get(from)!.name+' moved.';
  try{localStorage.setItem(this.layoutKey,JSON.stringify(ids));}
  catch{message+=' This browser could not save the arrangement.';}
  this.select(null,message);
  if(this.editing)source.move.focus();
  else{
   this.dragNotice.textContent=message;
   handle?.focus({preventScroll:true});
  }
 }

 arrange(selector='select[aria-label="Furniture to place"]'){const dialog=this.root.closest('dialog'),target=dialog?.querySelector<HTMLElement>(selector),header=dialog?.querySelector('header');if(dialog&&target&&header){const details=target.closest('details');if(details)details.open=true;target.focus({preventScroll:true});dialog.scrollTop+=target.getBoundingClientRect().top-header.getBoundingClientRect().bottom-12;}}
 focusReceived(id:PropId|'bridge-kit'|'orchard-snack'){
  const group=this.items.get(id)?.group;
  const slot=this.slots.get(id);
  const tile=slot?.card.querySelector<HTMLButtonElement>('.bag-item-handle');
  if(!group||!slot||!tile)return;
  this.openPocket(group);
  this.inspect(id);
  const action=slot.choose&&!slot.choose.hidden?slot.choose:tile;
  this.focusCardAction(slot.card,action);
 }
 focusGear(selector?:string){
  const card=selector?this.fieldGear?.find(entry=>entry.matches(selector)):this.fieldGear?.[0];
  const action=card?.querySelector('button');
  if(!card||card.hidden)return;
  const target=action&&!action.disabled?action:card.querySelector<HTMLElement>('h4');
  if(target){this.gearTray.inspectCard(card);this.focusCardAction(card,target);}
 }
 focusHeadwear(item:EarnedHeadwear){
  const entry=this.headwearCards.get(item);
  if(entry&&!entry.card.hidden){
   this.gearTray.inspectCard(entry.card);
   this.focusCardAction(entry.card,entry.title);
  }
 }
 private focusResize?:ResizeObserver;
 private focusCardAction(card:HTMLElement,action:HTMLElement){
  const dialog=this.root.closest('dialog'),header=dialog?.querySelector('header');
  if(!dialog||!header)return;
  const available=dialog.getBoundingClientRect().bottom-header.getBoundingClientRect().bottom-24;
  const target=card.getBoundingClientRect().height<=available?card:action;
  action.focus({preventScroll:true});
  dialog.scrollTop+=target.getBoundingClientRect().top-header.getBoundingClientRect().bottom-12;
  this.focusResize?.disconnect();
  this.focusResize=new ResizeObserver(()=>{
   if(!dialog.open||!action.isConnected||document.activeElement!==action){
    this.focusResize?.disconnect();
    return;
   }
   const bounds=action.getBoundingClientRect();
   const top=header.getBoundingClientRect().bottom+8;
   const bottom=dialog.getBoundingClientRect().bottom-8;
   if(bounds.top<top||bounds.bottom>bottom)dialog.scrollTop+=bounds.top-top;
  });
  this.focusResize.observe(action);
  this.focusResize.observe(dialog);
 }
 private focused=(event:FocusEvent)=>{const t=event.target;if(!(t instanceof HTMLElement)||!t.matches(':focus-visible'))return;const dialog=this.root.closest('dialog'),header=dialog?.querySelector('header');if(!dialog||!header)return;const b=t.getBoundingClientRect(),h=header.getBoundingClientRect(),d=dialog.getBoundingClientRect();if(b.top<h.bottom+8||b.bottom>d.bottom-8)dialog.scrollTop+=b.top-h.bottom-8;};
 update(state:WorkshopState,elsewhere:Partial<Record<PropId,number>>,confirmation:string,needsAttention:boolean){
  if(this.status.textContent!==confirmation)this.status.textContent=confirmation;
  if(this.status.dataset.bagAttention!==String(needsAttention))this.status.dataset.bagAttention=String(needsAttention);
  this.root.toggleAttribute('data-bag-gear-blocked',needsAttention);
  for(const item of bagStacks(state,elsewhere,this.orchard?.(),this.readAlder?.())){
   if(!this.slots.has(item.id)){
    this.addStack(item);
    if(this.editing)this.select(this.selected);
   }
   const slot=this.slots.get(item.id)!;
   const count=item.quantity===null?'?':String(item.quantity);
   const meaning=item.group==='furniture'?'available to place':item.group==='materials'?'carried':'kept';
   const accessibleCount=item.quantity===null
    ?(item.group==='furniture'?'Available copies unconfirmed':'Saved count unconfirmed')
    :count+' '+meaning;
   const label=item.name+': '+accessibleCount,empty=String(item.quantity===0);
   if(slot.count.textContent!==count)slot.count.textContent=count;
   if(slot.count.getAttribute('aria-label')!==label)slot.count.setAttribute('aria-label',label);
   if(slot.card.dataset.empty!==empty)slot.card.dataset.empty=empty;
   const canDrag=String((item.quantity??0)>0);
   if(slot.card.dataset.canDrag!==canDrag)slot.card.dataset.canDrag=canDrag;
   if(slot.choose){
    const hidden=!item.quantity;
    if(slot.choose.hidden!==hidden)slot.choose.hidden=hidden;
   }
   if(slot.detail.textContent!==item.detail)slot.detail.textContent=item.detail;
   if(slot.image.getAttribute('src')!==item.icon)slot.image.src=item.icon;
  }
  this.previews.refresh();
 }
 refreshPaperDoll(){this.gearTray.refreshPaperDoll();}

 destroy(){
  this.focusResize?.disconnect();
  this.root.removeEventListener('focusin',this.focused);
  for(const unbind of this.dragBindings)unbind();
  this.gearTray.destroy();
  this.previews.destroy();
 }
}
