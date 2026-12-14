import {addressForPlot} from './neighborhood.ts';
import {POND_CHIME_ID,TRELLIS_ID} from './bench-furnishings.ts';

const finishes=['picket','brick','rose','rail','iron','moss'] as const;
export const fenceNames={
 picket:'Painted pickets',brick:'Kiln brick',rose:'Flowering hedge',rail:'Split rails',
 iron:'Lantern ironwork',moss:'Mossy stone',tide:'Tidepool glass',brass:'Bellfoundry brass',
};
export type BorderFinish=keyof typeof fenceNames;
export const yardFinishes=[
 {prop:'planter',left:'picket',right:'rail'},
 {prop:'letterbox',left:'brick',right:'iron'},
 {prop:TRELLIS_ID,left:'rose',right:'moss'},
 {prop:POND_CHIME_ID,left:'tide',right:'brass'},
] as const;

// A finish is a cosmetic use of an owned design. The matching furnishing
// may stay indoors or in the Bag. Never send inventory to a visitor.
export function canChooseFence(finish:BorderFinish,owned:Readonly<Partial<Record<string,number>>>){
 const pair=yardFinishes.find(p=>p.left===finish||p.right===finish);
 return !!pair&&(owned[pair.prop]??0)>0;
}

// Display only. Every observer can derive the same finish from the existing
// public placement. No workshop stock, private quest data or local flags.
export function gardenFence(plotId:string,yard?:Readonly<Record<string,string|null>>,choice?:BorderFinish|null){
 for(const side of ['left','right'] as const){
  const match=yardFinishes.find(pair=>pair.prop===yard?.['front-'+side]);
  if(match)return {finish:choice??match[side],side,prop:match.prop};
 }
 const {slot,block}=addressForPlot(plotId);
 const row=Math.floor((slot-1)/6),column=(slot-1)%6;
 const offset=Number((BigInt(block)-1n)%6n);
 const finish=finishes[([0,3,2,5][row]+column*(row%2?5:1)+offset)%6];
 return {finish:choice??finish,side:null,prop:null};
}

// The directory samples public fronts only. Prefer player arrangements, then
// pick different materials so a street with no decorations still has a walk.
export function gardenWalk(plots:readonly {id:string;fenceFinish?:BorderFinish;yard?:Readonly<Record<string,string|null>>}[],district:string){
 const candidates=plots.flatMap(plot=>{
  const address=addressForPlot(plot.id);
  if(address.block!==district)return [];
  return [{...address,...gardenFence(plot.id,plot.yard,plot.fenceFinish),chosen:!!plot.fenceFinish}];
 }).sort((a,b)=>Number(b.chosen||!!b.prop)-Number(a.chosen||!!a.prop)||a.slot-b.slot);
 const seen=new Set<BorderFinish>();
 const stops=[];
 for(const candidate of candidates){
  if(seen.has(candidate.finish))continue;
  seen.add(candidate.finish);
  stops.push(candidate);
  if(stops.length===3)break;
 }
 return stops;
}
