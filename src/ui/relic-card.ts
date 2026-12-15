export type WearChoice={state:'stored'|'worn';change:(expected:'stored'|'worn')=>boolean};
type Design<T extends WearChoice>={
 name:string;source:string;style:string;
 icon:(item:T)=>SVGSVGElement;
 rarity:(item:T)=>string;
 comparison:(item:T)=>string;
};

export class RelicCard<T extends WearChoice>{
 readonly root=document.createElement('section');
 private label=document.createElement('strong');
 private facts=document.createElement('span');
 private toggle=document.createElement('button');
 private current?:T;
 private signature='';
 private readonly design:Design<T>;
 constructor(refresh:()=>void,design:Design<T>){
  this.design=design;
  this.root.hidden=true;this.root.className='relic-card '+design.style;
  const description=document.createElement('div');
  const source=document.createElement('span');
  source.textContent=design.source;
  this.facts.setAttribute('role','status');
  description.append(this.label,source,this.facts);
  this.toggle.type='button';
  this.toggle.onclick=()=>{
   const item=this.current;
   if(!item||!this.root.isConnected)return;
   const saved=item.change(item.state);
   refresh();
   if(!saved)this.facts.textContent='Gear unchanged. Check storage and reopen the Bag.';
  };
  this.root.append(description,this.toggle);
 }
 paint(item?:T){
  this.current=item;
  this.root.hidden=!item;
  const id=item?item.state+this.design.rarity(item):'';
  if(this.signature===id)return;
  this.signature=id;
  if(!item)return;
  this.root.querySelector('svg')?.remove();
  this.root.prepend(this.design.icon(item));
  const worn=item.state==='worn';
  this.label.textContent=this.design.name+' · '+this.design.rarity(item)+(worn?' · Worn':'');
  this.toggle.textContent=worn?'Store':'Wear';
  this.toggle.setAttribute('aria-label',this.toggle.textContent+' the '+this.design.name);
  this.facts.textContent=this.design.comparison(item);
 }
}
