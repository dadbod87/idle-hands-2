import {INDOOR_PROPS,PLACEMENT_SLOTS,type PropId,type SlotId,type WorkshopState} from './live-workshop.ts';
export type Layout=WorkshopState['placements'];
type Move={kind:'remove';slot:SlotId}|{kind:'place';slot:SlotId;prop:PropId;fromSlot?:SlotId};
export type Plan={name:string;layout:Layout};
export const planKey=(owner:string,index:number)=>'ih2:room-plan:v1:'+encodeURIComponent(owner)+':'+index;

export function parsePlan(raw:string|null):Plan|null{
 if(!raw)return null;
 try{
  const p=JSON.parse(raw);
  if(typeof p?.name!=='string'||!p.name.trim()||p.name.length>32||Object.keys(p.layout).length!==PLACEMENT_SLOTS.length)return null;
  for(const {id} of PLACEMENT_SLOTS){
   if(p.layout[id]!==null&&!INDOOR_PROPS.includes(p.layout[id]))return null;
  }
  return {name:p.name,layout:p.layout};
 }catch{return null;}
}

const slots=PLACEMENT_SLOTS.map(s=>s.id);
const count=(room:Layout,prop:PropId)=>slots.filter(s=>room[s]===prop).length;

// Build a sequence of ordinary placement commands. Never borrow an already
// matching copy. A full-room cycle needs one removal to free its first nook.
export function arrangeRoom(state:Pick<WorkshopState,'owned'|'placements'>,goal:Layout){
 const room={...state.placements};
 const moves:Move[]=[];
 const missing=INDOOR_PROPS.filter(p=>count(goal,p)>(state.owned[p]??0));
 if(missing.length)return {moves,missing};
 for(let step=0;step<slots.length*2;step++){
  const wrong=slots.filter(s=>room[s]!==goal[s]);
  if(!wrong.length)break;
  const target=wrong.find(s=>!room[s]);
  if(target){
   const prop=goal[target]!;
   const fromSlot=wrong.find(s=>room[s]===prop);
   if(fromSlot)room[fromSlot]=null;
   room[target]=prop;
   moves.push({kind:'place',slot:target,prop,...(fromSlot?{fromSlot}:{})});
  }else{
   const slot=wrong.find(s=>!goal[s])??wrong[0]!;
   room[slot]=null;
   moves.push({kind:'remove',slot});
  }
 }
 return {moves,missing};
}

// The first room uses only the five starting pieces. Each later design
// keeps an open nook and introduces at most one new workshop technique.
type Design=Plan&{story:string};
function design(name:string,story:string,props:(PropId|null)[]):Design{
 const layout=Object.fromEntries(PLACEMENT_SLOTS.map(({id},i)=>[id,props[i]??null])) as Layout;
 return {name,story,layout};
}
export const roomDesigns=[
 design('The night reader','A chair by the light, a shelf within reach and a crate for books you swear you will finish.',
  ['shelf','lamp','crate','stool','rug',null]),
 design('A sitting tenant','A planter by the lamp. A stool for the gardener. The mouse insists the rug came furnished.',
  ['planter','lamp','shelf',null,'rug','stool']),
 design('Dry feet first','The boot rack gets the warmest spot. The boots have seniority.',
  ['lamp','shelf','planter','damp-boot-rack',null,'rug']),
 design('Company for tea','Seat two by the lamp. The mouse counts as one guest regardless of how many forks arrive.',
  ['planter','lamp','shelf','rug','two-person-bench',null]),
 design('The midnight shift','A clock keeps watch over the bench. Its application for overtime is pending.',
  ['workshop-timekeeper','lamp','planter',null,'two-person-bench','rug']),
 design('The neighborhood clinic','Every drawer has a label. Every label says miscellaneous.',
  ['apothecary-cabinet','lamp','planter','damp-boot-rack','two-person-bench',null]),
];
export function designProgress(state:Pick<WorkshopState,'placements'>,plan:Plan){
 return slots.filter(id=>state.placements[id]===plan.layout[id]).length;
}
