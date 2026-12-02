import {z} from 'zod';
import {DIAL_DROP_CHANCE,GUARANTEED_WIN} from './collector-reward-routes.ts';

export const DIAL_INTERVAL_MS=6*60*60_000;
const townTime=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER-DIAL_INTERVAL_MS);
const win=z.object({
 encounter:z.uuid(),
 at:townTime,
 outcome:z.enum(['note','drop']),
}).strict();
const recovery=z.object({request:z.uuid(),at:townTime}).strict();

export const dialLedger=z.object({
 version:z.literal(1),
 wins:z.array(win).max(GUARANTEED_WIN),
 recovery:recovery.optional(),
}).strict().superRefine((state,ctx)=>{
 const {wins,recovery}=state;
 const last=wins.at(-1);
 const ids=new Set(wins.map(entry=>entry.encounter));
 const validOrder=wins.every((entry,index)=>index===0||
   (entry.at>=wins[index-1].at+DIAL_INTERVAL_MS&&wins[index-1].outcome!=='drop'));
 const validClaim=!recovery||(wins.length===GUARANTEED_WIN&&last?.outcome==='note'&&
   recovery.at>=last.at&&!ids.has(recovery.request));
 if(ids.size!==wins.length||!validOrder||!validClaim)
  ctx.addIssue({code:'custom',message:'Inconsistent Collector reward ledger.'});
});
export type DialLedger=z.infer<typeof dialLedger>;

export function readDialLedger(stored:unknown):DialLedger|null{
 if(stored===undefined)return {version:1,wins:[]};
 const result=dialLedger.safeParse(stored);
 return result.success?result.data:null;
}

export type ObservedFight={encounter:string;at:number;kind:'first-clear'|'rematch';won:boolean};

export function dialProgress(state:DialLedger){
 const last=state.wins.at(-1);
 if(last?.outcome==='drop')return {status:'owned',route:'drop'} as const;
 if(state.recovery)return {status:'owned',route:'recovery'} as const;
 if(state.wins.length===GUARANTEED_WIN)return {status:'recovery-ready'} as const;
 return {status:'hunting',notes:state.wins.length,nextAt:last?last.at+DIAL_INTERVAL_MS:null} as const;
}

export type CollectorDialSummary=ReturnType<typeof dialProgress>;

export function observeDialWin(state:DialLedger,fight:ObservedFight,draw:()=>number){
 const encounter=z.uuid().parse(fight.encounter);
 const at=townTime.parse(fight.at);
 if(fight.kind!=='rematch'||!fight.won)return {state,status:'ineligible'} as const;
 const previous=state.wins.find(entry=>entry.encounter===encounter);
 if(previous)return {state,status:'recorded',receipt:previous,replayed:true} as const;
 const progress=dialProgress(state);
 if(progress.status!=='hunting')return {state,status:progress.status} as const;
 if(progress.nextAt!==null&&at<progress.nextAt)
  return {state,status:'waiting',nextAt:progress.nextAt} as const;
 const value=z.number().min(0).lt(1).parse(draw());
 const receipt={encounter,at,outcome:value<DIAL_DROP_CHANCE?'drop':'note'} as const;
 const next:DialLedger={...state,wins:[...state.wins,receipt]};
 return {state:next,status:'recorded',receipt,replayed:false} as const;
}

export function recoverDial(state:DialLedger,input:{request:string;at:number;atRecoveryDesk:boolean}){
 const request=z.uuid().parse(input.request);
 const at=townTime.parse(input.at);
 if(state.recovery?.request===request)return {state,status:'claimed',replayed:true} as const;
 const last=state.wins.at(-1);
 if(!input.atRecoveryDesk||dialProgress(state).status!=='recovery-ready'||
  !last||at<last.at||state.wins.some(entry=>entry.encounter===request))return {state,status:'unavailable'} as const;
 return {state:{...state,recovery:{request,at}},status:'claimed',replayed:false} as const;
}
