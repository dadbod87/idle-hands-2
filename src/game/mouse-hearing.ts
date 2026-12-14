import type {WorkshopState} from './live-workshop.ts';
import type {Deed} from './title-office.ts';

export const hearingKey=(owner:string)=>'ih2:mouse-hearing:v1:'+encodeURIComponent(owner);
export function readVotes(raw:string|null){
 return raw&&/^[01]{1,3}$/.test(raw)?raw:'';
}
const endings=[
 'The jury ate the evidence. They have asked to be called again tomorrow.',
 'The rent is now payable in soup. Your tenant has asked about a swimming pool.',
 'The café has hired the mouse to check portions. Every serving is now one bite short.',
 'The witness has been elected mayor. The ballot box was a very small shoe.',
 'The mouse moves into the planter. You receive a bill for the view.',
 'The café grants you a reserved table. It is under another table.',
 'The court orders a fence. The mouse builds a gate and charges admission.',
 'The mouse signs the lease, then sublets the entire workshop back to you.',
];
const awards=['Keeper of Crumbs','Soup Landlord','Chief Taster','Deputy to a Mouse',
 'Pot Superintendent','Undersecretary of Lunch','Toll Collector','Tenant of the Year'];

export function hearing(s:WorkshopState,raw:string|null){
 const votes=readVotes(raw);
 const first=votes[0]==='1',second=votes[1]==='1';
 const cases=[
  {name:'An occupied planter',met:s.stats.planterPlacedAfterCraft,
   goal:'Craft a planter at the bench and place it in your workshop.',
   story:'A mouse hands you a deed to the soil. It is signed in four places, once with each foot.',
   options:['Offer breakfast','Ask for rent']},
  {name:'Exhibit A',met:s.garden.harvested.radish>0,
   goal:'Grow and harvest a radish in the garden.',
   story:first?'The mouse presents a radish as the first month’s rent. You appear to have grown it yourself.':
    'The mouse has invited twelve relatives to breakfast. One has brought a fork. The others have brought forks for the fork.',
   options:['Call a jury','Put it in writing']},
  {name:'A table for thirteen',met:s.cafe.totalServes>0,
   goal:'Serve a radish tasting at the café. Any presentation counts.',
   story:second?'The mouse has amended your agreement. The fine print is a series of smaller agreements.':
    'All twelve jurors are related to the defendant. They insist they can remain impartial until dessert.',
   options:['Settle over lunch','Demand a ruling']},
 ];
 // A browser choice never grants a missing deed, even if an older save is restored.
 const missing=cases.findIndex(c=>!c.met);
 const stage=missing<0?votes.length:Math.min(missing,votes.length);
 const record=votes.slice(0,stage);
 const done=stage===cases.length;
 const index=done?parseInt(record,2):0;
 const award:Deed|undefined=done?{id:'hearing-'+record,name:awards[index]!,story:endings[index]!,earned:true,
  goals:cases.map(c=>({label:c.name,have:1,need:1}))}:undefined;
 return {stage,record,award,item:cases[stage],answers:cases.slice(0,stage).map((c,i)=>c.options[Number(record[i])]!)};
}

export function hearingDestination(s:WorkshopState,stage:number,inside:boolean){
 if(stage===0&&!s.stats.planterPlacedAfterCraft){
  if(s.owned.planter)return inside?'arrange':'workshop';
  return 'make';
 }
 if(stage===1&&!s.garden.harvested.radish)return 'beds';
 if(stage===2&&!s.cafe.totalServes)return s.garden.produce.radish?'cafe':'restock';
}
