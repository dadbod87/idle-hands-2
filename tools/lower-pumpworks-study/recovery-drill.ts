export type PouchSite='stores'|'shelf';
export type RecoveryDrill=Readonly<{
 deadline:number;
 remaining:number;
 carried:number;
 stowed:number;
 capacity:number;
 recoveredAt:PouchSite|null;
}>;

export const DRILL_WINDOW_MS=30*60_000;
export const DRILL_ITEMS=3;

export function startRecoveryDrill(now:number,capacity=DRILL_ITEMS):RecoveryDrill{
 return {deadline:now+DRILL_WINDOW_MS,remaining:DRILL_ITEMS,carried:0,stowed:0,capacity,recoveredAt:null};
}

export function pouchSite(state:RecoveryDrill,now:number):PouchSite|null{
 if(!state.remaining)return null;
 return now<=state.deadline?'stores':'shelf';
}

export function pickUpPouch(state:RecoveryDrill,site:PouchSite,now:number):RecoveryDrill{
 if(pouchSite(state,now)!==site)return state;
 const received=Math.min(state.remaining,state.capacity-state.carried);
 if(!received)return state;
 const remaining=state.remaining-received;
 return {...state,remaining,carried:state.carried+received,recoveredAt:remaining?null:site};
}

export function stowDrillSupplies(state:RecoveryDrill):RecoveryDrill{
 return state.carried?{...state,carried:0,stowed:state.stowed+state.carried}:state;
}
