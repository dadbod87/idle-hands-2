// A running joke for the current visit. No quest, town message or saved reward.
export const statements=[
 {
  answer:'The bear started it.',
  courier:'“The bear started it.” Good. Short enough to fit on the part he didn’t eat.',
  clerk:'I interviewed the bear. He says you crossed a fence marked “Bear.” I’m afraid he’s got a point.',
  caretaker:'I put up a second sign for him. It says “People.” He’s been standing behind it all morning.',
 },
 {
  answer:'We were dancing.',
  courier:'Dancing. Right. How many partners normally leave a dance in a wheelbarrow?',
  clerk:'You listed the bear as your dance partner. He’s listed you as a percussion instrument.',
  caretaker:'Your dance lesson left two holes in the lawn. I planted turnips in the deep one.',
 },
 {
  answer:'I’d like a lawyer.',
  courier:'All right. I know a very good one. Can you pay in trout?',
  clerk:'Your lawyer is here. Before we start, did Pip mention he’s also the bear?',
  caretaker:'The bear keeps changing hats and arguing with himself. First time I’ve seen him lose.',
 },
] as const;
export type Witness=typeof statements[number];
export class BriarStatement{
 private owner?:string;
 private choice?:Witness;
 select(owner?:string){
  if(owner!==this.owner){this.owner=owner;this.choice=undefined;}
 }
 read(owner?:string){return owner&&owner===this.owner?this.choice:undefined;}
 answer(owner:string,choice:Witness){
  if(!owner||owner!==this.owner||this.choice||!statements.includes(choice))return false;
  this.choice=choice;
  return true;
 }
}
