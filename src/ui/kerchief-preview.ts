import {gloveSheet,type GloveDye} from '../game/copperwork-gloves.ts';
import {trousersSheet,type TrousersDye} from '../game/work-trousers.ts';
import {FIELD_WEAPONS,type FieldWeapon} from '../game/field-weapons.ts';
import {BUCKLER_ART} from '../game/wicket-buckler.ts';
import {WATERLINE_PIN_ART} from '../game/waterline-pin.ts';
import {shirtSheet,type MarketShirtDye} from '../game/market-shirt.ts';
import {MOSSWALK_SHEET} from '../game/mosswalk-boots.ts';
import type {CapeColor} from '../game/rain-cape.ts';
import {CATALOG_APRON_SHAPES,WORKSHOP_COAT_SHAPES,WORKSHOP_COAT_INK} from '../art/workshop-coat.ts';
import {CATALOG_APRON_PALETTE,WORKSHOP_COAT_PALETTES,type WorkshopOuterwear} from '../game/workshop-coat.ts';
import {residentArt} from '../art/variety.ts';
import type {Headwear} from '../art/headwear.ts';
import {KERCHIEF_RIG_WIDTH,KERCHIEF_INK,KERCHIEF_OUTLINES,KERCHIEF_TRIM,KERCHIEF_GOLD_TRIM} from '../art/field-kerchief.ts';
import {badgeURL} from '../art/field-imprint.ts';
import type {Animal} from '../game/inkwood-wildlife.ts';
import {armorArtName,KERCHIEF_COLORS,KERCHIEF_DYES,KERCHIEF_TIES,type FieldKerchief,type KerchiefTie,type VestFinish} from '../game/field-appearance.ts';
import type {FieldArmor} from '../game/pumpworks.ts';
import type {Point} from '../game/world.ts';

const svgNS='http://www.w3.org/2000/svg';
const svgInk=(value:number)=>'#'+value.toString(16).padStart(6,'0');

function addKerchiefShape(host:SVGElement){
 const cloth=document.createElementNS(svgNS,'polygon'),trim=document.createElementNS(svgNS,'polyline');
 cloth.setAttribute('stroke',svgInk(KERCHIEF_INK));
 cloth.setAttribute('stroke-width','1.3');
 cloth.setAttribute('stroke-linejoin','round');
 trim.setAttribute('fill','none');
 host.append(cloth,trim);
 const points=(vertices:Point[])=>vertices.map(({x,y})=>x+','+y).join(' ');
 return (fill:number|null,tie:KerchiefTie,goldEdge:boolean)=>{
  cloth.style.display=trim.style.display=fill===null?'none':'';
  if(fill===null)return;
  const shape=KERCHIEF_OUTLINES[tie].south;
  cloth.setAttribute('points',points(shape.cloth));
  cloth.setAttribute('fill',svgInk(fill));
  trim.setAttribute('points',points(shape.seam));
  trim.setAttribute('stroke',svgInk(goldEdge?KERCHIEF_GOLD_TRIM:KERCHIEF_TRIM));
  trim.setAttribute('stroke-width',goldEdge?'2.1':'1.2');
 };
}

export function kerchiefIcon(){
 const element=document.createElementNS(svgNS,'svg');
 element.setAttribute('viewBox','14 23 36 31');
 element.setAttribute('width','60');
 element.setAttribute('height','60');
 element.setAttribute('aria-hidden','true');
 element.dataset.kerchiefIcon='';
 const paintShape=addKerchiefShape(element);
 return {element,paint(color:FieldKerchief,tie:KerchiefTie='knot',goldEdge=false){
  if(element.dataset.dye===color&&element.dataset.tie===tie&&element.hasAttribute('data-gold-edge')===goldEdge)return;
  paintShape(color==='none'?0xc6b38d:KERCHIEF_COLORS[color].fill,tie,goldEdge);
  element.dataset.dye=color;
  element.dataset.tie=tie;
  element.toggleAttribute('data-gold-edge',goldEdge);
 }};
}

function capeFrame(part:'back'|'shoulder'){
 const frame=document.createElementNS(svgNS,'svg');
 frame.setAttribute('width','64');
 frame.setAttribute('height','80');
 frame.setAttribute('viewBox','0 0 64 80');
 frame.setAttribute('overflow','hidden');
 frame.dataset.outfitLayer='cape-'+part;
 const art=document.createElementNS(svgNS,'image');
 art.setAttribute('width','256');
 art.setAttribute('height','80');
 frame.append(art);
 return {frame,paint(dye:CapeColor){art.setAttribute('href','/art/tailoring/rain-cape-'+dye+'-'+part+'.svg');}};
}

export function rainCapeIcon(dye:CapeColor){
 const icon=document.createElementNS(svgNS,'svg');
 icon.setAttribute('viewBox','10 28 43 45');
 icon.setAttribute('width','56');
 icon.setAttribute('height','56');
 icon.setAttribute('aria-hidden','true');
 const back=capeFrame('back'),shoulder=capeFrame('shoulder');
 back.paint(dye);
 shoulder.paint(dye);
 icon.append(back.frame,shoulder.frame);
 return icon;
}

export function appendOutfitGear(avatar:SVGSVGElement,gear:{weapon?:FieldWeapon|null;buckler?:boolean;lantern?:boolean;nightLantern?:boolean;pin?:boolean}){
 if(gear.weapon||gear.buckler||gear.lantern)avatar.setAttribute('viewBox','0 0 66 80');
 const add=(layer:string,href:string,[x,y,width,height]:readonly number[])=>{
  const item=document.createElementNS(svgNS,'image');
  item.dataset.outfitLayer=layer;
  for(const [key,value] of Object.entries({href,x,y,width,height}))item.setAttribute(key,String(value));
  avatar.append(item);
 };
 if(gear.pin)add('waterline-pin',WATERLINE_PIN_ART,[35,34,9,9]);
 if(gear.weapon)add('weapon',FIELD_WEAPONS[gear.weapon].art,[35,22,30,40]);
 if(gear.buckler)add('buckler',BUCKLER_ART,[9,37,21,22]);
 if(gear.lantern)add('lantern',gear.nightLantern?'/art/pumpworks/night-shift-lantern.svg':'/art/pumpworks/inspection-lantern.svg',[7,45,13,16]);
}

export type OutfitLook={rig:string;headwear:Headwear|null;marketShirt?:MarketShirtDye;workTrousers?:TrousersDye;copperworkGloves?:GloveDye};
export function kerchiefPreview(look?:OutfitLook){
 const preview=document.createElementNS(svgNS,'svg');
 preview.setAttribute('viewBox',look?'7 0 50 80':'15 28 34 34');
 preview.setAttribute('role','img');
 const sheet=(path:string,width:number,height:number,x=0,y=0)=>{
  const sprite=document.createElementNS(svgNS,'image');
  for(const [key,value] of Object.entries({href:path,x,y,width,height}))sprite.setAttribute(key,String(value));
  return sprite;
 };
 const rig=look?residentArt(look.rig):null;
 const bootLayer=document.createElementNS(svgNS,'svg');
 bootLayer.setAttribute('width','64');
 bootLayer.setAttribute('height','80');
 bootLayer.setAttribute('viewBox','0 0 64 80');
 bootLayer.setAttribute('overflow','hidden');
 bootLayer.dataset.outfitLayer='footwear';
 bootLayer.append(sheet(MOSSWALK_SHEET,1792,80));
 const capeBack=capeFrame('back'),capeShoulder=capeFrame('shoulder');
 if(rig){
  preview.classList.add('outfit-preview');
  const character=sheet('/art/travelers/resident-'+rig+'.svg',1792,80);
  character.dataset.outfitLayer='base';
  preview.append(character);
  if(look?.workTrousers){
   const trousers=sheet(trousersSheet(look.workTrousers),1792,80);
   trousers.dataset.outfitLayer='work-trousers';
   preview.append(trousers);
  }
  if(look?.marketShirt){
   const shirt=sheet(shirtSheet(look.marketShirt),256,80);
   shirt.dataset.outfitLayer='market-shirt';
   shirt.setAttribute('transform','translate(32 0) scale('+KERCHIEF_RIG_WIDTH[rig]+' 1) translate(-32 0)');
   preview.append(shirt);
  }
 }
 const vest=rig?sheet('/art/pumpworks/padded-vest-poses.svg',256,80):sheet('/art/pumpworks/padded-vest.svg',34,34,15,28);
 vest.dataset.outfitLayer='armor';
 const coatLayer=document.createElementNS(svgNS,'g');
 coatLayer.dataset.outfitLayer='workshop-coat';
 const clothes=document.createElementNS(svgNS,'g');
 clothes.dataset.outfitLayer='clothing';
 if(rig){
  const transform='translate(32 0) scale('+KERCHIEF_RIG_WIDTH[rig]+' 1) translate(-32 0)';
  vest.setAttribute('transform',transform);
  capeBack.frame.setAttribute('transform',transform);
  capeShoulder.frame.setAttribute('transform',transform);
  coatLayer.setAttribute('transform',transform);
  clothes.setAttribute('transform',transform);
 }
 const paintClothes=addKerchiefShape(clothes);
 preview.append(vest,clothes);
 if(rig&&look?.copperworkGloves){
  const gloves=sheet(gloveSheet(look.copperworkGloves,rig),1792,80);
  gloves.dataset.outfitLayer='copperwork-gloves';
  preview.append(gloves);
 }
 if(look?.headwear){
  const headwear=sheet('/art/headwear/'+look.headwear+'.svg',1792,80);
  headwear.dataset.outfitLayer='headwear';
  preview.append(headwear);
 }
 return {
  element:preview,
  paint(color:FieldKerchief,armor:FieldArmor|null=null,tie:KerchiefTie='knot',finish:VestFinish='original',goldEdge=false,coat?:WorkshopOuterwear,cape?:CapeColor,boots=false,die?:Animal){
   if(coat){
    drawCoatShape(coatLayer,coat);
    coatLayer.dataset.outfitLayer=coat==='catalog-apron'?'catalog-apron':'workshop-coat';
    preview.insertBefore(coatLayer,coat==='catalog-apron'?clothes:vest);
   }
   else coatLayer.remove();
   if(cape&&rig){
    capeBack.paint(cape);
    capeShoulder.paint(cape);
    preview.prepend(capeBack.frame);
    preview.insertBefore(capeShoulder.frame,clothes);
   }else{
    capeBack.frame.remove();
    capeShoulder.frame.remove();
   }
   if(boots&&rig)preview.insertBefore(bootLayer,coatLayer.parentNode===preview?coatLayer:vest);
   else bootLayer.remove();
   preview.querySelector('[data-outfit-layer=engraving]')?.remove();
   if(die&&armor==='riveted'&&finish==='brass'){
    const badge=sheet(badgeURL(die),13,13,25.5,39);
    badge.dataset.outfitLayer='engraving';badge.dataset.die=die;
    preview.insertBefore(badge,clothes);
   }
   vest.style.display=armor?'':'none';
   if(armor){
    if(rig)vest.setAttribute('width',armor==='jerkin'?'1792':'256');
    vest.setAttribute('href','/art/pumpworks/'+armorArtName(armor,finish,!!rig)+'.svg');
   }
   const wearing=color!=='none';
   paintClothes(wearing?KERCHIEF_COLORS[color].fill:null,tie,goldEdge);
   preview.dataset.tie=tie;
   preview.toggleAttribute('data-gold-edge',wearing&&goldEdge);
   preview.setAttribute('aria-label',wearing?KERCHIEF_COLORS[color].label+' kerchief preview'+(goldEdge?' with gold edge':''):(coat==='catalog-apron'?'Catalog Apron':coat?WORKSHOP_COAT_PALETTES[coat].label+' workshop coat':'No kerchief'));
  },
 };
}


export function kerchiefDyePicker(color:FieldKerchief,worn:boolean,initialTie:KerchiefTie='knot'){
 const colorLabel=document.createElement('label');colorLabel.textContent='Kerchief color';
 const select=document.createElement('select');
 const placeholder=new Option('Choose a dye','none');placeholder.disabled=true;
 select.append(placeholder);
 for(const dye of KERCHIEF_DYES)select.append(new Option(KERCHIEF_COLORS[dye].label,dye));
 select.value=color;
 colorLabel.append(select);
 const tieLabel=document.createElement('label');tieLabel.textContent='Kerchief tie';
 const style=document.createElement('select');
 style.append(new Option('Knot','knot'),new Option('Wrap','wrap'));
 style.value=initialTie;
 tieLabel.append(style);
 const row=document.createElement('div');row.className='sewing-pickers';row.append(colorLabel,tieLabel);
 const wearLabel=document.createElement('label');wearLabel.className='sewing-wear';
 const wear=document.createElement('input');wear.type='checkbox';wear.checked=color==='none'||worn;
 wearLabel.append(wear,' Wear kerchief');
 return {row,select,style,wearLabel,wear,tie:()=>KERCHIEF_TIES.find(tie=>tie===style.value)??'knot',dye:()=>KERCHIEF_DYES.find(dye=>dye===select.value)};
}

function drawCoatShape(parent:SVGElement,dye:WorkshopOuterwear){
 const apron=dye==='catalog-apron';
 const palette=apron?CATALOG_APRON_PALETTE:WORKSHOP_COAT_PALETTES[dye];
 const shape=(apron?CATALOG_APRON_SHAPES:WORKSHOP_COAT_SHAPES).south;
 const part=(tag:'polygon'|'polyline',vertices:Point[],fill:string,stroke:number,width:string)=>{
  const item=document.createElementNS(svgNS,tag);
  item.setAttribute('points',vertices.map(({x,y})=>x+','+y).join(' '));
  item.setAttribute('fill',fill);
  item.setAttribute('stroke',svgInk(stroke));
  item.setAttribute('stroke-width',width);
  item.setAttribute('stroke-linejoin','round');
  return item;
 };
 parent.replaceChildren(part('polygon',shape.cloth,svgInk(palette.cloth),WORKSHOP_COAT_INK,'1.45'),
  part('polygon',shape.lapel,svgInk(palette.lapel),palette.seam,'0.9'),
  ...shape.seams.map(seam=>part('polyline',seam,'none',palette.seam,'1.2')));
}

export function workshopCoatIcon(dye:WorkshopOuterwear){
 const icon=document.createElementNS(svgNS,'svg');
 icon.setAttribute('viewBox','13 26 38 42');
 icon.setAttribute('aria-hidden','true');
 icon.setAttribute('width','62');
 icon.setAttribute('height','59');
 drawCoatShape(icon,dye);
 return icon;
}
