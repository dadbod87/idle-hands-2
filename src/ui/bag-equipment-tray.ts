import {searchableGear} from './bag-finder.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import {BagPaperDoll,type PaperDollView} from './bag-paper-doll.ts';
import {bindBagDrag} from './bag-drag.ts';
import type {BagItemPreview,Fact} from './bag-item-preview.ts';

const GEAR_SLOTS={
 weapon:'Weapon',
 offhand:'Offhand',
 feet:'Footwear',
 pin:'Lapel pin',
 armor:'Armor',
 headwear:'Headwear',
 coat:'Coat',
 shirt:'Shirt',
 legs:'Legs',
 hands:'Hands',
 back:'Cape',
 kerchief:'Kerchief',
 tool:'Tool',
 lantern:'Lantern',
} as const;
type GearSlot=keyof typeof GEAR_SLOTS;

const FILTER_NAMES={all:'All gear',field:'Field gear',clothing:'Clothing',tools:'Tools'} as const;
type GearFilter=keyof typeof FILTER_NAMES;
const SLOT_FILTERS:Record<GearSlot,Exclude<GearFilter,'all'>>={
 weapon:'field',offhand:'field',armor:'field',
 feet:'clothing',pin:'clothing',headwear:'clothing',coat:'clothing',back:'clothing',kerchief:'clothing',shirt:'clothing',legs:'clothing',hands:'clothing',
 tool:'tools',lantern:'tools',
};
const FILTER_MINIMUM_ITEMS=8;


const gearOrigin=(card:HTMLElement,id:string)=>itemOrigin(card.hasAttribute('data-night-lantern')?'field:night-lantern':id);

function readCue(term:HTMLElement|null):Fact['cue']{
 const text=term?.dataset.change,tone=term?.dataset.tone;
 if(text&&(tone==='gain'||tone==='cost'||tone==='mixed'))return {text,tone};
}

function weaponFacts(card:HTMLElement):Fact[]{
 return Array.from(card.querySelectorAll('.weapon-facts > div'),row=>({
  label:row.querySelector('dt')?.firstChild?.textContent??'',
  cue:readCue(row.querySelector('[data-change]')),
  value:row.querySelector('dd strong')?.textContent??'',
 })).filter(({label,value})=>label&&value);
}

type GearItem={
 id:string;
 card:HTMLElement;
 picture:HTMLElement;
 title:HTMLElement;
 tile:HTMLButtonElement;
 thumbnail:HTMLElement;
 tileName:HTMLElement;
 slot:GearSlot|undefined;
 armorComparison?:HTMLParagraphElement;
 lastArt:string;
};

export function showEquippedGear(card:HTMLElement,worn:boolean){
 const value=String(worn);
 if(card.dataset.bagEquipped!==value)card.dataset.bagEquipped=value;
}

/** Display the confirmed loadout, while invoking the item’s existing equip control. */
export class BagEquipmentTray {
 readonly root=document.createElement('section');
 private readonly packed=document.createElement('div');
 private readonly rack=document.createElement('div');
 private readonly packedGrid=document.createElement('div');
 private readonly slots=new Map<GearSlot,HTMLElement>();
 private readonly items:GearItem[]=[];
 private readonly unbind:(()=>void)[]=[];
 private readonly observer:MutationObserver;
 readonly filterControl=document.createElement('label');
 private readonly filterSelect=document.createElement('select');
 private filter:GearFilter='all';
 private readonly reorderButton=document.createElement('button');
 private readonly reorderStatus=document.createElement('p');
 private readonly layoutKey:string;
 private readonly doll?:BagPaperDoll;
 private reorder=false;
 private held:GearItem|null=null;
 private inspected:GearItem|null=null;
 private active=false;
 private readonly returnButton=document.createElement('button');
 private source?:{tile:HTMLButtonElement;offset:number};

 constructor(bag:HTMLElement,cards:HTMLElement[],owner:string,private readonly previews:BagItemPreview,readDoll?:()=>PaperDollView,appearance?:HTMLElement){
  this.layoutKey='ih2:gear-layout:v1:'+owner;
  this.root.className='bag-gear-tray';
  this.root.hidden=true;
  this.rack.className='bag-gear-rack';
  this.rack.role='group';
  this.rack.setAttribute('aria-label','Equipped items');
  this.packed.className='bag-gear-packed';
  this.packed.role='group';
  this.packed.setAttribute('aria-label','Packed items');

  const packedHeading=document.createElement('h3');
  packedHeading.textContent='In the bag';
  const packedTop=document.createElement('div');
  packedTop.className='bag-gear-packed-top';
  this.reorderButton.type='button';
  this.reorderButton.className='bag-gear-reorder';
  this.reorderButton.onclick=()=>this.setReorder(!this.reorder);
  this.reorderStatus.className='bag-gear-reorder-status';
  this.reorderStatus.setAttribute('role','status');
  packedTop.append(packedHeading,this.reorderButton);
  this.filterControl.className='bag-gear-filter';
  this.filterControl.hidden=true;
  this.filterControl.append('Show packed gear',this.filterSelect);
  for(const [key,label] of Object.entries(FILTER_NAMES)){
   const option=document.createElement('option');
   option.value=key;
   option.textContent=label;
   this.filterSelect.append(option);
  }
  this.filterSelect.onchange=()=>{
   const selected=this.filterSelect.value;
   if(!Object.hasOwn(FILTER_NAMES,selected))return;
   this.filter=selected as GearFilter;
   this.setReorder(false);
   this.paint();
  };
  this.packedGrid.className='bag-gear-grid';
  this.packed.append(packedTop,this.reorderStatus,this.packedGrid);
  if(readDoll){
   this.doll=new BagPaperDoll(readDoll);
   this.returnButton.type='button';
   this.returnButton.className='bag-return';
   this.returnButton.append(this.doll.portrait,'↩');
   this.returnButton.onclick=()=>this.returnToGear();
   const worn=document.createElement('div');
   worn.className='bag-worn-layout';
   worn.append(this.doll.figure,this.rack,this.doll.tide.root,this.doll.sash.root,this.doll.cuff.root);
   this.root.append(worn,this.doll.tools);
  }else this.root.append(this.rack);
  // Keep the tool socket and its packed item within the same thumb drag.
  this.root.append(this.packed);
  if(appearance)this.root.append(appearance);
  // Keep drag sources close to their slots on narrow screens, even with the picker open.
  if(this.doll)this.root.append(this.doll.picker);

  this.observer=new MutationObserver(()=>{if(this.active)this.paint();});
  for(const card of cards){
   const picture=card.querySelector<HTMLElement>('.bag-slot-art');
   const title=card.querySelector<HTMLElement>('h4');
   if(!picture||!title)continue;
   const slot=card.dataset.bagEquipSlot as GearSlot|undefined;
   const id=card.dataset.pumpBag?'field:'+card.dataset.pumpBag:
    card.dataset.earnedHeadwear?'hat:'+card.dataset.earnedHeadwear:
    card.dataset.bagItem?'tool:'+card.dataset.bagItem:
    card.hasAttribute('data-mosswalk-gear')?'mosswalk-boots':
    card.hasAttribute('data-rain-cape-bag')?'rain-cape':
    card.hasAttribute('data-catalog-apron-bag')?'catalog-apron':
    card.hasAttribute('data-workshop-coat-bag')?'coat':
    card.hasAttribute('data-market-shirt-bag')?'market-shirt':
    card.hasAttribute('data-work-trousers-bag')?'work-trousers':
    card.hasAttribute('data-copperwork-gloves-bag')?'copperwork-gloves':'kerchief';
   const tile=document.createElement('button');
   tile.type='button';
   tile.className='bag-gear-tile';
   const origin=gearOrigin(card,id);
   if(origin){
    tile.dataset.quality=origin.quality;
    const detail=card.querySelector('.bag-slot-detail')??card.querySelector('p');
    const chip=originLabel(origin);chip.dataset.gearOrigin='';
    (detail??title).after(chip);
   }
   if(slot)tile.dataset.bagPreviewSlot=slot;
   tile.setAttribute('aria-expanded','false');
   card.id ||= 'bag-gear-details-'+id;
   tile.setAttribute('aria-controls',card.id);
   title.tabIndex=-1;
   const thumbnail=document.createElement('div'),tileName=document.createElement('span');
   thumbnail.className='bag-slot-art';
   thumbnail.setAttribute('aria-hidden','true');
   tile.append(thumbnail,tileName);
   const armorComparison=slot==='armor'?document.createElement('p'):undefined;
   if(armorComparison){
    armorComparison.className='bag-armor-comparison';
    armorComparison.hidden=true;
    const anchor=card.querySelector('.pump-armor-condition');
    if(anchor)anchor.before(armorComparison);
    else card.append(armorComparison);
   }
   const item:GearItem={id,card,picture,title,tile,thumbnail,tileName,slot,armorComparison,lastArt:''};
   previews.bind(tile,()=>{
    const equipped=card.dataset.bagEquipped==='true';
    const condition=card.querySelector('.pump-armor-condition:not([hidden])');
    const conditionLabel=condition?.querySelector('span')?.textContent;
    const service=condition?.querySelector('strong')?.textContent;
    const comparable=slot==='weapon'?this.currentMatch(item):undefined;
    const armor=this.armorMatch(item);
    const current=comparable?new Map(weaponFacts(comparable.card).map(({label,value})=>[label,value])):undefined;
    const facts=weaponFacts(card).map(fact=>{
     const previous=current?.get(fact.label);
     return {...fact,equipped:previous!==fact.value?previous:undefined};
    });
    if(conditionLabel)facts.push({label:'Condition',value:conditionLabel.replace(/^Condition /,''),equipped:undefined});
    if(card.dataset.bagProtection!==undefined)facts.push({
     label:'Armor',value:card.dataset.bagProtection,
     equipped:armor?.worn!==card.dataset.bagProtection?armor?.worn:undefined,
    });
    const summary=(card.querySelector('.bag-slot-detail')??card.querySelector('p'))?.textContent?.replace(/^(Equipped|Packed) · /,'');
    return {
     name:title.textContent??'',
     origin:gearOrigin(card,id),
     context:slot?GEAR_SLOTS[slot]+' · '+(equipped?'Equipped':this.owned(item)?'In the bag':'Not owned'):undefined,
     detail:service??summary??'',
     art:picture.querySelector('img')?.getAttribute('src')??undefined,
     comparing:armor?.name??(facts.length?comparable?.title.textContent??undefined:undefined),
     facts,
    };
   });
   tile.onclick=event=>{
    if(this.reorder&&this.isPacked(item)){
     if(this.held&&this.held!==item)this.swap(this.held,item);
     else this.selectMove(this.held===item?null:item);
    }else this.inspect(this.inspected===item?null:item,true,event.detail===0);
   };
   this.items.push(item);
   this.packedGrid.append(tile);
   if(slot)this.addRackSlot(slot);
   this.unbind.push(bindBagDrag(bag,tile,thumbnail,(x,y)=>{
    const destination=document.elementFromPoint(x,y);
    const worn=card.dataset.bagEquipped==='true';
    const over=destination?.closest('.bag-gear-tile');
    const neighbor=!worn&&this.items.find(other=>other!==item&&other.tile===over&&this.isPacked(other));
    if(neighbor)return {element:neighbor.tile,hint:'Drop to swap',accept:()=>this.swap(item,neighbor)};
    const control=card.querySelector<HTMLButtonElement>('[data-bag-equip-toggle]');
    if(this.reorder||bag.hasAttribute('data-bag-gear-blocked')||!control||control.disabled||control.hidden||card.hidden)return null;
    const element=worn&&destination&&this.packed.contains(destination)?this.packed:
     slot&&!worn&&destination?.closest('[data-bag-gear-slot="'+slot+'"]')===this.slots.get(slot)?this.slots.get(slot):null;
    const replaced=slot==='coat'&&!worn?this.currentMatch(item)?.title.textContent:null;
    return element?{element,hint:replaced?'Replace '+replaced:worn?'Drop to pack':'Drop to equip',accept:()=>{
     control.click();
     this.inspect(item,false);
    }}:null;
   },()=>this.active&&this.owned(item)&&(!item.card.hidden)&&(this.isPacked(item)||!!card.querySelector('button[data-bag-equip-toggle]:enabled:not([hidden])'))));
   this.observer.observe(card,{attributeFilter:['data-bag-equipped','data-bag-equip-owned','data-bag-inventory-owned','data-bag-protection','hidden']});
   this.observer.observe(picture,{attributeFilter:['src','fill','style'],childList:true,subtree:true});
   this.observer.observe(title,{childList:true});
  }
  this.restore();
  this.setReorder(false);
 }

 open(active:boolean){
  this.active=active;
  this.root.hidden=!active;
  if(!active)this.filterControl.hidden=true;
  if(!active){this.doll?.enlarge(false);this.returnButton.remove();this.source=undefined;this.setReorder(false);return;}
  this.paint();
  const visible=this.items.filter(item=>!item.card.hidden);
  if(!this.inspected&&visible.length===1)this.inspect(visible[0]!,false);
 }

 findableGear(){
  return this.items.filter(({card})=>searchableGear(Boolean(card.hidden),card.dataset.bagInventoryOwned,
   card.hasAttribute('data-earned-headwear'))).map(item=>({
   key:'gear:'+item.id,
   keywords:[item.slot&&GEAR_SLOTS[item.slot],item.card.dataset.bagEquipped==='true'?'worn equipped':'packed'].join(' '),
   name:item.title.textContent??'',
   amount:item.card.dataset.bagEquipped==='true'?'Worn':'Packed',
   open:()=>{
    this.setReorder(false);
    this.inspectCard(item.card,true);
   },
  }));
 }

 inspectCard(card:HTMLElement,reveal=false){
  const item=this.items.find(entry=>entry.card===card);
  if(!item)return;
  if(!this.allows(item)){
   this.filter='all';
   this.paint();
  }
  this.inspect(item,reveal,reveal);
 }

 destroy(){
  this.returnButton.remove();
  this.observer.disconnect();
  for(const cancel of this.unbind)cancel();
 }

 private owned(item:GearItem){return item.card.dataset.bagInventoryOwned!=='false';}

 private currentMatch(item:GearItem){
  if(item.card.dataset.bagEquipped==='true')return undefined;
  return this.items.find(other=>other.slot===item.slot&&!other.card.hidden&&other.card.dataset.bagEquipped==='true');
 }

 private armorMatch(item:GearItem){
  if(item.slot!=='armor'||!this.isPacked(item))return undefined;
  const other=this.currentMatch(item);
  const worn=other?.card.dataset.bagProtection,packed=item.card.dataset.bagProtection;
  if(!other||worn===undefined||packed===undefined)return undefined;
  return {name:other.title.textContent??'',worn,packed};
 }

 private updateArmorComparison(item:GearItem){
  const node=item.armorComparison;
  if(!node)return;
  const match=this.armorMatch(item);
  node.hidden=!match;
  if(!match)return;
  const change=match.worn===match.packed?match.packed+' (same)':match.worn+' → '+match.packed;
  const label='Armor '+change+' · Wearing '+match.name;
  if(node.textContent!==label)node.textContent=label;
 }

 private isPacked(item:GearItem){
  return this.owned(item)&&!item.card.hidden&&item.card.dataset.bagEquipped!=='true';
 }

 private restore(){
  try{
   const saved:unknown=JSON.parse(localStorage.getItem(this.layoutKey)??'null');
   if(!Array.isArray(saved))return;
   const index=new Map(saved.filter((id):id is string=>typeof id==='string').map((id,order)=>[id,order]));
   this.items.sort((left,right)=>(index.get(left.id)??Number.MAX_SAFE_INTEGER)-(index.get(right.id)??Number.MAX_SAFE_INTEGER));
  }catch{/* Browser preference unavailable. */}
 }

 private setReorder(value:boolean){
  this.reorder=value;
  this.reorderButton.setAttribute('aria-pressed',String(value));
  this.reorderButton.textContent=value?'Done moving gear':'Reorder gear';
  this.reorderStatus.toggleAttribute('data-bag-order-instructions',value);
  this.selectMove(null);
 }

 private selectMove(item:GearItem|null,message?:string){
  this.held=item;
  for(const entry of this.items)entry.tile.toggleAttribute('data-bag-gear-picked',entry===item);
  this.reorderStatus.textContent=message??(item?'Pick where to put '+item.title.textContent+'.':'Pick an item, then its new spot.');
 }

 private swap(source:GearItem,target:GearItem){
  if(!this.isPacked(source)||!this.isPacked(target))return;
  const from=this.items.indexOf(source),to=this.items.indexOf(target);
  [this.items[from],this.items[to]]=[target,source];
  let message=source.title.textContent+' moved.';
  try{localStorage.setItem(this.layoutKey,JSON.stringify(this.items.map(item=>item.id)));}
  catch{message+=' This browser could not save the arrangement.';}
  this.paint();
  this.selectMove(null,message);
  source.tile.focus({preventScroll:true});
 }

 private addRackSlot(slot:GearSlot){
  if(this.slots.has(slot))return;
  const socket=document.createElement('div');
  const label=document.createElement('span');
  label.className='bag-gear-kind';
  label.textContent=GEAR_SLOTS[slot];
  socket.className='bag-gear-socket';
  socket.dataset.bagGearSlot=slot;
  const empty=document.createElement('span');
  empty.className='bag-gear-empty';
  empty.textContent='Empty';
  socket.append(label,empty);
  this.slots.set(slot,socket);
  for(const kind of Object.keys(GEAR_SLOTS) as GearSlot[]){
   const entry=this.slots.get(kind);
   if(entry)this.rack.append(entry);
  }
 }

 private syncReturn(){
  const item=this.inspected;
  const actions=this.root.closest('dialog')?.querySelector('.dialog-actions');
  if(!this.active||!this.doll||!item||!actions||item.tile.hidden){
   this.returnButton.remove();
   return;
  }
  const label='Back to '+item.title.textContent;
  if(this.returnButton.title!==label){
   this.returnButton.title=label;
   this.returnButton.setAttribute('aria-label',label);
  }
  if(!this.returnButton.isConnected)actions.before(this.returnButton);
 }

 private returnToGear(){
  const item=this.inspected,dialog=this.root.closest('dialog');
  const header=dialog?.querySelector('.dialog-head');
  if(!item||!dialog||!header||item.tile.hidden)return;
  const {tile}=item;
  const source=this.source;
  this.inspect(null,false);
  tile.focus({preventScroll:true});
  this.previews.hide();
  const top=header.getBoundingClientRect().bottom;
  const box=tile.getBoundingClientRect();
  const maxOffset=dialog.getBoundingClientRect().bottom-top-box.height-8;
  const preferred=source?.tile===tile?source.offset:12;
  dialog.scrollTop+=box.top-top-Math.max(8,Math.min(maxOffset,preferred));
 }

 private inspect(item:GearItem|null,reveal=true,fromKeyboard=false){
  this.previews.hide();
  const heading=this.root.closest('dialog')?.querySelector('.dialog-head');
  this.source=item&&heading?{tile:item.tile,offset:item.tile.getBoundingClientRect().top-heading.getBoundingClientRect().bottom}:undefined;
  this.inspected=item;
  this.syncReturn();
  for(const entry of this.items){
   const open=entry===item;
   entry.card.toggleAttribute('data-bag-gear-inspected',open);
   entry.tile.setAttribute('aria-expanded',String(open));
  }
  if(item&&reveal){
   item.card.scrollIntoView({block:'nearest'});
   const dialog=item.card.closest('dialog');
   const header=dialog?.querySelector('.dialog-head');
   if(dialog&&header){
    const hiddenByHeader=header.getBoundingClientRect().bottom+4-item.title.getBoundingClientRect().top;
    if(hiddenByHeader>0)dialog.scrollTop-=Math.ceil(hiddenByHeader);
   }
   if(fromKeyboard)item.title.focus({preventScroll:true});
  }
 }

 refreshPaperDoll(){if(this.active)this.doll?.paint();}

 private category(item:GearItem){
  return item.slot?SLOT_FILTERS[item.slot]:'tools';
 }

 private allows(item:GearItem){
  return this.filter==='all'||item.card.dataset.bagEquipped==='true'||this.category(item)===this.filter;
 }

 private paintFilter(){
  const confirmed=this.items.filter(item=>!item.card.hidden&&this.owned(item));
  const types=new Set(confirmed.filter(item=>this.isPacked(item)).map(item=>this.category(item)));
  const show=confirmed.length>=FILTER_MINIMUM_ITEMS&&types.size>1;
  this.filterControl.hidden=!this.active||!show;
  for(const option of this.filterSelect.options){
   option.disabled=option.value!=='all'&&!types.has(option.value as Exclude<GearFilter,'all'>);
  }
  if(!show||(this.filter!=='all'&&!types.has(this.filter)))this.filter='all';
  if(this.filterSelect.value!==this.filter)this.filterSelect.value=this.filter;
 }

 private paint(){
  this.refreshPaperDoll();
  this.paintFilter();
  this.doll?.worn(this.items.flatMap(item=>{
   if(item.card.hidden||!item.slot||item.card.dataset.bagEquipped!=='true')return [];
   return [{slot:GEAR_SLOTS[item.slot],name:item.title.textContent??'',open:()=>{
    if(!this.active||item.card.hidden||item.card.dataset.bagEquipped!=='true')return;
    this.setReorder(false);
    this.inspectCard(item.card,true);
   }}];
  }));
  for(const item of this.items){
   this.updateArmorComparison(item);
   const {card,picture,title,tile,thumbnail,tileName,slot}=item;
   const worn=card.dataset.bagEquipped==='true'&&!card.hidden;
   const host=worn&&slot?this.slots.get(slot):this.packedGrid;
   if(host&&tile.parentElement!==host){
    const focused=document.activeElement===tile;
    host.append(tile);
    if(focused)tile.focus({preventScroll:true});
   }
   const hidden=card.hidden||!this.allows(item);
   if(tile.hidden!==hidden)tile.hidden=hidden;
   tile.toggleAttribute('data-bag-gear-drag',this.owned(item)&&!card.hidden);
   tile.toggleAttribute('data-bag-gear-unowned',!this.owned(item));
   const key=picture.innerHTML+'\n'+title.textContent;
   if(item.lastArt!==key){
    item.lastArt=key;
    const origin=gearOrigin(card,item.id);
    if(origin&&tile.dataset.quality!==origin.quality){
     tile.dataset.quality=origin.quality;
     const chip=originLabel(origin);chip.dataset.gearOrigin='';
     card.querySelector('[data-gear-origin]')?.replaceWith(chip);
    }
    const art=picture.cloneNode(true) as HTMLElement;
    art.setAttribute('aria-hidden','true');
    art.querySelector('.bag-stack-count')?.remove();
    for(const child of art.querySelectorAll('[id]'))child.removeAttribute('id');
    for(const image of art.querySelectorAll('img'))image.draggable=false;
    tileName.textContent=title.textContent;
    tile.setAttribute('aria-label','Inspect '+title.textContent);
    thumbnail.replaceChildren(...art.childNodes);
   }
  }
  const focused=document.activeElement;
  let next=this.packedGrid.firstChild;
  for(const {tile} of this.items){
   if(tile.parentElement!==this.packedGrid)continue;
   if(tile!==next)this.packedGrid.insertBefore(tile,next);
   next=tile.nextSibling;
  }
  if(focused instanceof HTMLElement&&document.activeElement!==focused&&this.packedGrid.contains(focused))focused.focus({preventScroll:true});
  const canReorder=this.items.filter(item=>!item.tile.hidden&&this.isPacked(item)).length>=2;
  this.reorderButton.hidden=!canReorder;
  if(!canReorder&&this.reorder)this.setReorder(false);
  else if(this.held&&!this.isPacked(this.held))this.selectMove(null);
  for(const [slot,socket] of this.slots){
   socket.hidden=!this.items.some(item=>item.slot===slot&&!item.card.hidden&&item.card.dataset.bagEquipOwned!=='false');
   socket.toggleAttribute('data-slot-filled',!!socket.querySelector('button:not([hidden])'));
  }
  this.rack.hidden=![...this.slots.values()].some(socket=>!socket.hidden);
  if(this.inspected?.tile.hidden)this.inspect(null,false);
  else this.syncReturn();
  this.previews.refresh();
 }
}
