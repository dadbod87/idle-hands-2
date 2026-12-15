import type {FlowerUse} from './ada.ts';
import type {Sash} from './rootglass-sash.ts';
import {GARDEN_RULES,type GardenLike} from './garden.ts';
import type {ParcelMark} from './unclaimed-parcel.ts';

export function gardenNote(g:GardenLike,now:number,letterboxMade:boolean,flowers:FlowerUse='print'){
 const time=Math.max(now,g.observedAt);
 const growing=g.beds.flatMap((bed,i)=>bed?[{...bed,bed:i}]:[]);
 growing.sort((a,b)=>a.readyAt-b.readyAt);
 const ripe=growing.find(b=>b.readyAt<=time&&g.produce[b.crop]<GARDEN_RULES.stack);
 if(ripe)return {text:'Bed '+(ripe.bed+1)+' · '+(ripe.crop==='radish'?'Radish':'Marigold')+' ready. Inspect the beds to harvest.'};
 if(g.produce.radish)return {text:letterboxMade?'Take a radish to the café for a tasting.':'Save a radish for Pip’s letterbox or visit the café.'};
 if(g.produce.marigold)return {text:flowers==='print'?'Show Ada your marigold to preview its workshop print.':
  flowers==='trellis'?'Ask Ada for the route to Mabel’s trellis.':'Save your marigold. First Pressing unlocks Mabel’s trellis.'};
 const first=growing[0];
 if(first){
  const name=first.crop==='radish'?'Radish':'Marigold';
  return {text:'Bed '+(first.bed+1)+' · '+name+' growing. Inspect the beds for timing or explore while it grows.',watch:first};
 }
 if(g.seeds.radish)return {text:g.firstRadishUsed?'Your bound radish seed is ready to plant again.':'Inspect your three beds. A first radish takes five minutes.'};
 if(g.seeds.marigold)return {text:'Plant a marigold for the trellis at your bench.'};
 return {text:'Ask the allotment attendant about seeds.'};
}

export function inkwoodNote(marks:ReadonlySet<ParcelMark>|null,rootglass=false,sash?:Sash|null){
 if(!marks)return 'Check the parcel in your Journal before setting out.';
 if(!marks.has('pass'))return 'Ask Pip in the square about a parcel for a tree.';
 if(!marks.has('trailhead')&&!marks.has('lookout'))return 'Follow cart tracks to the stump or birdsong to the lookout.';
 if(!marks.has('lookout'))return 'Find the wren at the bird sign for the second clue.';
 if(!marks.has('trailhead'))return 'Inspect the stump for the missing cart tracks.';
 if(!marks.has('delivered'))return 'Take the nest liner to the old sign.';
 if(!marks.has('receipt'))return 'Return to Pip in the square with two tiny signatures.';
 if(rootglass){
  if(!sash)return 'Take Rootglass to Nell’s loom in the market, or try Echo Cleft.';
  if(sash.quality===1)return 'Reweave Buried light in eight moves at Nell’s loom for a Moonpool guard.';
  if(sash.state==='stored')return 'Wear the fine Rootglass sash in Bag → Gear before the Moonpool Bank run.';
  if(!marks.has('plate'))return 'Sash ready. Ring the bells at Echo Cleft to reach Moonpool.';
  return 'Descend at Echo Cleft. Your sash catches one pinch per Moonpool Bank run.';
 }
 if(!marks.has('plate'))return 'Try the bells at Echo Cleft or follow the rumbling to the stump.';
 return 'Descend at Echo Cleft for Moonpool. The stump is rumbling again.';
}
