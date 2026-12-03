const ceilings=[36,27,18,9] as const;
type JerkinCeiling=typeof ceilings[number];
export type JerkinCondition={current:number;ceiling:JerkinCeiling};
type Materials={scrap:number;supplies:number};
export const JERKIN_ORDER={durationMs:45*60_000,cost:{scrap:1,supplies:2}} as const;
export const JERKIN_MEND_COST={scrap:0,supplies:1} as const;

type Jerkin={
 phase:'sewing';readyAt:number;
}|{
 phase:'packed'|'worn';condition:JerkinCondition;
};
type State={jerkin:Jerkin|null;stock:Materials;wearing:'padded'|'riveted'|'jerkin'|null};
type Action='order'|'collect'|'fit'|'pack'|'mend';
type Context={at:number;atTable:boolean;knowsPattern:boolean;sewingBusy:boolean};
type Result={ok:true;next:State}|{ok:false;reason:string;next:State};

export function jerkinMendQuote(condition:JerkinCondition){
 const ceiling=ceilings[ceilings.indexOf(condition.ceiling)+1];
 return ceiling!==undefined&&condition.current<ceiling
  ?{condition:{current:ceiling,ceiling},cost:JERKIN_MEND_COST}:null;
}

export function sampleJerkinContact(condition:JerkinCondition,rawDamage:number){
 if(condition.current===0||rawDamage<=1)return {damage:rawDamage,condition};
 const wear=rawDamage===2?1:3;
 return {damage:rawDamage-1,condition:{...condition,current:Math.max(0,condition.current-wear)}};
}

const canPay=(stock:Materials,cost:Materials)=>stock.scrap>=cost.scrap&&stock.supplies>=cost.supplies;
const charge=(stock:Materials,cost:Materials)=>({scrap:stock.scrap-cost.scrap,supplies:stock.supplies-cost.supplies});

/** Isolated design transition. Game persistence, trusted context and receipts are separate. */
export function applyJerkinOrder(state:State,action:Action,context:Context):Result{
 const fail=(reason:string):Result=>({ok:false,reason,next:state});
 const accept=(next:State):Result=>({ok:true,next});
 const active=state.jerkin;
 if(action==='order'){
  if(!context.atTable)return fail('Visit the sewing table.');
  if(!context.knowsPattern)return fail('Complete both woodland repairs to learn this pattern.');
  if(context.sewingBusy)return fail('The sewing table already has an order.');
  if(active&&(active.phase==='sewing'||active.condition.current!==0||active.condition.ceiling!==9))
   return fail('You already have a jerkin in service.');
  if(!canPay(state.stock,JERKIN_ORDER.cost))return fail('Need one Scrap and two Supplies.');
  return accept({jerkin:{phase:'sewing',readyAt:context.at+JERKIN_ORDER.durationMs},
   stock:charge(state.stock,JERKIN_ORDER.cost),wearing:state.wearing==='jerkin'?null:state.wearing});
 }
 if(action==='collect'){
  if(!context.atTable)return fail('Visit the sewing table.');
  if(active?.phase!=='sewing'||active.readyAt>context.at)return fail('Your jerkin is still on order.');
  return accept({...state,jerkin:{phase:'packed',condition:{current:36,ceiling:36}}});
 }
 if(!active||active.phase==='sewing')return fail('No finished jerkin.');
 if(action==='fit'&&active.phase==='packed')return accept({...state,jerkin:{...active,phase:'worn'},wearing:'jerkin'});
 if(action==='pack'&&active.phase==='worn')return accept({...state,jerkin:{...active,phase:'packed'},wearing:null});
 if(action!=='mend')return fail('That fit is already selected.');
 if(!context.atTable)return fail('Visit the sewing table.');
 const quote=jerkinMendQuote(active.condition);
 if(!quote)return fail('This jerkin needs more wear before a mend, or needs replacing.');
 if(!canPay(state.stock,quote.cost))return fail('Need one Supply.');
 return accept({...state,jerkin:{...active,condition:quote.condition},stock:charge(state.stock,quote.cost)});
}
