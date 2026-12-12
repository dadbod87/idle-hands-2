// Executable proposal. Inputs must come from an authoritative encounter ledger.
export type Contribution={resident:string;active:boolean;credit:'damage'|'guard'|'aid'|'objective'|'nearby'};
export type Receipt={resident:string;supplies:number;pearl:boolean};
export const chances=[10,15,20] as const;
export function settle(history:ReadonlyMap<string,readonly Receipt[]>, encounter:string, tier:number, entries:Contribution[], percent:()=>number){
 if(history.has(encounter))return history;
 if(!encounter||!Number.isInteger(tier)||chances[tier]===undefined)throw Error('Unknown encounter or tier');
 const roster=new Set(entries.filter(e=>e.active&&e.resident&&['guard','damage','aid','objective'].includes(e.credit)).map(e=>e.resident));
 const awards=[...roster].sort().map(resident=>{
  const roll=percent();
  if(!Number.isInteger(roll)||roll<0||roll>=100)throw Error('Expected an integer 0–99');
  return {resident,supplies:3,pearl:roll<chances[tier]};
 });
 return new Map(history).set(encounter,awards);
}
export type Registry={lots:Map<string,string>;rooms:Map<string,Set<string>>;revision:number};
export function relocate(reg:Registry,rev:number,resident:string,city:string,discovered:ReadonlySet<string>,lot:string|null,catalog:ReadonlyMap<string,string>){
 if(!resident||reg.revision!==rev||!city||!discovered.has(city))return reg;
 const next={...reg,revision:rev+1};
 if(lot===null){
  const rooms=new Set(reg.rooms.get(resident));
  if(rooms.has(city)||rooms.size>=2)return reg;
  next.rooms=new Map(reg.rooms).set(resident,rooms.add(city));
 }else{
  if(catalog.get(lot)!==city||reg.lots.has(lot))return reg;
  next.lots=new Map(reg.lots);
  for(const [old,owner] of reg.lots)if(owner===resident)next.lots.delete(old);
  next.lots.set(lot,resident);
 }
 return next;
}
