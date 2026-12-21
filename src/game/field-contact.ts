import type {PumpworksState} from './pumpworks.ts';
import type {FieldImpact,FieldImpactKind} from './pumpworks-chase.ts';

type VitalSigns=Pick<PumpworksState,'health'|'fight'|'cleared'>;

// Read actual differences after the accepted move, so armor, training,
// healing caps and a last point of enemy health are all accounted for.
export function contactAmount(kind:FieldImpactKind,before:VitalSigns,after:VitalSigns){
 switch(kind){
  case 'damage':case 'blocked':return Math.max(0,before.health-after.health);
  case 'heal':return Math.max(0,after.health-before.health);
  case 'strike':case 'counter':
   if(!before.fight||!after.fight&&!after.cleared)return;
   return Math.max(0,before.fight.health-(after.fight?.health??0));
 }
}

export function contactText({kind,amount}:FieldImpact){
 const loss=amount?'−'+amount:'';
 switch(kind){
  case 'bell':return;
  case 'shell':return 'Deflected';
  case 'miss':return 'Miss';
  case 'damage':return loss?loss+' HP':undefined;
  case 'blocked':return loss?'Braced '+loss:'Braced';
  case 'heal':return amount?'+'+amount+' HP':undefined;
  case 'counter':return loss?'Counter '+loss:'Counter';
  case 'strike':return loss||undefined;
 }
}
