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
