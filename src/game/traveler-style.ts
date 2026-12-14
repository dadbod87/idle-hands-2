import {DYES,type DyeBook} from './dye-tub.ts';
export const STYLES=['plain','wizard','warrior','crafter','sage','tide','ranger','angler','smith','carpenter'] as const;
export type Style=typeof STYLES[number];
export const SLOTS=['head','coat','hand'] as const;
export type Dress=Record<typeof SLOTS[number],Style>&{dyes?:DyeBook};
export const sets:Record<Style,Record<typeof SLOTS[number],string>&{name:string}>={
 plain:{name:'Everyday',head:'Usual headwear',coat:'Usual clothes',hand:'No prop'},
 wizard:{name:'Wizard',head:'Moonfold hat',coat:'Midnight robe',hand:'Starwood staff'},
 warrior:{name:'Warrior',head:'Redcrest helm',coat:'Riveted mail',hand:'Sun guard'},
 sage:{name:'Sage',head:'Cowl of reeds',coat:'Split mantle',hand:'Willow crook'},
 tide:{name:'Tidecaller',head:'Tideweave brim',coat:'Wavecrest gown',hand:'Pearl scepter'},
 ranger:{name:'Ranger',head:'Bramble cap',coat:'Pine cloak',hand:'Trail lantern'},
 angler:{name:'Angler',head:'Sou’wester',coat:'Reed waders',hand:'Cork float rod'},
 smith:{name:'Blacksmith',head:'Forge visor',coat:'Cinder bib',hand:'Forge tongs'},
 carpenter:{name:'Carpenter',head:'Joiner’s cap',coat:'Pinstripe smock',hand:'Folding rule'},
 crafter:{name:'Crafter',head:'Copper goggles',coat:'Tool apron',hand:'Joiner’s mallet'}
};
export const dressSet=(style:Style):Dress=>({head:style,coat:style,hand:style});
export function outfitName(d:Dress){
 return d.head===d.coat&&d.coat===d.hand?sets[d.head].name:'Custom outfit';
}
export function isDress(value:unknown):value is Dress{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const keys=Object.keys(value);
 if(keys.includes('dyes')){
  const book=(value as Dress).dyes;
  if(!book||typeof book!=='object'||Array.isArray(book))return false;
  for(const [key,hue] of Object.entries(book)){
   if(!STYLES.some(c=>c!=='plain'&&(key==='coat-'+c||key==='head-'+c)))return false;
   if(typeof hue!=='string'||!Object.hasOwn(DYES,hue))return false;
  }
 }
 return keys.length===(keys.includes('dyes')?4:3)&&SLOTS.every(k=>Object.hasOwn(value,k)&&STYLES.includes((value as Dress)[k]));
}
export function readOutfits(data:unknown){
 if(!Array.isArray(data)||data.length>10)return;
 const looks=new Map<string,Dress>();
 for(const entry of data){
  if(!Array.isArray(entry)||entry.length!==2)return;
  const [id,look]=entry;
  if(typeof id!=='string'||id.length>48||looks.has(id)||!isDress(look))return;
  looks.set(id,look);
 }
 return looks;
}
