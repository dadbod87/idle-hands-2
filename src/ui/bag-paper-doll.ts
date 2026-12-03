import {WATERLINE_PIN_ART} from '../game/waterline-pin.ts';
import {BUCKLER_ART} from '../game/wicket-buckler.ts';
import type {CapeColor} from '../game/rain-cape.ts';
import type {TrainingAllocation} from '../game/adventurer-attributes.ts';
import type {FieldArmor,FieldKerchief,KerchiefTie,VestFinish} from '../game/field-appearance.ts';
import {FIELD_WEAPONS,type FieldWeapon} from '../game/field-weapons.ts';
import type {WorkshopCoatDye} from '../game/workshop-coat.ts';
import {kerchiefPreview,type OutfitLook} from './kerchief-preview.ts';
import './bag-paper-doll.css';

export type PaperDollView={
  look:OutfitLook;
  coat?:WorkshopCoatDye;
  cape?:CapeColor;
  boots?:boolean;
  pin?:boolean;
  vest:FieldArmor|null;
  weapon:FieldWeapon|null;
  lantern:boolean;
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
  private readonly stats=document.createElement('details');
  private readonly training=document.createElement('button');
  private readonly display=document.createElement('div');
  private readonly caption=document.createElement('figcaption');
  private readonly health=document.createElement('span');
  private readonly armor=document.createElement('span');
  private readonly facts=document.createElement('dl');
  private appearance='';
  private values='';

  constructor(private readonly read:()=>PaperDollView){
    this.figure.className='bag-paper-doll';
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
  }

  private accessory(avatar:SVGSVGElement,layer:string,art:string,[x,y,w,h]:readonly [number,number,number,number]){
    const accessory=document.createElementNS('http://www.w3.org/2000/svg','image');
    accessory.dataset.outfitLayer=layer;
    accessory.setAttribute('href',art);
    accessory.setAttribute('x',String(x));
    accessory.setAttribute('y',String(y));
    accessory.setAttribute('width',String(w));
    accessory.setAttribute('height',String(h));
    avatar.append(accessory);
  }

  paint(){
    const data=this.read();
    this.training.hidden=!data.fieldTraining;
    this.training.onclick=data.fieldTraining??null;
    const {look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,buckler}=data;
    const appearance=JSON.stringify([look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,buckler]);
    if(appearance!==this.appearance){
      this.appearance=appearance;
      const avatar=kerchiefPreview(look);
      avatar.paint(kerchief??'none',vest,tie,finish,goldEdge,coat,cape,boots);
      avatar.element.setAttribute('aria-label','Your equipped outfit');
      if(weapon||lantern||buckler)avatar.element.setAttribute('viewBox','0 0 66 80');
      if(pin)this.accessory(avatar.element,'waterline-pin',WATERLINE_PIN_ART,[35,34,9,9]);
      if(weapon)this.accessory(avatar.element,'weapon',FIELD_WEAPONS[weapon].art,[35,22,30,40]);
      if(buckler)this.accessory(avatar.element,'buckler',BUCKLER_ART,[9,37,21,22]);
      if(lantern)this.accessory(avatar.element,'lantern','/art/pumpworks/inspection-lantern.svg',[7,45,13,16]);
      this.display.replaceChildren(avatar.element);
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
