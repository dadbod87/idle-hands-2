import {portraitStyle} from '../art/traveler-style.ts';
import type {Dress} from '../game/traveler-style.ts';
import {drawPocket,pocketPicker,readPocket} from './maker-pocket.ts';
import {portraitStraps} from '../art/travel-pack.ts';
import type {CapeColor} from '../game/rain-cape.ts';
import type {TrainingAllocation} from '../game/adventurer-attributes.ts';
import type {FieldArmor,FieldKerchief,KerchiefTie,VestFinish} from '../game/field-appearance.ts';
import type {FieldWeapon} from '../game/field-weapons.ts';
import type {WorkshopOuterwear} from '../game/workshop-coat.ts';
import {appendOutfitGear,kerchiefPreview,type OutfitLook} from './kerchief-preview.ts';
import './bag-paper-doll.css';

export type PaperDollView={
  outfit?:Dress;
  fieldOutfit?:boolean;
  makerPocket?:boolean;
  look:OutfitLook;
  coat?:WorkshopOuterwear;
  cape?:CapeColor;
  boots?:boolean;
  pin?:boolean;
  vest:FieldArmor|null;
  weapon:FieldWeapon|null;
  lantern:boolean;
  nightLantern?:boolean;
  buckler?:boolean;
  finish?:VestFinish;
  kerchief?:FieldKerchief;
  tie?:KerchiefTie;
  goldEdge?:boolean;
  health?:string;
  mana?:string;
  armor?:number;
  damage?:number;
  training?:TrainingAllocation;
  fieldTraining?:()=>void;
};

export class BagPaperDoll{
  readonly figure=document.createElement('figure');
  readonly tools=document.createElement('div');
  readonly portrait=document.createElement('span');
  private readonly stats=document.createElement('details');
  private readonly training=document.createElement('button');
  private readonly display=document.createElement('div');
  private readonly caption=document.createElement('figcaption');
  private readonly health=document.createElement('span');
  private readonly armor=document.createElement('span');
  private readonly facts=document.createElement('dl');
  readonly picker=pocketPicker(()=>this.paint());
  private appearance='';
  private values='';

  constructor(private readonly read:()=>PaperDollView){
    this.figure.className='bag-paper-doll';
    this.portrait.className='bag-return-portrait';
    this.portrait.setAttribute('aria-hidden','true');
    this.display.className='bag-paper-portrait';
    this.caption.append(this.health,this.armor);
    this.figure.append(this.display,this.caption);
    this.stats.className='bag-paper-stats';
    const summary=document.createElement('summary');
    summary.textContent='Character stats';
    this.stats.append(summary,this.facts);
    this.tools.className='bag-paper-tools';
    this.training.type='button';
    this.training.className='destination';
    this.training.textContent='Training';
    this.training.setAttribute('aria-label','Open field training');
    this.tools.append(this.stats,this.training);
    this.picker.hidden=true;
  }

  paint(){
    const data=this.read();
    this.picker.hidden=!data.makerPocket;
    const pocket=data.makerPocket?readPocket():'plain';
    this.training.hidden=!data.fieldTraining;
    this.training.onclick=data.fieldTraining??null;
    const {look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,nightLantern,buckler}=data;
    const appearance=JSON.stringify([data.outfit,data.fieldOutfit,pocket,look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,nightLantern,buckler]);
    if(appearance!==this.appearance){
      this.appearance=appearance;
      const avatar=kerchiefPreview(data.outfit&&data.outfit.head!=='plain'?{...look,headwear:null}:look);
      avatar.paint(kerchief??'none',vest,tie,finish,goldEdge,coat,cape,boots);
      avatar.element.setAttribute('aria-label','Your equipped outfit');

      appendOutfitGear(avatar.element,{weapon,buckler,lantern,nightLantern,pin});
      if(data.outfit)portraitStyle(avatar.element,look.rig,data.outfit,!!data.fieldOutfit||!!buckler||!!weapon&&['stormglass','pike','maul','repeater'].includes(weapon));
      if(!cape)portraitStraps(avatar.element,look.rig);
      drawPocket(avatar.element,pocket);
      this.display.replaceChildren(avatar.element);
      // Reuse the confirmed outfit, never the selected item's proposed gear.
      const current=avatar.element.cloneNode(true) as SVGSVGElement;
      current.removeAttribute('aria-label');
      current.removeAttribute('role');
      this.portrait.replaceChildren(current);
    }

    const list:Array<[string,string|number]>=[];
    if(data.health!==undefined)list.push(['Health',data.health]);
    if(data.mana!==undefined)list.push(['Mana',data.mana]);
    if(data.armor!==undefined)list.push(['Armor',data.armor]);
    if(data.damage!==undefined)list.push(['Base damage',data.damage]);
    if(data.training)list.push(
      ['Strength',data.training.strength],
      ['Dexterity',data.training.dexterity],
      ['Intelligence',data.training.intelligence??0],
    );
    const values=JSON.stringify(list);
    if(values===this.values)return;
    this.values=values;
    this.health.hidden=data.health===undefined;
    this.health.textContent=data.health?'HP '+data.health:'';
    this.armor.textContent=data.armor===undefined?'Your outfit':'Armor '+data.armor;
    this.stats.hidden=list.length===0;
    this.facts.replaceChildren(...list.map(([label,value])=>{
      const row=document.createElement('div');
      const name=document.createElement('dt');
      const amount=document.createElement('dd');
      name.textContent=label;
      amount.textContent=String(value);
      row.append(name,amount);
      return row;
    }));
  }
}
