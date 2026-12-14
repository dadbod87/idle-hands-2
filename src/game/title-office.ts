import type {WorkshopState} from './live-workshop.ts';
import {weaponRank,PUMPWORKS_TRAINING_RANK} from './weapon-practice.ts';
import {TRADE_PRACTICE_LEVELS} from './trade-practice.ts';
export type FieldDeeds={reported:boolean;stamps:number;bell?:'bell'|'silent';timeCard?:'double'|'spotless';
 skills?:readonly number[];townTrades?:{smithing:number;tailoring:number}};
export type Requirement={label:string;have:number;need:number};
export type Deed={id:string;name:string;story:string;goals:Requirement[];earned:boolean};

export function titleDeeds(s:WorkshopState,field?:FieldDeeds):Deed[]{
 const jobs:Deed[]=[];
 const goal=(label:string,have:number,need=1)=>({label,have:Math.max(0,Math.min(have,need)),need});
 const add=(id:string,name:string,story:string,...goals:Requirement[])=>{
  jobs.push({id,name,story,goals,earned:goals.every(g=>g.have===g.need)});
 };
 const planter=goal('Craft and place your first planter',Number(s.stats.planterPlacedAfterCraft));
 const flowers=goal('Harvest a marigold',s.garden.harvested.marigold);
 const letterbox=goal('Make Pip’s letterbox',s.commission.madeCount);
 const harvest=goal('Harvest three radishes',s.garden.harvested.radish,3);
 add('soil','Dirt Diplomat','Negotiated a permanent settlement between a root and a pot.',planter);
 add('pantry','Duke of Radishes','The last duke was pickled. Watch your vinegar.',harvest,flowers);
 add('postal','Acting Postmaster','No one remembers who appointed you. The paperwork looks convincing.',
  goal('Visit Pip’s three recipients',s.commission.order.length,3),letterbox);
 add('maker','Chair of Chairs','The committee requests an additional chair for the chair.',
  goal('Collect ten finished bench jobs',s.stats.crafted,10),goal('Make an easel at the pine workshop',s.carpentry.produced));
 add('gather','Baron of Bins','Your estate stretches from timber to scrap, with a disputed border at supplies.',
  goal('Gather 60 depot materials',s.stats.gathered,60),goal('Start three bridge kits',s.stats.bridgeJobsStarted,3));
 if(field?.skills){
  const ranks=field.skills.map(weaponRank);
  add('footwork','Professor of Ducking','The lecture begins with a practical demonstration. Kindly move.',
   goal('Reach rank '+PUMPWORKS_TRAINING_RANK+' in one combat skill',Math.max(0,...ranks),PUMPWORKS_TRAINING_RANK));
  add('versatile','Visiting Instructor','Three departments claim you. None has approved your travel expenses.',
   goal('Reach rank 2 in three different combat skills',ranks.filter(rank=>rank>=2).length,3));
 }
 if(field?.townTrades){
  const {smithing,tailoring}=field.townTrades;
  const master=TRADE_PRACTICE_LEVELS.at(-1)!;
  add('two-trades','Hem and Hammer','Your first suit of armor has pockets. The waiting list is six years long.',
   goal('Earn smithing marks',smithing,5),goal('Earn tailoring marks',tailoring,5));
  add('anvil','First Chair, Anvil','Your encore was heard in two neighboring towns. One has written back.',
   goal('Master smithing',smithing,master));
  add('needle','Thread Count','Your family crest is a button. It has been in the family since Tuesday.',
   goal('Master tailoring',tailoring,master));
 }else if(field){
  const survey=goal('Report the Pumpworks inspection',Number(field.reported));
  add('inspector','Damp Inspector','Authorised to inspect dampness at extremely close range.',survey,planter);
  add('laundry','Lord of the Rinse','Four sock stamps, one marigold and an ironclad alibi.',
   goal('Earn all four Dry Socks stamps',field.stamps,4),flowers);
  add('shift','Night Watch','The night was watched. It behaved itself.',
   goal('Win an Overtime rematch',Number(!!field.bell)),harvest);
  if(field.bell)add('foreman','Foreman of Puddles','You have been placed in charge of standing water. It refuses to sit.',
   goal('Win Double Time without a hit or block',Number(field.timeCard==='spotless')));
  add('quiet','The Unsplashed','The only person ever to deliver the mail without disturbing a puddle.',
   goal('Earn the Silent bell in Overtime',Number(field.bell==='silent')),letterbox,flowers);
 }
 return jobs;
}

export const titleKey=(owner:string)=>'ih2:title-office:v1:'+owner;
export function approvedTitle(deeds:Deed[],id:string|null){
 return deeds.find(d=>d.earned&&d.id===id)?.name;
}
