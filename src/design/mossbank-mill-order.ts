/** Isolated rehearsal. The game does not import the mill order model. */
export const MILL_TIMBER_COST=2;
export const MILL_ORDER_MS=6*60_000;
export const MILL_FINISHES={
  honey:{name:'Honey alder',wood:'#bf915e',rim:'#835e3f',grain:'#e5ba7e'},
  smoked:{name:'Smoked alder',wood:'#78594b',rim:'#523e39',grain:'#b58c73'},
} as const;
export type MillFinish=keyof typeof MILL_FINISHES;

type MillOrder={finish:MillFinish;readyAt:number;collected:boolean};
export type MillRehearsal={surveyDone:boolean;timber:number;order:MillOrder|null};
type View='locked'|'available'|'working'|'ready'|'collected';

export function millOrderView(state:MillRehearsal,now:number):View{
  if(!state.surveyDone)return 'locked';
  if(!state.order)return 'available';
  if(state.order.collected)return 'collected';
  return now>=state.order.readyAt?'ready':'working';
}

export function placeMillOrder(state:MillRehearsal,finish:MillFinish,now:number,atMill:boolean){
  if(!atMill||millOrderView(state,now)!=='available'||state.timber<MILL_TIMBER_COST||
     !Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-MILL_ORDER_MS||
     !Object.hasOwn(MILL_FINISHES,finish))return state;
  return {...state,timber:state.timber-MILL_TIMBER_COST,
    order:{finish,readyAt:now+MILL_ORDER_MS,collected:false}};
}

export function collectMillOrder(state:MillRehearsal,now:number,atMill:boolean){
  const order=state.order;
  if(!order||!atMill||!Number.isSafeInteger(now)||millOrderView(state,now)!=='ready')return state;
  return {...state,order:{...order,collected:true}};
}
