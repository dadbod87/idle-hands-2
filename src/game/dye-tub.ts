import type {Dress,Style} from './traveler-style.ts';

export const DYES={
 kingfisher:['Kingfisher','#0c3645','#007788','#ff9856'],
 aurora:['Storm aurora','#262158','#724bb7','#6fffd9'],
 gilt:['Gilt ink','#35232c','#73303d','#ffd05c'],
 pearl:['Bell pearl','#485b88','#abbce9','#ffffdf'],
 madder:['Madder red','#622037','#ac3542','#fa8052'],
 saffron:['Saffron','#704017','#c97b21','#ffe276'],
 fern:['Fern','#143f37','#30734e','#9fd782'],
 lagoon:['Lagoon','#0f414e','#1b838a','#90f3dc'],
 indigo:['Indigo','#192c5d','#385bb3','#98cbfa'],
 iris:['Iris','#3f2267','#8346a2','#dda8ff'],
 rose:['Wild rose','#762f59','#c15e85','#ffc6bc'],
 bone:['Bone white','#827977','#ddd4bc','#fffbe5'],
 soot:['Soot black','#151827','#373844','#878697']
} as const;
export type Dye=keyof typeof DYES;
export type Fabric='head'|'coat';
type Garment=Exclude<Style,'plain'>;
type Key=`${Fabric}-${Garment}`;
export type DyeBook=Partial<Record<Key,Dye>>;
export function dyeKey(d:Dress,slot:Fabric):Key|undefined{
 const cut=d[slot];
 return cut==='plain'?undefined:`${slot}-${cut}`;
}
export function dyeOf(d:Dress,slot:Fabric){
 const key=dyeKey(d,slot);
 return key?d.dyes?.[key]:undefined;
}
export function dip(d:Dress,slot:Fabric,tint?:Dye):Dress{
 const key=dyeKey(d,slot);
 if(!key)return d;
 const dyes={...d.dyes};
 if(tint)dyes[key]=tint;else delete dyes[key];
 const {head,coat,hand}=d;
 return Object.keys(dyes).length?{head,coat,hand,dyes}:{head,coat,hand};
}
export function sameDress(a:Dress,b:Dress){
 return a.head===b.head&&a.coat===b.coat&&a.hand===b.hand&&
  Object.keys(a.dyes??{}).length===Object.keys(b.dyes??{}).length&&
  (Object.keys(a.dyes??{}) as Key[]).every(k=>a.dyes?.[k]===b.dyes?.[k]);
}
// Never publish a resident’s stored colors for garments left in the wardrobe.
export function visibleDress(d:Dress){
 let result:Dress={head:d.head,coat:d.coat,hand:d.hand};
 for(const slot of ['head','coat'] as const)result=dip(result,slot,dyeOf(d,slot));
 return result;
}

export const RARE_DYES={
 kingfisher:'Discover both banks in Two Waters.',
 aurora:'Earn credit for three Stormhart victories.',
 gilt:'Deliver three custom Night Post orders.',
 pearl:'Finish the three bell songs in the Drowned Path.'
} as const;
export type RareDye=keyof typeof RARE_DYES;
export const DYE_GOALS={kingfisher:2,aurora:3,gilt:3,pearl:3} as const;
export type DyeProgress=Record<RareDye,number>;
export function pigmentStatus(banks:number,wins:number,orders:number,songs:number){
 const progress={kingfisher:banks,aurora:wins,gilt:orders,pearl:songs};
 const pigments:RareDye[]=[];
 for(const key of Object.keys(DYE_GOALS) as RareDye[]){
  progress[key]=Math.min(DYE_GOALS[key],Math.max(0,Math.floor(progress[key])));
  if(progress[key]===DYE_GOALS[key])pigments.push(key);
 }
 return {progress,pigments};
}
export function earnedDyes(bothBanks:boolean,wins:number,orders:number,songs:number){
 return pigmentStatus(bothBanks?2:0,wins,orders,songs).pigments;
}
export function canWearDyes(d:Dress,earned:readonly RareDye[]){
 return Object.values(d.dyes??{}).every(color=>!Object.hasOwn(RARE_DYES,color)||earned.includes(color as RareDye));
}
