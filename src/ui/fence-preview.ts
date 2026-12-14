import {canChooseFence,type BorderFinish,fenceNames,gardenFence,yardFinishes} from '../game/garden-fence.ts';
import {fenceSample} from '../phaser/PropertyBorder.ts';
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
 rule.textContent='Pin either style from a furnishing you own. It’s free, and the item stays yours. Automatic follows the front left, then the right, then the street.';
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
  for(const {prop,left,right} of yardFinishes){
   const title=document.createElement('h4');const unlocked=canChooseFence(left,owned);
   title.textContent=(unlocked?'':'Requires ')+PROPS[prop].name;
   const pair=document.createElement('div');
   for(const [index,style] of [left,right].entries()){
    const figure=document.createElement('figure'),caption=document.createElement('figcaption');
    caption.textContent=(index?'Right · ':'Left · ')+fenceNames[style];
    if(style===finish){figure.className='current';caption.append(' ✓');}
    figure.append(fenceSample(style),caption);
    if(unlocked&&style!==plot.fenceFinish)figure.append(option('Pin '+fenceNames[style],style));
    pair.append(figure);
   }
   details.append(title,pair);
  }
  details.append(tip);
 };
 return details;
}
