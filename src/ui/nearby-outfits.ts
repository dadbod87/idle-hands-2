import {portraitStyle} from '../art/traveler-style.ts';
import {publicOutfit,garmentNames} from '../game/public-outfit.ts';
import type {Dress} from '../game/traveler-style.ts';
import {GLOVE_COLORS,GLOVES_NAME,validGloveDye} from '../game/copperwork-gloves.ts';
import {PLATE_NAME} from '../game/sluicekeepers-plate.ts';
import {TROUSERS_COLORS,TROUSERS_NAME,validTrousersDye} from '../game/work-trousers.ts';
import {WATERLINE_PIN_NAME} from '../game/waterline-pin.ts';
import {JERKIN_NAME} from '../game/hedgehide-jerkin.ts';
import {MARKET_SHIRT_NAME,MARKET_SHIRT_COLORS,validMarketShirtDye} from '../game/market-shirt.ts';
import {MOSSWALK_BOOTS} from '../game/mosswalk-boots.ts';
import {BUCKLER_ART,BUCKLER_NAME} from '../game/wicket-buckler.ts';
import {CAPE_PALETTES,validCapeColor} from '../game/rain-cape.ts';
import {WORKSHOP_COAT_PALETTES,validWorkshopOuterwear} from '../game/workshop-coat.ts';
import {headwearName,isHeadwear} from '../art/headwear.ts';
import {KERCHIEF_COLORS,KERCHIEF_TIE_NAMES,VEST_FINISH_NAMES,OUTFIT_INSPECTION_RADIUS,validKerchief,validWornArmor} from '../game/field-appearance.ts';
import {FIELD_WEAPONS,isFieldWeapon} from '../game/field-weapons.ts';
import type {Point} from '../game/world.ts';
import {APRON_NAME} from '../game/catalog-apron.ts';
import {appendOutfitGear,kerchiefPreview,rainCapeIcon,workshopCoatIcon} from './kerchief-preview.ts';
import type {MapResident} from './town-map.ts';
import './nearby-outfits.css';

export type OutfitScope={homePlotId?:string;districtId?:string;field?:boolean;dressFor?:(id:string)=>Dress|undefined};
function wornStyle(peer:MapResident,scope:OutfitScope){
 return peer.id?publicOutfit(scope.dressFor?.(peer.id),!!scope.field,peer.wornBuckler===true,peer.wornWeapon):undefined;
}
export function nearbyOutfits(
 peers:readonly MapResident[]|null|undefined,room:string,feet:Point,scope:OutfitScope,
){
 return (peers??[]).filter(peer=>!!peer.id&&peer.room===room
  &&(!room.startsWith('home')||!!scope.homePlotId&&peer.homePlotId===scope.homePlotId)
  &&(room!=='neighborhood'||!!scope.districtId&&peer.districtId===scope.districtId)
  &&Math.hypot(peer.position?.x-feet.x,peer.position?.y-feet.y)<=OUTFIT_INSPECTION_RADIUS
  &&(wornStyle(peer,scope)||isHeadwear(peer.headwear)||validWornArmor(peer.wornArmor)||isFieldWeapon(peer.wornWeapon)||peer.wornBuckler===true||peer.wornMosswalkBoots===true||peer.wornWaterlinePin===true||validCapeColor(peer.rainCape)||validMarketShirtDye(peer.marketShirt)||validTrousersDye(peer.workTrousers)||validGloveDye(peer.copperworkGloves)||validWorkshopOuterwear(peer.workshopCoat)||validKerchief(peer.kerchief)&&peer.kerchief!=='none'));
}

export function nearbyOutfitList(room:string,position:Point,scope:OutfitScope,inspect:(id:string)=>void){
 const section=document.createElement('details');
 section.className='places-group nearby-outfits';
 const summary=document.createElement('summary');
 summary.textContent='Nearby outfits';
 summary.tabIndex=0;
 const choices=document.createElement('div');
 section.append(summary,choices);
 let shown='';
 return {section,update(peers:readonly MapResident[]|null|undefined){
  const residents=nearbyOutfits(peers,room,position,scope).slice(0,12);
  const key=JSON.stringify(residents.map(({id,name})=>[id,name]));
  if(key===shown)return;
  shown=key;
  const wasFocused=section.contains(document.activeElement);
  choices.replaceChildren(...residents.map(peer=>{
   const button=document.createElement('button');
   button.className='destination';button.type='button';
   button.textContent='See '+peer.name+'’s outfit';
   button.onclick=()=>inspect(peer.id!);
   return button;
  }));
  section.hidden=residents.length===0;
  if(wasFocused&&!section.hidden)summary.focus();
  if(wasFocused&&section.hidden)section.closest('dialog')?.querySelector<HTMLElement>('.dialog-head button')?.focus();
 }};
}

export function residentOutfit(body:HTMLElement,back:()=>void,scope:OutfitScope={}){
 const section=document.createElement('section');
 section.className='resident-outfit';
 const appearance=document.createElement('div');
 const itemList=document.createElement('ul');
 const status=document.createElement('p');
 status.role='status';
 const go=document.createElement('button');
 go.type='button';go.className='destination';go.textContent='Back to Places';go.onclick=back;
 section.append(appearance,itemList,status,go);body.append(section);
 return (peer:MapResident|undefined)=>{
  if(!section.isConnected)return;
  const dress=peer&&wornStyle(peer,scope);
  const hat=(!dress||dress.head==='plain')&&isHeadwear(peer?.headwear)?peer.headwear:null;
  const color=validKerchief(peer?.kerchief)?peer.kerchief:'none';
  const tie=peer?.kerchiefTie==='wrap'?'wrap':'knot';
  const vest=validWornArmor(peer?.wornArmor)?peer.wornArmor:null;
  const coat=validWorkshopOuterwear(peer?.workshopCoat)?peer.workshopCoat:undefined;
  const cape=validCapeColor(peer?.rainCape)?peer.rainCape:undefined;
  const marketShirt=validMarketShirtDye(peer?.marketShirt)?peer.marketShirt:undefined;
  const workTrousers=validTrousersDye(peer?.workTrousers)?peer.workTrousers:undefined;
  const copperworkGloves=validGloveDye(peer?.copperworkGloves)?peer.copperworkGloves:undefined;
  const weaponId=isFieldWeapon(peer?.wornWeapon)?peer.wornWeapon:null;
  const weapon=weaponId?FIELD_WEAPONS[weaponId]:null;
  const buckler=peer?.wornBuckler===true;
  const boots=peer?.wornMosswalkBoots===true;
  const pin=peer?.wornWaterlinePin===true;
  const goldEdge=color!=='none'&&peer?.kerchiefGoldEdge===true;
  const state=peer?JSON.stringify([peer.id,peer.name,dress,hat,vest,color,tie,goldEdge,coat,cape,buckler,boots,pin,marketShirt,workTrousers,copperworkGloves,weapon?.name]):'away';
  if(state===section.dataset.outfit)return;
  section.dataset.outfit=state;
  appearance.replaceChildren();itemList.replaceChildren();
  status.textContent=peer?'':'This resident has moved away or packed their outfit.';
  if(!peer)return;
  const preview=kerchiefPreview({rig:peer.id!,headwear:hat,marketShirt,workTrousers,copperworkGloves});
  preview.paint(color,vest?.armor??null,tie,vest?.finish,goldEdge,coat,cape,boots);
  appendOutfitGear(preview.element,{weapon:weaponId,buckler,pin});
  if(dress)portraitStyle(preview.element,peer.id!,dress,false);
  preview.element.setAttribute('aria-label',peer.name+'’s outfit');
  appearance.append(preview.element);
  if(coat){
   const item=document.createElement('li');
   item.className='resident-coat-detail';
   item.append(workshopCoatIcon(coat),coat==='catalog-apron'?APRON_NAME:'Workshop coat · '+WORKSHOP_COAT_PALETTES[coat].label);
   itemList.append(item);
  }
  if(cape){
   const item=document.createElement('li');
   item.className='resident-coat-detail';
   item.append(rainCapeIcon(cape),'Rain Clerk’s Cape · '+CAPE_PALETTES[cape].name);
   itemList.append(item);
  }
  for(const name of [
   ...(dress?garmentNames(dress):[]),
   ...(hat?[headwearName[hat]]:[]),
   ...(boots?[MOSSWALK_BOOTS]:[]),
   ...(pin?[WATERLINE_PIN_NAME]:[]),
   ...(workTrousers?[TROUSERS_NAME+' · '+TROUSERS_COLORS[workTrousers]]:[]),
   ...(copperworkGloves?[GLOVES_NAME+' · '+GLOVE_COLORS[copperworkGloves]]:[]),
   ...(marketShirt?[MARKET_SHIRT_COLORS[marketShirt].name+' '+MARKET_SHIRT_NAME]:[]),
   ...(vest?[(vest.armor==='plate'?PLATE_NAME:vest.armor==='jerkin'?JERKIN_NAME:vest.armor==='riveted'?'Riveted survey vest':'Padded vest')+(vest.finish==='original'?'':' · '+VEST_FINISH_NAMES[vest.finish])]:[]),
   ...(color!=='none'?[KERCHIEF_COLORS[color].label+' · '+KERCHIEF_TIE_NAMES[tie]+(goldEdge?' · Gold edge':'')]:[]),
  ]){
   const item=document.createElement('li');item.textContent=name;itemList.append(item);
  }
  if(buckler){
   const item=document.createElement('li');item.className='resident-field-weapon';
   const icon=document.createElement('img');icon.src=BUCKLER_ART;icon.alt='';
   item.append(icon,BUCKLER_NAME);itemList.append(item);
  }
  if(weapon){
   const item=document.createElement('li');
   item.className='resident-field-weapon';
   const icon=document.createElement('img');
   icon.src=weapon.art;
   icon.alt='';
   item.append(icon,weapon.name);
   itemList.append(item);
  }
 };
}
