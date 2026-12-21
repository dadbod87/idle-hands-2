import {counterSteps,inHollow,type BriarState} from '../../src/game/briar-hollow.ts';

// Each four-card deal has two of each move. A failed pair repeats, so a
// player can learn what caught them. Only a counter spends a pair.
const deals=['RRSS','RSRS','RSSR','SRRS','SRSR','SSRR'] as const;
export class Shuffle{
 private pair=0;
 private history:string[]=[];
 private readonly hand:typeof deals[number];
 private receipts=new Set<number>();
 private lock?:BriarState['foe']['warning'];
 private marks:ReturnType<typeof counterSteps>=[];
 readonly audit:boolean;
 get count(){return this.receipts.size;}
 private slot(state:BriarState){return this.pair*2+(state.pairStep===2?1:0);}
 acorn(state:BriarState){
  const warning=state.foe.warning;
  const slot=this.slot(state);
  if(!this.audit||!warning||this.receipts.has(slot))return;
  if(this.lock!==warning){
   this.lock=warning;
   this.marks=counterSteps(warning);
  }
  // Alternate sides within a pair and reverse the pattern for pair two.
  return this.marks[(slot===1||slot===2)?1:0]??this.marks[0];
 }
 constructor(index:number,audit=false){this.audit=audit;this.hand=deals[index%deals.length]!;}
 get recap(){return this.history.join(' · ');}
 prepare(state:BriarState){
  state.rematch=this.hand[this.slot(state)]==='S'?'sweep':'lunge';
 }
 observe(before:BriarState,after:BriarState){
  if(!inHollow(after.player))this.receipts.clear();
  if(after.foe.health>before.foe.health)this.pair=0;
  if(before.foe.warning&&before.foe.until<=after.at&&after.foe.phase!=='returning'){
   this.history.push((before.foe.warning.kind==='sweep'?'Sweep':'Rush')+(after.health<before.health?' ×':' ✓'));
   if(this.history.length>8)this.history.shift();
   if(after.pairStep===2)after.message='First dodge! Watch his paws for the second move.';
   const mark=this.acorn(before);
   if(mark&&after.health===before.health&&inHollow(after.player)){
    const caught=Math.hypot(mark.x-after.player.x,mark.y-after.player.y)<=.6;
    if(caught)this.receipts.add(this.slot(before));
    after.message=(caught?'Acorn banked! ':'Acorn missed. ')+(after.pairStep===2?'Dodge again.':'Counter now!');
   }
  }
  if(after.foe.health<before.foe.health){
   this.pair++;
   after.message=after.foe.health?'One pair left. The Bailiff is studying his own handwriting.':
    'Case dismissed. The Bailiff has eaten the evidence.';
  }
  if(after.health&&after.foe.health)this.prepare(after);
 }
}
