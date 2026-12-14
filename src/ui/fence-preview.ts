import {fenceNames,gardenFence,yardFinishes} from '../game/garden-fence.ts';
import {fenceSample} from '../phaser/PropertyBorder.ts';
import {PROPS} from '../game/live-workshop.ts';
import type {TownPlot} from './town-client.ts';

export function fencePreview(plot:TownPlot){
 const {finish,prop,side}=gardenFence(plot.id,plot.yard);
 const details=document.createElement('details');
 details.className='housing-fences';
 const summary=document.createElement('summary');
 summary.textContent='Fence · '+fenceNames[finish];
 const intro=document.createElement('p');
 intro.textContent=prop?'Your '+PROPS[prop].name+' at front '+side+' sets the fence.':'Both front spots are empty, so your street provides the fence.';
 const rule=document.createElement('p');
 rule.textContent='The front left sets the style. Leave it empty to use the front right. Neighbors see the same fence.';
 const tip=document.createElement('p');
 tip.textContent='On clear evenings, a front planter or trellis draws twice as many fireflies. A wind chime turns their light sea green. The committee is still deciding whether they owe rent.';
 details.append(summary,intro,rule,tip);
 details.ontoggle=()=>{
  if(!details.open||details.querySelector('figure'))return;
  for(const {prop,left,right} of yardFinishes){
   const title=document.createElement('h4');title.textContent=PROPS[prop].name;
   const pair=document.createElement('div');
   for(const [index,style] of [left,right].entries()){
    const figure=document.createElement('figure'),caption=document.createElement('figcaption');
    caption.textContent=(index?'Right · ':'Left · ')+fenceNames[style];
    if(style===finish){figure.className='current';caption.append(' ✓');}
    figure.append(fenceSample(style),caption);pair.append(figure);
   }
   details.append(title,pair);
  }
 };
 return details;
}
