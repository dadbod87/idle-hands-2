import {DIAL_DROP_CHANCE,GUARANTEED_WIN} from '../game/collector-dial.ts';
export {DIAL_DROP_CHANCE,GUARANTEED_WIN};

export const REWARD_STUDY_ITEMS={
 dial:{name:'Blue Enamel Dial',tier:'Rare',source:'Collector rematch or recovery note'},
 lantern:{name:'Night Shift Lantern',tier:'Rare',source:'Forge order'},
 pin:{name:'Waterline Pin',tier:'Uncommon',source:'Riverwalk survey quest'},
} as const;

type Prize=keyof typeof REWARD_STUDY_ITEMS;
type CollectorReceipt={id:string; outcome:'mark'|'dial'|'recovery-ready'|'salvage'; markTotal:number};
type StudyState={
 marks:number;
 owned:Partial<Record<Prize,true>>;
 wins:Record<string,CollectorReceipt>;
};
export const makeRewardStudy=():StudyState=>({marks:0,owned:{},wins:{}});

export function recordStudyWin(state:StudyState,id:string,roll:number){
 if(!id.trim())throw new RangeError('A win needs a receipt ID.');
 const prior=Object.hasOwn(state.wins,id)?state.wins[id]:undefined;
 if(prior)return {state,receipt:prior};
 if(!Number.isFinite(roll)||roll<0||roll>=1)throw new RangeError('Choose a roll from 0 to less than 1.');
 const hasDial=state.owned.dial===true;
 const recoveryReady=state.marks===GUARANTEED_WIN;
 const marks=hasDial?state.marks:Math.min(state.marks+1,GUARANTEED_WIN);
 const drop=!hasDial&&!recoveryReady&&roll<DIAL_DROP_CHANCE;
 const outcome=drop?'dial':hasDial?'salvage':marks===GUARANTEED_WIN?'recovery-ready':'mark';
 const receipt:CollectorReceipt={id,outcome,markTotal:marks};
 return {state:{
  marks,
  owned:drop?{...state.owned,dial:true as const}:state.owned,
  wins:{...state.wins,[id]:receipt},
 },receipt};
}

export function claimStudyPrize(state:StudyState,prize:Prize,objectivesMet:boolean):StudyState{
 if(!objectivesMet||state.owned[prize]||prize==='dial'&&state.marks<GUARANTEED_WIN)return state;
 return {...state,owned:{...state.owned,[prize]:true}};
}
