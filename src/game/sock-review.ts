import type {PumpworksAction,PumpworksState} from './pumpworks.ts';
import {equippedFieldWeapon,FIELD_WEAPONS} from './field-weapons.ts';

const reasons={
 strike:'An ordinary hit landed. Wait for Counter now before attacking.',
 guard:'A block still gets your socks wet. Step sideways instead.',
 hit:'The lunge caught you. Step across the long mark as it appears.',
 'splash-hit':'The splash caught you. Keep running beyond the circle.',
} as const;

export type SockReport={title:string;line:string;tip:string};

// Session notes only. The accepted save owns the stamp and the dry flag.
// Count from a witnessed start to avoid crediting a partial fight after reload.
export class SockReview{
 private current?:{counters:number;contacts:number;first?:string;revision:number};
 last?:SockReport;
 observe(before:PumpworksState,action:PumpworksAction,after:PumpworksState){
  if(action==='begin'&&after.fight?.dry){
   this.current={counters:0,contacts:0,revision:after.revision};
   this.last=undefined;
   return;
  }
  const run=this.current;
  if(!run)return;
  if(!before.rematch||!before.fight||run.revision!==before.revision){
   this.current=undefined;
   return;
  }
  run.revision=after.revision;
  if(action==='counter')run.counters++;
  const reason=typeof action==='string'&&Object.hasOwn(reasons,action)?reasons[action as keyof typeof reasons]:undefined;
  if(reason){
   run.first??=reason;
   if(action!=='strike')run.contacts++;
  }
  if(after.fight)return before.fight.dry?reason:undefined;
  this.current=undefined;
  if(!after.cleared&&!after.recovering)return;
  const weapon=equippedFieldWeapon(before);
  const name=weapon?FIELD_WEAPONS[weapon].name:'No gear';
  const fresh=(after.drySocks?.length??0)>(before.drySocks?.length??0);
  const title=after.recovering?'Washed out':fresh?'Stamp earned':run.first?'Rematch won':'Clean repeat';
  const line=name+' · '+run.counters+(run.counters===1?' counter':' counters')+
   ' · '+run.contacts+(run.contacts===1?' contact':' contacts');
  const tip=run.first??(fresh?'The laundry accepts your evidence.':after.drySocks?.length===4?
   'Four stamps. The laundry has run out of forms.':'Try an unstamped kit for your next mark.');
  this.last={title,line,tip};
 }
}
