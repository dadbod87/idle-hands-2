import {PLACEMENT_SLOTS,type PropId,type WorkshopState} from '../game/live-workshop.ts';

export function workshopSources(state:WorkshopState,id:PropId,elsewhere:number){
 const placed=PLACEMENT_SLOTS.filter(slot=>state.placements[slot.id]===id);
 const free=(state.owned[id]??0)-elsewhere-placed.length;
 const options:{key:string;label:string}[]=placed.map(slot=>({key:String(slot.id),label:slot.label}));
 if(free>0)options.unshift({key:'bag',label:'Bag · '+free+' free'});
 return options;
}
