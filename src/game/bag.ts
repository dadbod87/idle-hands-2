import {BIRD_BOX,alderOffcuts,type AlderJoinery} from './alder-joinery.ts';
import {BENCH_FURNISHING_IDS,BENCH_FURNISHING_PROPS,isYardOnlyFurnishing,type BenchFurnishing} from './bench-furnishings.ts';
import type {OrchardPantry} from './orchard.ts';
import type {WorkshopState as CurrentWorkshopState} from './live-workshop.ts';
type WorkshopState=LegacyWorkshopState|CurrentWorkshopState;
import {PROP_IDS,PROPS,type PropId,type WorkshopState as LegacyWorkshopState} from './workshop.ts';
import {MARKER_IDS,MARKER_DEFS} from './garden.ts';

export const BAG_GROUPS=['furniture','materials','garden','equipment'] as const;
export type BagGroup=typeof BAG_GROUPS[number];
export type BagStack={id:string;group:BagGroup;name:string;icon:string;quantity:number|null;detail:string};
export type AlderBag={state:AlderJoinery;installed:boolean};
const furnitureNames=Object.fromEntries(PROP_IDS.map(id=>[id,PROPS[id].name]))as Record<PropId,string>;
/** Read-only carried counts, never settlement or an alternative ownership ledger. */
export function bagStacks(state:WorkshopState,elsewhere:Partial<Record<PropId|BenchFurnishing,number>>={}, orchard?:OrchardPantry|null,alder?:AlderBag):BagStack[]{
 const stacks:BagStack[]=PROP_IDS.map(id=>{
  const workshop=Object.values(state.placements).filter(prop=>prop===id).length,home=elsewhere[id]??0,owned=state.owned[id];
  const valid=Number.isSafeInteger(home)&&home>=0&&workshop+home<=owned;
  return{id,group:'furniture',name:furnitureNames[id],icon:id==='letterbox'?'/art/commission/letterbox-'+state.commission.motif+'-closed.svg':'/art/homes/home-'+id+'-icon.svg',quantity:valid?owned-workshop-home:null,detail:valid?`${owned} owned\n${workshop+home} placed`:'Placement count unconfirmed'};
 });
 if(state.version===3){const used=Object.values(state.placements).filter(p=>p==='teapot').length,home=(elsewhere as Record<string,number>).teapot??0,owned=state.owned.teapot;stacks.push({id:'teapot',group:'furniture',name:'Brave teapot',icon:'/art/cafe/teapot-icon.svg',quantity:used+home<=owned?owned-used-home:null,detail:`${owned} owned\n${used+home} placed`});}
 if(state.version===3)for(const id of BENCH_FURNISHING_IDS){
  const owned=state.owned[id];
  if(owned===undefined)continue;
  const home=elsewhere[id]??0;
  const placed=Object.values(state.placements).filter(prop=>prop===id).length+home;
  const valid=Number.isSafeInteger(home)&&home>=0&&placed<=owned;
  stacks.push({id,group:'furniture',name:BENCH_FURNISHING_PROPS[id].name,icon:'/art/homes/home-'+id+'-icon.svg',
   quantity:valid?owned-placed:null,detail:valid?`${owned} owned
${placed} placed${isYardOnlyFurnishing(id)?'\nPlace outdoors via Housing Registry → Arrange your yard.':''}`:'Placement count unconfirmed'});
 }
 for(const id of ['scrap','timber','supplies'] as const)stacks.push({id,group:'materials',name:id==='scrap'?'Scrap':id==='timber'?'Timber':'Supplies',icon:'/art/homes/home-'+id+'-icon.svg',quantity:state.inventory[id],detail:'Carried material'});
 stacks.push({id:'pine',group:'materials',name:'Pine bundles',icon:'/art/carpentry/pine-bundle-icon.svg',quantity:state.carpentry.pine.carried,detail:'Carried wood'},
 {id:'bridge-kit',group:'materials',name:'Bridge repair kits',icon:'/art/homes/home-crate-icon.svg',quantity:state.bridgeKits,detail:'Kept kits · projects & homes'});
 for(const crop of ['radish','marigold'] as const){const name=crop==='radish'?'Radish':'Marigold';stacks.push({id:crop+'-seed',group:'garden',name:name+' seeds',icon:'/art/garden/garden-'+crop+'-seed.svg',quantity:state.garden.seeds[crop],detail:'Seeds ready to plant'},
 {id:crop+'-produce',group:'garden',name:crop==='radish'?'Harvested radishes':'Cut marigolds',icon:'/art/garden/garden-'+crop+'-produce.svg',quantity:state.garden.produce[crop],detail:'Harvested & kept'});}
 stacks.push({id:'saw',group:'equipment',name:'Bound hand saw',icon:'/art/carpentry/bound-saw-icon.svg',quantity:state.carpentry.saw.owned?1:0,detail:state.carpentry.saw.equipped?'Equipped':state.carpentry.saw.owned?'Put away':'Earn it from Nella’s free lesson.'});
 for(const id of MARKER_IDS)stacks.push({id:'marker-'+id,group:'garden',name:MARKER_DEFS[id].name,icon:'/art/garden/garden-marker-'+id+'.svg',quantity:state.garden.markers.includes(id)?1:0,detail:state.garden.selectedMarker===id?'On display · kept marker':'Garden marker'});
 if(orchard!==undefined)stacks.push(
  {id:'orchard-apple',group:'garden',name:'Orchard apples',icon:'/art/orchard/apple.svg',quantity:orchard?.apples??null,detail:'Pack two into a snack'},
  {id:'orchard-snack',group:'garden',name:'Packed orchard snacks',icon:'/art/orchard/orchard-snack.svg',quantity:orchard?.snacks??null,detail:'Ready to taste at the orchard'},
 );
 if(alder){
  const {state,installed}=alder;
  stacks.push({id:'alder-offcut',group:'materials',name:'Alder offcuts',icon:'/art/mossbank/alder-offcut.svg',
   quantity:alderOffcuts(state),detail:'Seasoned lumber from Wren’s rack in Mossbank.'});
  if(state.collected!==null)stacks.push({
   id:BIRD_BOX.id,group:'furniture',name:BIRD_BOX.name,icon:BIRD_BOX.art,quantity:installed?0:1,
   detail:installed?'One owned · mounted outside your home.':BIRD_BOX.story,
  });
 }
 return stacks;
}
