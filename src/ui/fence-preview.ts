import {canChooseFence,type BorderFinish,fenceNames,gardenFence,yardFinishes} from '../game/garden-fence.ts';
import {homeExteriorForPlot,RESIDENTIAL_ASSETS,HOUSING_ASSETS} from '../art/residential.ts';
import {HOME_CATALOG} from '../art/home.ts';
import {paintHouse} from '../phaser/HouseFront.ts';
import {contractPlan} from '../design/housing-contract.ts';
import {fenceSample,frontageSample} from '../phaser/PropertyBorder.ts';
import {PROPS} from '../game/live-workshop.ts';
import type {TownPlot} from './town-client.ts';

export function fencePreview(plot:TownPlot,owned:Readonly<Partial<Record<string,number>>>,choose:(finish:BorderFinish|null)=>void){
 const {finish,prop,side}=gardenFence(plot.id,plot.yard,plot.fenceFinish);
 const details=document.createElement('details');
 details.className='housing-fences';
 const summary=document.createElement('summary');
 summary.textContent='Fence · '+fenceNames[finish];
 const intro=document.createElement('p');
 intro.textContent=plot.fenceFinish?'Pinned · Your fence stays when you move or put away a furnishing.':prop?'Your '+PROPS[prop].name+' at front '+side+' sets the fence.':'Both front spots are empty, so your street provides the fence.';
 const rule=document.createElement('p');
 rule.textContent='Pin a fence, path and trees for free. Keep the furnishing anywhere. Automatic follows the front left, then the right, then the street.';
 const option=(label:string,style:BorderFinish|null)=>{
  const b=document.createElement('button');
  b.type='button';b.className='destination';
  b.textContent=label;
  b.dataset.fenceChoice=style??'auto';
  b.onclick=()=>choose(style);
  return b;
 };
 const tip=document.createElement('p');
 tip.textContent='On clear evenings, a front planter or trellis draws twice as many fireflies. A wind chime turns their light sea green. The committee is still deciding whether they owe rent.';
 details.append(summary,intro);
 if(plot.fenceFinish)details.append(option('Use automatic · '+fenceNames[gardenFence(plot.id,plot.yard).finish],null));
 details.append(rule);
 details.ontoggle=()=>{
  if(!details.open||details.querySelector('figure'))return;
  const controls=document.createElement('nav');
  controls.setAttribute('aria-label','Preview fence finishes');
  controls.className='fence-views';
  const state=document.createElement('p');state.setAttribute('role','status');
  state.textContent='Loading your house…';
  const samples=new Map<BorderFinish,HTMLCanvasElement>();
  const meta=homeExteriorForPlot(plot.id,plot.level,plot.planId);
  const footprint=plot.planId?contractPlan(plot.planId):{width:6.5,height:7.5};
  const house=document.createElement('canvas');
  const modes=['House','Garden','Gate'] as const;
  function display(mode:typeof modes[number]){
   for(const [id,old] of samples){
    const sample=mode==='Gate'?fenceSample(id):frontageSample(id,mode==='House'?house:null,meta.foot,footprint.width/6.5,footprint.height/7.5);
    old.replaceWith(sample);samples.set(id,sample);
   }
   for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===mode));
   state.textContent=mode==='Gate'?'Gate details · Scroll to compare all eight.':mode==='House'?'Your house and path · Yard items are hidden for this preview.':'House hidden · See the trees and fence corners.';
  }
  for(const mode of modes){
   const b=document.createElement('button');
   b.type='button';b.textContent=mode;b.onclick=()=>display(mode);controls.append(b);
  }
  const catalog=document.createElement('section');catalog.className='fence-catalog';
  details.append(state,catalog);
  for(const {prop,left,right} of yardFinishes){
   const title=document.createElement('h4');const unlocked=canChooseFence(left,owned);
   title.textContent=(unlocked?'':'Requires ')+PROPS[prop].name;
   const pair=document.createElement('div');
   for(const [index,style] of [left,right].entries()){
    const figure=document.createElement('figure'),caption=document.createElement('figcaption');
    caption.textContent=(index?'Right · ':'Left · ')+fenceNames[style];
    if(style===finish){figure.className='current';caption.append(' ✓');}
    const small=fenceSample(style);
    samples.set(style,small);
    figure.append(small,caption);
    if(unlocked&&style!==plot.fenceFinish)figure.append(option('Pin '+fenceNames[style],style));
    pair.append(figure);
   }
   const group=document.createElement('section');
   group.append(title,pair);catalog.append(group);
  }
  details.append(tip);
  const folder=plot.planId?'housing':meta.family==='cottage'?'homes':'residential';
  const assets=plot.planId?HOUSING_ASSETS:meta.family==='cottage'?HOME_CATALOG.assets:RESIDENTIAL_ASSETS;
  const file=assets.find(item=>item.id===meta.id)?.file;
  const image=new Image();
  image.onerror=()=>{state.textContent='House art unavailable. Gate close-ups still work.';};
  image.onload=()=>{
   if(!details.isConnected)return;
   house.width=meta.width;house.height=meta.height;
   const c=house.getContext('2d')!;
   c.drawImage(image,0,0,meta.width,meta.height);paintHouse(c,meta);
   state.before(controls);display('House');
  };
  if(file)image.src='/art/'+folder+'/'+file;
  else state.textContent='Gate close-ups only.';
 };
 return details;
}
