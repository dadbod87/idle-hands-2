import {APRON_COST,APRON_FURNISHING_GOAL,APRON_MS,APRON_NAME,catalogApronSchema} from './catalog-apron.ts';
import {GLOVE_COLORS,GLOVE_DYES,GLOVES_COST,GLOVES_MS,GLOVES_NAME,glovesSchema,type GloveDye} from './copperwork-gloves.ts';
import {TROUSERS_COLORS,TROUSERS_COST,TROUSERS_DYES,TROUSERS_MS,TROUSERS_NAME,trousersSchema,type TrousersDye} from './work-trousers.ts';
import {MARKET_SHIRT_COST,MARKET_SHIRT_MS,MARKET_SHIRT_NAME,MARKET_SHIRT_DYES,MARKET_SHIRT_COLORS,marketShirtSchema,savedShirtDye,type MarketShirtDye} from './market-shirt.ts';
import {beginFinishing,finishingOrderSchema,finishingReady,tradeRank} from './trade-practice.ts';
import {z} from 'zod';
import {FIELD_KERCHIEFS,KERCHIEF_DYES,KERCHIEF_TIES,type FieldKerchief,type KerchiefFit} from './field-appearance.ts';
import {WORKSHOP_COAT_COST,WORKSHOP_COAT_DYES,WORKSHOP_COAT_MS,workshopCoatSchema,wornWorkshopCoat,type WorkshopCoatDye} from './workshop-coat.ts';
import {CAPE_COLORS,RAIN_CAPE_COST,RAIN_CAPE_MS,rainCapeSchema,type CapeColor} from './rain-cape.ts';
import type {Stop} from './world.ts';

export const TAILOR_COST=1;
export const EDGING_COST=1;
export const NOTICE_HANGING_COST=2;
export const NOTICE_HANGING_MS=30*60_000;
export const SEWING_LABELS={'kerchief':'Trail kerchief','gold-edging':'Gold edging','notice-hanging':'Definitely Up to Code','workshop-coat':'Workshop coat','rain-cape':'Rain Clerk’s Cape','market-shirt':MARKET_SHIRT_NAME,'work-trousers':TROUSERS_NAME,'copperwork-gloves':GLOVES_NAME,'catalog-apron':APRON_NAME} as const;
export const TAILOR_MS=10*60*1000;
export const SEWING_TABLE={
 id:'sewing-table',name:'Sewing table',point:{x:15.2,y:10.35},doorArea:[14.1,8.7,2.4,1.65],
 text:'Make a trail kerchief while the main bench works.',
} satisfies Stop;
const MAX_GARMENT_PRACTICE=9;
const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const hangingOrderSchema=z.object({startedAt:time,readyAt:time,collectedAt:time.nullable()}).strict()
 .refine(order=>order.readyAt-order.startedAt===NOTICE_HANGING_MS&&
  (order.collectedAt===null||order.collectedAt>=order.readyAt));
export const tailoringSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),worn:z.enum(FIELD_KERCHIEFS),dye:z.enum(FIELD_KERCHIEFS).optional(),tie:z.enum(KERCHIEF_TIES).optional(),
 edging:finishingOrderSchema.optional(),goldEdge:z.literal(true).optional(),
 hanging:hangingOrderSchema.optional(),
 coat:workshopCoatSchema.optional(),
 cape:rainCapeSchema.optional(),
 shirt:marketShirtSchema.optional(),
 trousers:trousersSchema.optional(),
 gloves:glovesSchema.optional(),
 apron:catalogApronSchema.optional(),
 practiceMarks:z.number().int().min(1).max(MAX_GARMENT_PRACTICE).optional(),
}).strict().refine(row=>row.readyAt===row.startedAt+TAILOR_MS
 &&(row.collectedAt===null?row.worn==='none'&&savedKerchiefDye(row)==='none':row.collectedAt>=row.readyAt)
 &&(row.tie!=='wrap'||savedKerchiefDye(row)!=='none')
 &&(row.worn==='none'||row.worn===savedKerchiefDye(row))
 &&(!row.edging||row.collectedAt!==null&&row.edging.startedAt>=row.collectedAt)
 &&(!row.goldEdge||row.edging?.collectedAt!=null)
 &&(!row.hanging||row.edging?.collectedAt!=null&&row.hanging.startedAt>=row.edging.collectedAt)
 &&(!row.coat||row.hanging?.collectedAt!=null&&row.coat.startedAt>=row.hanging.collectedAt)
 &&(!row.cape||row.edging?.collectedAt!=null&&row.cape.startedAt>=row.edging.collectedAt)
 &&(!row.shirt||row.collectedAt!=null&&row.shirt.startedAt>=row.collectedAt)
 &&(row.shirt?.collectedAt!==null||[row.edging,row.hanging,row.coat,row.cape].every(order=>order?.collectedAt!==null))
 &&(!row.trousers||row.collectedAt!=null&&row.trousers.startedAt>=row.collectedAt)
 &&(row.trousers?.collectedAt!==null||[row.edging,row.hanging,row.coat,row.cape,row.shirt].every(order=>order?.collectedAt!==null))
 &&(!row.gloves||row.edging?.collectedAt!=null&&row.gloves.startedAt>=row.edging.collectedAt)
 &&(row.gloves?.collectedAt!==null||[row.hanging,row.coat,row.cape,row.shirt,row.trousers].every(order=>order?.collectedAt!==null))
 &&(!row.apron||row.collectedAt!=null&&row.apron.startedAt>=row.collectedAt)
 &&(row.apron?.collectedAt!==null||[row.edging,row.hanging,row.coat,row.cape,row.shirt,row.trousers,row.gloves].every(order=>order?.collectedAt!==null))
 &&!(row.apron?.wear&&row.coat?.wear)
 &&(row.practiceMarks??0)<=[row.collectedAt,row.edging?.collectedAt,row.hanging?.collectedAt,
  row.coat?.collectedAt,row.cape?.collectedAt,row.shirt?.collectedAt,row.trousers?.collectedAt,
  row.gloves?.collectedAt,row.apron?.collectedAt].filter(at=>at!=null).length);
export type Tailoring=z.infer<typeof tailoringSchema>;
export function savedKerchiefDye(order:{worn:FieldKerchief;dye?:FieldKerchief}){
 return order.dye??order.worn;
}
export type TailoringAction={kind:'start'}|{kind:'collect'}|{kind:'start-edging'}|{kind:'collect-edging'}|{kind:'start-hanging'}|{kind:'collect-hanging'}|{kind:'wear';color:FieldKerchief}
 |{kind:'start-coat'}|{kind:'collect-coat'}|{kind:'style-coat';dye:WorkshopCoatDye;wear:boolean}
 |{kind:'start-shirt'}|{kind:'collect-shirt'}|{kind:'wear-shirt';wear:boolean}|{kind:'dye-shirt';dye:MarketShirtDye}
 |{kind:'start-trousers'}|{kind:'collect-trousers'}|{kind:'wear-trousers';wear:boolean}|{kind:'dye-trousers';dye:TrousersDye}
 |{kind:'start-gloves'}|{kind:'collect-gloves'}|{kind:'wear-gloves';wear:boolean}|{kind:'dye-gloves';dye:GloveDye}
 |{kind:'start-apron'}|{kind:'collect-apron'}|{kind:'wear-apron';wear:boolean}
 |{kind:'start-cape'}|{kind:'collect-cape'}|{kind:'style-cape';dye:CapeColor;wear:boolean}
 |({kind:'style';goldEdge?:boolean}&Omit<KerchiefFit,'tie'>&Partial<Pick<KerchiefFit,'tie'>>);
export const tailoringActionSchema=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('start')}).strict(),
 z.object({kind:z.literal('collect')}).strict(),
 z.object({kind:z.literal('start-edging')}).strict(),
 z.object({kind:z.literal('collect-edging')}).strict(),
 z.object({kind:z.literal('start-hanging')}).strict(),
 z.object({kind:z.literal('collect-hanging')}).strict(),
 z.object({kind:z.literal('start-coat')}).strict(),
 z.object({kind:z.literal('collect-coat')}).strict(),
 z.object({kind:z.literal('style-coat'),dye:z.enum(WORKSHOP_COAT_DYES),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('start-shirt')}).strict(),
 z.object({kind:z.literal('collect-shirt')}).strict(),
 z.object({kind:z.literal('wear-shirt'),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('dye-shirt'),dye:z.enum(MARKET_SHIRT_DYES)}).strict(),
 z.object({kind:z.literal('start-trousers')}).strict(),
 z.object({kind:z.literal('collect-trousers')}).strict(),
 z.object({kind:z.literal('wear-trousers'),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('dye-trousers'),dye:z.enum(TROUSERS_DYES)}).strict(),
 z.object({kind:z.literal('start-gloves')}).strict(),
 z.object({kind:z.literal('collect-gloves')}).strict(),
 z.object({kind:z.literal('wear-gloves'),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('dye-gloves'),dye:z.enum(GLOVE_DYES)}).strict(),
 z.object({kind:z.literal('start-apron')}).strict(),
 z.object({kind:z.literal('collect-apron')}).strict(),
 z.object({kind:z.literal('wear-apron'),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('start-cape')}).strict(),
 z.object({kind:z.literal('collect-cape')}).strict(),
 z.object({kind:z.literal('style-cape'),dye:z.enum(CAPE_COLORS),wear:z.boolean()}).strict(),
 z.object({kind:z.literal('wear'),color:z.enum(FIELD_KERCHIEFS)}).strict(),
 z.object({kind:z.literal('style'),dye:z.enum(KERCHIEF_DYES),wear:z.boolean(),tie:z.enum(KERCHIEF_TIES).optional(),goldEdge:z.boolean().optional()}).strict(),
]);

type Decision={ok:true;state:Tailoring;cost:number;message:string}|{ok:false;message:string};
export function tailor(current:Tailoring|null,action:TailoringAction,atTable:boolean,supplies:number,now:number,catalogFurnishings=0):Decision{
 const refuse=(message:string):Decision=>({ok:false,message});
 if(!time.safeParse(now).success||current&&now<Math.max(current.startedAt,current.collectedAt??0,current.edging?.startedAt??0,current.edging?.collectedAt??0,current.hanging?.startedAt??0,current.hanging?.collectedAt??0,current.coat?.startedAt??0,current.coat?.collectedAt??0,current.cape?.startedAt??0,current.cape?.collectedAt??0,current.shirt?.startedAt??0,current.shirt?.collectedAt??0,current.trousers?.startedAt??0,current.trousers?.collectedAt??0,current.gloves?.startedAt??0,current.gloves?.collectedAt??0,current.apron?.startedAt??0,current.apron?.collectedAt??0))return refuse('The sewing clock has changed. Try again.');
 if(action.kind!=='wear'&&action.kind!=='style'&&action.kind!=='style-coat'&&action.kind!=='style-cape'&&action.kind!=='wear-shirt'&&action.kind!=='wear-trousers'&&action.kind!=='wear-gloves'&&action.kind!=='wear-apron'&&!atTable)return refuse('Walk to the sewing table first.');
 if((action.kind==='start-hanging'||action.kind==='start-coat')&&current?.cape?.collectedAt===null)
  return refuse('Collect the Rain Clerk’s Cape before starting a new sewing order.');
 if(action.kind.startsWith('start')&&current?.shirt?.collectedAt===null)
  return refuse('Collect the Market shirt before starting another sewing order.');
 if(action.kind.startsWith('start')&&current?.trousers?.collectedAt===null)
  return refuse('Collect the Work trousers before starting another sewing order.');
 if(action.kind.startsWith('start')&&current?.gloves?.collectedAt===null)
  return refuse('Collect the Copperwork Gloves before starting another sewing order.');
 if(action.kind.startsWith('start')&&current?.apron?.collectedAt===null)
  return refuse('Collect Nella’s Catalog Apron before starting another sewing order.');
 switch(action.kind){
  case 'start':
   if(current)return refuse('You already have a kerchief in this order.');
   if(now>Number.MAX_SAFE_INTEGER-TAILOR_MS)return refuse('The sewing clock is out of range.');
   if(supplies<TAILOR_COST)return refuse('Bring '+TAILOR_COST+' Supplies.');
   return {ok:true,state:{startedAt:now,readyAt:now+TAILOR_MS,collectedAt:null,worn:'none',dye:'none',tie:'knot'},cost:TAILOR_COST,
    message:'Kerchief started.'};
  case 'collect':
   if(!current||current.collectedAt!==null||now<current.readyAt)return refuse('There is no finished kerchief to collect.');
   return {ok:true,state:{...current,collectedAt:now},cost:0,message:'Trail kerchief collected. Tailoring rank 1. Pick a color to wear.'};
  case 'start-edging': {
   if(!current||current.collectedAt===null)return refuse('Make and collect a trail kerchief first.');
   if(current.edging)return refuse('You already have a gold edging order.');
   if(supplies<EDGING_COST)return refuse('Bring '+EDGING_COST+' Supplies.');
   const edging=beginFinishing(now);
   if(!edging)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,edging},cost:EDGING_COST,message:'Gold edging started.'};
  }
  case 'collect-edging':
   if(!current?.edging||!finishingReady(current.edging,now))return refuse('There is no finished gold edging to collect.');
   return {ok:true,state:{...current,edging:{...current.edging,collectedAt:now}},cost:0,
    message:'Gold edging unlocked. Tailoring rank 2.'};
  case 'start-hanging': {
   if(current?.edging?.collectedAt==null)return refuse('Finish gold edging before sewing a wall hanging.');
   if(current.hanging)return refuse('You already have a wall hanging order.');
   if(supplies<NOTICE_HANGING_COST)return refuse('Bring '+NOTICE_HANGING_COST+' Supplies.');
   const hanging=hangingOrderSchema.safeParse({startedAt:now,readyAt:now+NOTICE_HANGING_MS,collectedAt:null});
   if(!hanging.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,hanging:hanging.data},cost:NOTICE_HANGING_COST,message:'Wall hanging started.'};
  }
  case 'collect-hanging':
   if(!current?.hanging||!finishingReady(current.hanging,now))return refuse('There is no finished wall hanging to collect.');
   return {ok:true,state:{...current,hanging:{...current.hanging,collectedAt:now}},cost:0,
    message:'Definitely Up to Code collected. Tailoring rank 3. Hang it at home.'};
  case 'start-coat': {
   if(current?.hanging?.collectedAt==null)return refuse('Finish the wall hanging before making a workshop coat.');
   if(current.coat)return refuse('Your workshop coat order is already saved.');
   if(supplies<WORKSHOP_COAT_COST)return refuse('Bring '+WORKSHOP_COAT_COST+' Supplies.');
   const coat=workshopCoatSchema.safeParse({startedAt:now,readyAt:now+WORKSHOP_COAT_MS,collectedAt:null,dye:'reed',wear:false});
   if(!coat.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,coat:coat.data},cost:WORKSHOP_COAT_COST,
    message:'Workshop coat started. The pockets have requested more pockets.'};
  }
  case 'collect-coat': {
   if(!current?.coat||!finishingReady(current.coat,now))return refuse('There is no finished coat to collect.');
   return {ok:true,state:{...current,coat:{...current.coat,collectedAt:now}},cost:0,
    message:'Workshop coat packed in Bag. Tailoring rank 4.'};
  }
  case 'style-coat': {
   if(current?.coat?.collectedAt==null)return refuse('Collect the workshop coat first.');
   if(current.coat.dye===action.dye&&current.coat.wear===action.wear)return refuse('This coat look is already saved.');
   const packedApron=action.wear&&current.apron?.wear?{...current.apron,wear:false}:null;
   return {ok:true,state:{...current,coat:{...current.coat,dye:action.dye,wear:action.wear},
     ...(packedApron?{apron:packedApron}:{})},cost:0,
    message:packedApron?'Workshop coat worn. The apron is in Bag.':action.wear?'Workshop coat worn. Nearby residents can see it.':'Workshop coat packed. Its dye stays with it.'};
  }
  case 'start-shirt': {
   if(current?.collectedAt==null)return refuse('Collect your trail kerchief first.');
   if(current.shirt)return refuse('The Market shirt order is already saved.');
   if(sewingJob(current))return refuse('Collect your current sewing order first.');
   if(supplies<MARKET_SHIRT_COST)return refuse('Bring one Supply.');
   const shirt=marketShirtSchema.safeParse({startedAt:now,readyAt:now+MARKET_SHIRT_MS,collectedAt:null,wear:false});
   if(!shirt.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,shirt:shirt.data},cost:MARKET_SHIRT_COST,
    message:'Market shirt started. The stripes are under review.'};
  }
  case 'collect-shirt':
   if(!current?.shirt||!finishingReady(current.shirt,now))return refuse('There is no finished Market shirt to collect.');
   return {ok:true,state:{...current,shirt:{...current.shirt,collectedAt:now}},cost:0,
    message:'Market shirt packed in Bag.'};
  case 'dye-shirt':{
   if(current?.shirt?.collectedAt==null)return refuse('Collect the Market shirt first.');
   if(savedShirtDye(current.shirt)===action.dye)return refuse('This shirt color is already saved.');
   return {ok:true,state:{...current,shirt:{...current.shirt,dye:action.dye}},cost:0,
    message:MARKET_SHIRT_COLORS[action.dye].name+' saved for your Market shirt.'};
  }
  case 'wear-shirt':
   if(current?.shirt?.collectedAt==null)return refuse('Collect the Market shirt first.');
   if(current.shirt.wear===action.wear)return refuse('This shirt fit is already saved.');
   return {ok:true,state:{...current,shirt:{...current.shirt,wear:action.wear}},cost:0,
    message:action.wear?'Market shirt worn.':'Market shirt packed.'};
  case 'start-trousers': {
   if(current?.collectedAt==null)return refuse('Collect your trail kerchief first.');
   if(current.trousers)return refuse('The Work trousers order is already saved.');
   if(sewingJob(current))return refuse('Collect your current sewing order first.');
   if(supplies<TROUSERS_COST)return refuse('Bring one Supply.');
   const trousers=trousersSchema.safeParse({startedAt:now,readyAt:now+TROUSERS_MS,collectedAt:null,dye:'slate',wear:false});
   if(!trousers.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,trousers:trousers.data},cost:TROUSERS_COST,
    message:'Work trousers started. The pockets have been approved.'};
  }
  case 'collect-trousers':
   if(!current?.trousers||!finishingReady(current.trousers,now))return refuse('There are no finished Work trousers to collect.');
   return {ok:true,state:{...current,trousers:{...current.trousers,collectedAt:now}},cost:0,
    message:'Work trousers packed in Bag.'};
  case 'dye-trousers': {
   if(current?.trousers?.collectedAt==null)return refuse('Collect the Work trousers first.');
   if(current.trousers.dye===action.dye)return refuse('This trouser color is already saved.');
   return {ok:true,state:{...current,trousers:{...current.trousers,dye:action.dye}},cost:0,
    message:TROUSERS_COLORS[action.dye]+' saved for your Work trousers.'};
  }
  case 'wear-trousers': {
   if(current?.trousers?.collectedAt==null)return refuse('Collect the Work trousers first.');
   if(current.trousers.wear===action.wear)return refuse('This trouser fit is already saved.');
   return {ok:true,state:{...current,trousers:{...current.trousers,wear:action.wear}},cost:0,
    message:action.wear?'Work trousers worn.':'Work trousers packed.'};
  }
  case 'start-gloves': {
   if(current?.edging?.collectedAt==null)return refuse('Finish the gold edging order to unlock this pattern.');
   if(current.gloves)return refuse('The Copperwork Gloves order is already saved.');
   if(sewingJob(current))return refuse('Collect your current sewing order first.');
   if(supplies<GLOVES_COST)return refuse('Bring '+GLOVES_COST+' Supplies.');
   const gloves=glovesSchema.safeParse({startedAt:now,readyAt:now+GLOVES_MS,collectedAt:null,dye:'saddle',wear:false});
   if(!gloves.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,gloves:gloves.data},cost:GLOVES_COST,
    message:'Copperwork Gloves started. The fingers are still in committee.'};
  }
  case 'collect-gloves':
   if(!current?.gloves||!finishingReady(current.gloves,now))return refuse('There are no finished Copperwork Gloves to collect.');
   return {ok:true,state:{...current,gloves:{...current.gloves,collectedAt:now}},cost:0,
    message:'Copperwork Gloves packed in Bag.'};
  case 'dye-gloves':
   if(current?.gloves?.collectedAt==null)return refuse('Collect the Copperwork Gloves first.');
   if(current.gloves.dye===action.dye)return refuse('This glove color is already saved.');
   return {ok:true,state:{...current,gloves:{...current.gloves,dye:action.dye}},cost:0,
    message:GLOVE_COLORS[action.dye]+' saved for your Copperwork Gloves.'};
  case 'wear-gloves':
   if(current?.gloves?.collectedAt==null)return refuse('Collect the Copperwork Gloves first.');
   if(current.gloves.wear===action.wear)return refuse('This glove fit is already saved.');
   return {ok:true,state:{...current,gloves:{...current.gloves,wear:action.wear}},cost:0,
    message:action.wear?'Copperwork Gloves worn.':'Copperwork Gloves packed.'};
  case 'start-apron': {
   if(current?.collectedAt==null)return refuse('Collect your trail kerchief first.');
   if(current.apron)return refuse('The Catalog Apron order is already saved.');
   if(sewingJob(current))return refuse('Collect your current sewing order first.');
   if(catalogFurnishings<APRON_FURNISHING_GOAL)return refuse('Craft two different furnishings after your first planter.');
   if(supplies<APRON_COST)return refuse('Bring '+APRON_COST+' Supplies.');
   const apron=catalogApronSchema.safeParse({startedAt:now,readyAt:now+APRON_MS,collectedAt:null,wear:false});
   if(!apron.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,apron:apron.data},cost:APRON_COST,
    message:'Catalog Apron started. Every pocket has its own index.'};
  }
  case 'collect-apron':
   if(!current?.apron||!finishingReady(current.apron,now))return refuse('There is no finished Catalog Apron to collect.');
   return {ok:true,state:{...current,apron:{...current.apron,collectedAt:now}},cost:0,
    message:'Nella’s Catalog Apron packed in Bag.'};
  case 'wear-apron': {
   if(current?.apron?.collectedAt==null)return refuse('Collect your Catalog Apron first.');
   if(current.apron.wear===action.wear)return refuse('This apron fit is already saved.');
   const packedCoat=action.wear&&current.coat?.wear?{...current.coat,wear:false}:null;
   return {ok:true,state:{...current,apron:{...current.apron,wear:action.wear},...(packedCoat?{coat:packedCoat}:{})},cost:0,
    message:packedCoat?'Catalog Apron worn. The workshop coat is in Bag.':action.wear?'Catalog Apron worn.':'Catalog Apron packed.'};
  }
  case 'start-cape': {
   if(current?.edging?.collectedAt==null)return refuse('Finish gold edging to unlock the cape pattern.');
   if(current.cape)return refuse('The Rain Clerk’s Cape order is already saved.');
   if(sewingJob(current))return refuse('Collect your current sewing order first.');
   if(supplies<RAIN_CAPE_COST)return refuse('Bring '+RAIN_CAPE_COST+' Supplies.');
   const cape=rainCapeSchema.safeParse({startedAt:now,readyAt:now+RAIN_CAPE_MS,collectedAt:null,dye:'storm',wear:false});
   if(!cape.success)return refuse('The sewing clock is out of range.');
   return {ok:true,state:{...current,cape:cape.data},cost:RAIN_CAPE_COST,
    message:'Cape started. The rain has been notified in writing.'};
  }
  case 'collect-cape':
   if(!current?.cape||!finishingReady(current.cape,now))return refuse('There is no finished cape to collect.');
   return {ok:true,state:{...current,cape:{...current.cape,collectedAt:now}},cost:0,
    message:'Rain Clerk’s Cape packed in Bag.'};
  case 'style-cape':
   if(current?.cape?.collectedAt==null)return refuse('Collect the Rain Clerk’s Cape first.');
   if(current.cape.dye===action.dye&&current.cape.wear===action.wear)return refuse('This cape look is already saved.');
   return {ok:true,state:{...current,cape:{...current.cape,dye:action.dye,wear:action.wear}},cost:0,
    message:action.wear?'Rain Clerk’s Cape worn.':'Rain Clerk’s Cape packed. Its dye stays with it.'};
  case 'wear':
  case 'style': {
   if(!current||current.collectedAt===null)return refuse('Make and collect a trail kerchief first.');
   const before=savedKerchiefDye(current);
   const dye=action.kind==='style'?action.dye:action.color==='none'?before:action.color;
   const worn=action.kind==='style'?(action.wear?dye:'none'):action.color;
   const previousTie=current.tie??'knot';
   const tie=(action.kind==='style'?action.tie:undefined)??previousTie;
   const goldEdge=(action.kind==='style'?action.goldEdge:undefined)??!!current.goldEdge;
   if(goldEdge&&current.edging?.collectedAt==null)return refuse('Finish the gold edging order first.');
   if(current.worn===worn&&before===dye&&tie===previousTie&&goldEdge===!!current.goldEdge)return refuse('This look is already saved.');
   return {ok:true,state:{...current,worn,dye,tie,goldEdge:goldEdge?true:undefined},cost:0,
    message:worn==='none'?'Kerchief packed. Its dye stays with it.':'Kerchief worn. Nearby residents can see it.'};
  }
 }
}

export function wornWorkshopOuterwear(order:Tailoring|null|undefined){
 return order?.apron?.collectedAt!=null&&order.apron.wear?'catalog-apron' as const:wornWorkshopCoat(order?.coat);
}

export function tailoringRank(order:Tailoring|null|undefined){
 return order?.coat?.collectedAt!=null?4:ownsNoticeHanging(order)?3:tradeRank(order?.collectedAt!=null,order?.edging?.collectedAt!=null);
}
export function ownsNoticeHanging(order:Tailoring|null|undefined){return order?.hanging?.collectedAt!=null;}
export function sewingJob(order:Tailoring|null|undefined){
 if(!order)return null;
 if(order.collectedAt===null)return {kind:'kerchief' as const,startedAt:order.startedAt,readyAt:order.readyAt};
 if(order.apron?.collectedAt===null)return {kind:'catalog-apron' as const,startedAt:order.apron.startedAt,readyAt:order.apron.readyAt};
 if(order.shirt?.collectedAt===null)return {kind:'market-shirt' as const,startedAt:order.shirt.startedAt,readyAt:order.shirt.readyAt};
 if(order.gloves?.collectedAt===null)return {kind:'copperwork-gloves' as const,startedAt:order.gloves.startedAt,readyAt:order.gloves.readyAt};
 if(order.trousers?.collectedAt===null)return {kind:'work-trousers' as const,startedAt:order.trousers.startedAt,readyAt:order.trousers.readyAt};
 if(order.edging?.collectedAt===null)return {kind:'gold-edging' as const,startedAt:order.edging.startedAt,readyAt:order.edging.readyAt};
 if(order.hanging?.collectedAt===null)return {kind:'notice-hanging' as const,startedAt:order.hanging.startedAt,readyAt:order.hanging.readyAt};
 if(order.coat?.collectedAt===null)return {kind:'workshop-coat' as const,startedAt:order.coat.startedAt,readyAt:order.coat.readyAt};
 if(order.cape?.collectedAt===null)return {kind:'rain-cape' as const,startedAt:order.cape.startedAt,readyAt:order.cape.readyAt};
 return null;
}
export function sewingReady(order:Tailoring|null|undefined,now:number){
 const job=sewingJob(order);
 return !!job&&now>=job.readyAt;
}
