import type {Lens} from '../game/lampwright.ts';
import {cuts} from '../game/moon-mica.ts';
import {cuffBenefit,cuffCard,cuffPortrait,type CuffChoice} from './waxed-cuff.ts';
import {sashCard,sashPortrait,type SashChoice} from './rootglass-sash.ts';
import {gripLabel} from '../game/bank-run.ts';
import {tideCard,pinPortrait,type TidePin} from './tide-pin.ts';
import type {FieldDeeds} from '../game/title-office.ts';
import {FittingMirror,type Fitting} from './fitting.ts';
import {fieldHonor,milestoneStrip} from './field-milestones.ts';
import {equippedPractice,skillHistory} from './equipped-practice.ts';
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
  chosenTitle?:string;
  deeds?:FieldDeeds;
  fitting?:Fitting;
  outfit?:Dress;
  fieldOutfit?:boolean;
  makerPocket?:boolean;
  look:OutfitLook;
  coat?:WorkshopOuterwear;
  cape?:CapeColor;
  boots?:boolean;
  bankGrip?:boolean;
  pin?:boolean;
  lens?:Lens;
  tidePin?:TidePin;
  sash?:SashChoice;
  cuff?:CuffChoice;
  vest:FieldArmor|null;
  weapon:FieldWeapon|null;
  lantern:boolean;
  nightLantern?:boolean;
  buckler?:boolean;
  finish?:VestFinish;
  die?:import('../game/inkwood-wildlife.ts').Animal;
  kerchief?:FieldKerchief;
  tie?:KerchiefTie;
  goldEdge?:boolean;
  health?:string;
  mana?:string;
  armor?:number;
  damage?:number;
  marks?:number;
  practiceMarks?:Partial<Record<FieldWeapon,number>>;
  training?:TrainingAllocation;
  stepMs?:number;
  fieldTraining?:(goal?:TrainingAllocation)=>void;
};

export class BagPaperDoll{
  readonly figure=document.createElement('figure');
  readonly tools=document.createElement('div');
  readonly portrait=document.createElement('span');
  readonly cuff=cuffCard(()=>this.paint());
  readonly sash=sashCard(()=>this.paint());
  readonly tide=tideCard(()=>this.paint());
  private readonly stats=document.createElement('details');
  private readonly training=document.createElement('button');
  private readonly display=document.createElement('div');
  private readonly mirror:FittingMirror;
  private readonly zoom=document.createElement('button');
  private readonly wardrobe=document.createElement('div');
  private wornKey='';
  private readonly caption=document.createElement('figcaption');
  private readonly health=document.createElement('span');
  private readonly honor=document.createElement('span');
  private readonly armor=document.createElement('span');
  private readonly practice=document.createElement('div');
  private readonly history=document.createElement('details');
  private readonly skills=document.createElement('ul');
  private readonly facts=document.createElement('dl');
  readonly picker=pocketPicker(()=>this.paint());
  private appearance='';
  private values='';

  constructor(private readonly read:()=>PaperDollView){
    this.figure.className='bag-paper-doll';
    this.portrait.className='bag-return-portrait';
    this.portrait.setAttribute('aria-hidden','true');
    this.display.className='bag-paper-portrait';
    this.honor.className='field-honor';
    this.caption.append(this.health,this.armor,this.honor);
    this.zoom.type='button';
    this.zoom.className='portrait-zoom';
    this.zoom.onclick=()=>{
      const open=this.zoom.getAttribute('aria-expanded')!=='true';
      this.enlarge(open);
      // Anchor to the portrait, even when the worn list is taller than the screen.
      const header=this.zoom.closest('dialog')?.querySelector('.dialog-head');
      this.zoom.style.scrollMarginTop=((header?.getBoundingClientRect().height??0)+10)+'px';
      this.zoom.style.scrollMarginBottom=(this.caption.getBoundingClientRect().height+14)+'px';
      this.zoom.scrollIntoView({block:'nearest',behavior:'instant'});
    };
    this.wardrobe.className='portrait-worn';
    this.wardrobe.setAttribute('role','group');
    this.wardrobe.setAttribute('aria-label','Currently worn items');
    this.mirror=new FittingMirror(read,this.display);
    this.figure.append(this.display,this.zoom,this.caption,this.wardrobe,this.mirror.root);
    this.enlarge(false);
    this.stats.className='bag-paper-stats';
    const summary=document.createElement('summary');
    summary.textContent='Character stats';
    this.practice.className='equipped-practice';
    const historyLabel=document.createElement('summary');
    historyLabel.textContent='Field skills';
    this.history.className='skill-history';
    this.history.append(historyLabel,this.skills);
    this.stats.append(summary,this.facts,this.practice,this.history);
    this.tools.className='bag-paper-tools';
    this.training.type='button';
    this.training.className='destination';
    this.training.textContent='Training';
    this.training.setAttribute('aria-label','Open field training');
    this.tools.append(this.stats,this.training);
    this.picker.hidden=true;
  }

  enlarge(open:boolean){
    this.figure.classList.toggle('portrait-expanded',open);
    this.zoom.setAttribute('aria-expanded',String(open));
    this.zoom.setAttribute('aria-label',open?'Shrink equipped portrait':'Enlarge equipped portrait');
    this.zoom.textContent=open?'−':'+';
    this.wardrobe.hidden=!open;
    if(open)this.mirror.paint(this.read());
  }

  worn(entries:{slot:string;name:string;open:()=>void}[]){
    const key=JSON.stringify(entries.map(item=>[item.slot,item.name]));
    if(key===this.wornKey)return;
    this.wornKey=key;
    const heading=document.createElement('strong');
    heading.textContent=entries.length?'Worn gear':'No gear equipped';
    this.wardrobe.replaceChildren(heading);
    for(const entry of entries){
      const button=document.createElement('button');
      const slot=document.createElement('span');
      slot.textContent=entry.slot;
      button.type='button';
      button.append(slot,document.createTextNode(entry.name));
      button.onclick=entry.open;
      this.wardrobe.append(button);
    }
  }

  paint(){
    const data=this.read();
    this.tide.paint(data.tidePin);this.sash.paint(data.sash);this.cuff.paint(data.cuff);
    this.picker.hidden=!data.makerPocket;
    const pocket=data.makerPocket?readPocket():'plain';
    this.training.hidden=!data.fieldTraining;
    this.training.onclick=data.fieldTraining?()=>data.fieldTraining?.():null;
    const {look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,nightLantern,buckler}=data;
    const appearance=JSON.stringify([data.cuff?.state,data.cuff?.face,data.cuff?.quality,data.die,data.lens,data.sash?.state,data.sash?.quality,data.tidePin?.state,data.tidePin?.star,data.outfit,data.fieldOutfit,pocket,look,vest,finish,kerchief,tie,goldEdge,coat,cape,boots,pin,weapon,lantern,nightLantern,buckler]);
    const changed=appearance!==this.appearance;
    if(changed){
      this.appearance=appearance;
      const avatar=kerchiefPreview(data.outfit&&data.outfit.head!=='plain'?{...look,headwear:null}:look);
      avatar.paint(kerchief??'none',vest,tie,finish,goldEdge,coat,cape,boots,data.die);
      avatar.element.setAttribute('aria-label','Your equipped outfit');

      appendOutfitGear(avatar.element,{weapon,buckler,lantern,nightLantern,pin});
      if(data.outfit)portraitStyle(avatar.element,look.rig,data.outfit,!!data.fieldOutfit||!!buckler||!!weapon&&['stormglass','pike','maul','repeater'].includes(weapon));
      if(!cape)portraitStraps(avatar.element,look.rig);
      drawPocket(avatar.element,pocket);
      if(data.cuff?.state==='worn')cuffPortrait(avatar.element,data.cuff);
      if(data.sash?.state==='worn')sashPortrait(avatar.element,data.sash);
      if(data.lens){
        const gem=document.createElementNS('http://www.w3.org/2000/svg','g');
        gem.dataset.outfitLayer='travel-lens';
        gem.innerHTML='<path d="M44 45v7" stroke="#66432a" stroke-width="2"/><circle cx="44" cy="54" r="6" stroke="#392f32" stroke-width="1.4" fill="#f8bc5a"/><circle cx="44" cy="54" r="4" fill="'+cuts[data.lens.cut].color+'"/><path d="M44 51v6M41 54h6" stroke="#fffbe0" stroke-width="1.5"/>';
        avatar.element.append(gem);
      }
      if(data.tidePin?.state==='worn')pinPortrait(avatar.element,data.tidePin.star);
      this.display.replaceChildren(avatar.element);
      // Reuse the confirmed outfit, never the selected item's proposed gear.
      const current=avatar.element.cloneNode(true) as SVGSVGElement;
      current.removeAttribute('aria-label');
      current.removeAttribute('role');
      this.portrait.replaceChildren(current);
    }

    const list:Array<[string,string|number]>=[];
    if(data.cuff?.state==='worn')list.push(['Field bow',cuffBenefit(data.cuff)]);
    if(data.sash?.state==='worn'&&data.sash.quality===2)list.push(['Bank run','1 claw guard']);
    if(data.bankGrip)list.push(['Bank run',gripLabel]);
    if(data.tidePin?.state==='worn')list.push(['Bank run',data.tidePin.star?'+0.35 s per seal, +0.60 s on third':'+0.35 s per seal']);
    if(data.lens)list.push(['Belt light',cuts[data.lens.cut].name+(data.lens.quality===2?' · Precision':' · Travel')]);
    if(data.health!==undefined)list.push(['Health',data.health]);
    if(data.mana!==undefined)list.push(['Mana',data.mana]);
    if(data.armor!==undefined)list.push(['Armor',data.armor]);
    if(data.damage!==undefined)list.push(['Base damage',data.damage]);
    if(data.training)list.push(
      ['Strength',data.training.strength],
      ['Dexterity',data.training.dexterity],
      ['Intelligence',data.training.intelligence??0],
    );
    if(data.stepMs!==undefined)list.push(['Step recovery',(data.stepMs/1000).toFixed(2)+' s']);
    const skill=weapon&&data.marks!==undefined?equippedPractice(weapon,data.marks,data.training):null;
    if(skill)for(const row of skill.facts)list.push([row.label,row.value]);
    const history=skillHistory(data.practiceMarks??{},weapon);
    const values=JSON.stringify([list,skill,history,data.chosenTitle]);
    if((changed||values!==this.values)&&this.figure.classList.contains('portrait-expanded'))this.mirror.paint(data);
    if(values===this.values)return;
    this.values=values;
    const title=data.chosenTitle??fieldHonor(weapon,data.marks??0);
    this.honor.textContent=title?'✦ '+title:'';
    this.honor.hidden=!title;
    this.figure.toggleAttribute('data-honor',!!title);
    this.history.hidden=!history.length;
    this.skills.replaceChildren(...history.map(row=>{
      const li=document.createElement('li'),title=document.createElement('strong');
      title.textContent=row.name+' · Rank '+row.rank+(row.active?' · Equipped':'');
      li.append(title);
      for(const line of [row.marks+(row.marks===1?' mark':' marks'),row.bonuses,row.goal]){
        if(!line)continue;
        const text=document.createElement('span');
        text.textContent=line;
        li.append(text);
      }
      li.append(milestoneStrip(row.id,row.marks));
      return li;
    }));
    this.practice.hidden=!skill;
    this.practice.replaceChildren();
    if(skill){
      const title=document.createElement('strong');
      title.textContent=skill.title;
      this.practice.append(title);
      if(skill.progress){
        const bar=document.createElement('progress');
        bar.max=skill.progress.max;
        bar.value=skill.progress.value;
        bar.setAttribute('aria-label','Marks toward the next rank');
        this.practice.append(bar);
      }
      this.practice.append(document.createTextNode(skill.note));
    }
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
