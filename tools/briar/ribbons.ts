import type {Mode} from './session.ts';

const ribbons=[
 ['Objection','Beat the Bailiff.','The court recognizes your right to remain elsewhere.'],
 ['Hedge fund','Clear Mossward without taking a hit.','Jun has planted your winnings.'],
 ['Fancy footwork','Finish Final appeal untouched.','Two left feet. Both acquitted.'],
 ['Lunch break','Finish the One oatcake circuit.','Pip wants to know who catered.'],
 ['Leftovers','Finish One oatcake with the snack still in your bag.','The bear would like your address.'],
 ['Paw and order','Clear Bare paws.','The chalk has been returned. In poor condition.'],
 ['Well dealt','Win Paw shuffle untouched.','The Bailiff is down to his last card. It is a library card.'],
 ['Nut accountant','Win Acorn audit with all four acorns.','The squirrels have moved your pension into a hollow tree.'],
] as const;
type Finish={mode:Mode|'shuffle'|'audit';acorns?:number;roundHits:number;snack:boolean;circuit:'bare'|'oatcake'|null};

// Records live only in this instance. No score or inventory writes.
export class RibbonBook{
 private earned=new Set<number>();
 get list(){
  return ribbons.map(([name,goal,note],i)=>({name,goal,note,earned:this.earned.has(i)}));
 }
 win({mode,acorns,roundHits,snack,circuit}:Finish){
  const clean=roundHits===0;
  const flags=[mode==='bear',mode==='moss'&&clean,mode==='final'&&clean,
   circuit==='oatcake',circuit==='oatcake'&&snack,circuit==='bare',mode==='shuffle'&&clean,mode==='audit'&&acorns===4];
  const fresh:string[]=[];
  for(const [i,won] of flags.entries())if(won&&!this.earned.has(i)){
   this.earned.add(i);
   fresh.push(ribbons[i]![0]);
  }
  return fresh;
 }
}
