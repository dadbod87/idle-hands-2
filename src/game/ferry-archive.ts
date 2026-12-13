import {WICK_ROUTES} from './wick-garden.ts';

export const crossingEnding='Mara is teaching ten children to tie knots on the bank. She grins when she sees your bell. “Keep it. My brother will hear us coming.” The children strike the hull in unison. A ferry answers from the fog.';

export const chapters=[
 ['bench','The blue thread','Walk with WASD or tap open ground. Follow the path to the workshop and stand by the work bench. Use the action button to inspect it. Your Bag holds supplies and the Journal tracks work.'],
 ['commons-market','A maker’s mark','Blue thread knots a receipt to the bench. “Mara. One brass clapper. Paid in pears.” Someone has stamped the Market Shelter seal on the back.'],
 ['commons-orchard','The missing delivery','The market keeper remembers Mara. “She didn’t buy that clapper. She traded it for rope. Took the entire coil east to the orchard.”'],
 ['commons-pond','A line in the water','At the last tree the rope runs south, heavy with wet leaves. A wooden float bears the crest of Founders’ pond.'],
 ['commons-riverwalk','The night crossing','In the reeds, a salvaged skiff. Ten tiny handprints on the hull. A note under the seat reads “All safe. Meet us at Riverwalk.”'],
] as const;

// Only a contiguous chain of discoveries reveals the letter following each clue.
export function storyArchive(seen:ReadonlySet<string>,memories:number){
 const letters:Array<{title:string;text:string;key:string}>=[];
 for(const [i,[id,title,text]] of chapters.entries()){
  if(!seen.has(id))break;
  letters.push({title:'Chapter '+(i+1)+' · '+title,text,key:'chapter'+i});
 }
 for(const [i,route] of WICK_ROUTES.entries()){
  if(memories<=i)break;
  letters.push({title:'Lantern · '+route.text,text:route.memory,key:'echo'+i});
 }
 return letters;
}
