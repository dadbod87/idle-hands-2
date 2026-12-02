export type PouchSite='stores'|'shelf';
export type RecoveryDrill=Readonly<{
 deadline:number;
 recoveredAt:PouchSite|null;
}>;

export const DRILL_WINDOW_MS=30*60_000;
export const DRILL_ITEMS=3;

export function startRecoveryDrill(now:number):RecoveryDrill{
 return {deadline:now+DRILL_WINDOW_MS,recoveredAt:null};
}

export function pouchSite(state:RecoveryDrill,now:number):PouchSite|null{
 if(state.recoveredAt)return null;
 return now<=state.deadline?'stores':'shelf';
}

export function pickUpPouch(state:RecoveryDrill,site:PouchSite,now:number):RecoveryDrill{
 return pouchSite(state,now)===site?{...state,recoveredAt:site}:state;
}
