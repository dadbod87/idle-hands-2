import type {BriarState} from '../../src/game/briar-hollow.ts';

// Each four-card deal has two of each move. A failed pair repeats, so a
// player can learn what caught them. Only a counter spends a pair.
const deals=['RRSS','RSRS','RSSR','SRRS','SRSR','SSRR'] as const;
export class Shuffle{
 private pair=0;
 private history:string[]=[];
 private readonly hand:typeof deals[number];
 constructor(index:number){this.hand=deals[index%deals.length]!;}
 get recap(){return this.history.join(' · ');}
 prepare(state:BriarState){
  state.rematch=this.hand[this.pair*2+(state.pairStep===2?1:0)]==='S'?'sweep':'lunge';
 }
 observe(before:BriarState,after:BriarState){
  if(after.foe.health>before.foe.health)this.pair=0;
  if(before.foe.warning&&before.foe.until<=after.at&&after.foe.phase!=='returning'){
   this.history.push((before.foe.warning.kind==='sweep'?'Sweep':'Rush')+(after.health<before.health?' ×':' ✓'));
   if(this.history.length>8)this.history.shift();
   if(after.pairStep===2)after.message='First dodge! Watch his paws for the second move.';
  }
  if(after.foe.health<before.foe.health){
   this.pair++;
   after.message=after.foe.health?'One pair left. The Bailiff is studying his own handwriting.':
    'Case dismissed. The Bailiff has eaten the evidence.';
  }
  if(after.health&&after.foe.health)this.prepare(after);
 }
}
