export const STYLES=['plain','wizard','warrior','crafter'] as const;
export type Style=typeof STYLES[number];
export const SLOTS=['head','coat','hand'] as const;
export type Dress=Record<typeof SLOTS[number],Style>;
export const sets:Record<Style,Record<typeof SLOTS[number],string>&{name:string}>={
 plain:{name:'Everyday',head:'Usual headwear',coat:'Usual clothes',hand:'No prop'},
 wizard:{name:'Wizard',head:'Moonfold hat',coat:'Midnight robe',hand:'Starwood staff'},
 warrior:{name:'Warrior',head:'Redcrest helm',coat:'Riveted mail',hand:'Sun guard'},
 crafter:{name:'Crafter',head:'Copper goggles',coat:'Tool apron',hand:'Joiner’s mallet'}
};
export const dressSet=(style:Style):Dress=>({head:style,coat:style,hand:style});
export function outfitName(d:Dress){
 return d.head===d.coat&&d.coat===d.hand?sets[d.head].name:'Custom outfit';
}
export function isDress(value:unknown):value is Dress{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 return Object.keys(value).length===3&&SLOTS.every(k=>Object.hasOwn(value,k)&&STYLES.includes((value as Dress)[k]));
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
