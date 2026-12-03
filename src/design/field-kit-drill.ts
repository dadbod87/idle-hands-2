import {WARD_PREVENTION,WARD_WINDOW_MS} from '../game/adventurer-attributes.ts';
import {FIELD_WEAPONS} from '../game/field-weapons.ts';

export const DRILL_KITS={
 guard:{name:'Blade and buckler',reach:FIELD_WEAPONS.blade.reach,damage:2,counter:3,recoveryMs:400,braceMs:1750},
 heavy:{name:'Two-hand maul',reach:1.55,damage:2,counter:5,recoveryMs:920,braceMs:1500},
 pike:{name:'Ditch-Keeper’s Pike',reach:2.95,minReach:1.4,damage:2,counter:3,recoveryMs:740,braceMs:1500},
 repeater:{name:'Hedgerow Repeater',reach:2.95,damage:1,counter:2,recoveryMs:320,braceMs:1500},
 bow:{name:'Field bow',reach:FIELD_WEAPONS.bow.reach,damage:1,counter:3,recoveryMs:820,braceMs:1500},
 breeze:{name:'Breeze staff',reach:FIELD_WEAPONS.staff.reach,damage:1,counter:2,recoveryMs:780,braceMs:1500},
 stormglass:{name:'Stormglass Caster',reach:2.4,damage:1,counter:2,recoveryMs:780,braceMs:1500},
} as const;
export const REPEATER={bolts:3,reloadMs:1400} as const;
export type DrillKit=keyof typeof DRILL_KITS;
export const DRILL_MANA=2;
export const DRILL_WARDS:Partial<Record<DrillKit,{
 name:string;cost:number;duration:number;prevents:number;pressureOnly:boolean;
}>>={
 breeze:{name:'Ward',cost:1,duration:WARD_WINDOW_MS,prevents:WARD_PREVENTION,pressureOnly:false},
 stormglass:{name:'Ground',cost:2,duration:1100,prevents:2,pressureOnly:true},
};
export type DrillPhase='approach'|'charge'|'pressure'|'opening';
export type DrillState={
 kit:DrillKit;at:number;x:number;hp:number;enemy:number;
 phase:DrillPhase;until:number;round:number;braceUntil:number;braceReady:number;strikeReady:number;drawAt:number;
 bolts:number;reloadAt:number;mana:number;wardUntil:number;counterUsed:boolean;blocks:number;dodges:number;counters:number;note:string;
};
export function startDrill(kit:DrillKit,at=0):DrillState{
 return {kit,at,x:1.15,hp:6,enemy:12,phase:'approach',until:at+750,round:0,
  braceUntil:0,braceReady:0,strikeReady:0,drawAt:0,bolts:kit==='repeater'?REPEATER.bolts:0,reloadAt:0,mana:DRILL_WARDS[kit]?DRILL_MANA:0,wardUntil:0,counterUsed:false,blocks:0,dodges:0,counters:0,note:''};
}
export const DRILL_RADII={charge:2,pressure:2.55} as const;
export function moveDrill(state:DrillState,dx:number):DrillState{
 if(!state.hp||!state.enemy||!dx)return state;
 return {...state,x:Math.min(4.8,Math.max(.45,state.x+dx)),drawAt:0,
  note:state.drawAt?'Bow draw interrupted by movement.':state.note};
}
function impact(state:DrillState,at:number):DrillState{
 const move=state.phase==='pressure'?'pressure':'charge';
 const d={...state,phase:'opening' as const,until:at+1250,counterUsed:false};
 if(d.x>DRILL_RADII[move])return {...d,dodges:d.dodges+1,note:'Clear of the '+move+'.'};
 if(move==='charge'&&d.braceUntil>at)return {...d,blocks:d.blocks+1,note:'Charge blocked. Counter now.'};
 const ward=DRILL_WARDS[state.kit];
 if(ward&&state.wardUntil>at&&(!ward.pressureOnly||move==='pressure')){
  const hp=Math.max(0,d.hp-(2-ward.prevents));
  return {...d,hp,wardUntil:0,blocks:d.blocks+Number(hp===d.hp),
   note:ward.pressureOnly?'Pressure grounded. Counter now.':'Ward softened the hit.'};
 }
 return {...d,hp:Math.max(0,d.hp-2),drawAt:0,reloadAt:0,note:state.reloadAt?'Hit while reloading. Try again when clear.':move==='charge'?'The charge landed. Brace or move clear.':'The pressure ring landed. Move outside its edge.'};
}
function attack(state:DrillState):DrillState{
 const kit=DRILL_KITS[state.kit];
 if(state.x>kit.reach)return {...state,note:'Out of reach.'};
 if(state.kit==='pike'&&state.x<DRILL_KITS.pike.minReach)return {...state,note:'Too close for the pike. Take a step back.'};
 const counter=state.phase==='opening'&&!state.counterUsed;
 const damage=counter?kit.counter:kit.damage;
 return {...state,enemy:Math.max(0,state.enemy-damage),counters:state.counters+Number(counter),counterUsed:state.counterUsed||counter,
  note:counter?'Opening counter · '+damage+' damage.':'Strike · '+damage+' damage.'};
}
export function advanceDrill(input:DrillState,now:number):DrillState{
 if(now<input.at||!input.hp||!input.enemy)return input;
 let state={...input,at:now};
 while(state.hp&&state.enemy){
  const event=Math.min(state.until,state.drawAt||Infinity,state.reloadAt||Infinity);
  if(event>now)break;
  if(event!==state.until&&event===state.reloadAt){
   state={...state,bolts:REPEATER.bolts,reloadAt:0,note:'Repeater loaded.'};
   continue;
  }
  if(event===state.drawAt){state=attack({...state,drawAt:0});continue;}
  if(state.phase==='approach'){
   const phase=state.round%2===0?'charge':'pressure';
   state={...state,phase,until:event+1350,note:phase==='charge'?'Charge coming.':'Pressure ring. Move clear.'};
  }else if(state.phase==='opening'){
   state={...state,round:state.round+1,phase:'approach',until:event+750};
  }else state=impact(state,event);
 }
 return state;
}
export function actInDrill(input:DrillState,action:'strike'|'brace'|'reload'|'ward',at:number):DrillState{
 const state=advanceDrill(input,at),kit=DRILL_KITS[state.kit];
 if(!state.hp||!state.enemy)return state;
 if(action==='ward'){
  const ward=DRILL_WARDS[state.kit];
  if(!ward||state.wardUntil>at||state.mana<ward.cost)return state;
  return {...state,mana:state.mana-ward.cost,wardUntil:at+ward.duration,
   note:ward.pressureOnly?'Grounding ready for the next pressure ring.':'Ward ready for the next hit.'};
 }
 if(action==='reload'){
  if(state.kit!=='repeater'||state.reloadAt||state.bolts===REPEATER.bolts)return state;
  return {...state,reloadAt:at+REPEATER.reloadMs,note:'Reloading. Keep moving.'};
 }
 if(action==='brace')return at<state.braceReady?{...state,note:'Brace recovering.'}:
  {...state,braceUntil:at+kit.braceMs,braceReady:at+2200,drawAt:0,reloadAt:0,note:state.reloadAt?'Braced. Reload interrupted.':'Braced.'};
 if(state.reloadAt)return {...state,note:'Reloading. Keep moving.'};
 if(state.kit==='repeater'&&!state.bolts)return {...state,note:'No bolts loaded. Reload.'};
 if(at<state.strikeReady)return {...state,note:'Weapon recovering.'};
 if(state.kit==='repeater')return attack({...state,bolts:state.bolts-1,strikeReady:at+kit.recoveryMs});
 const committed={...state,strikeReady:at+kit.recoveryMs};
 return state.kit==='bow'?{...committed,drawAt:at+380,note:'Hold still to draw.'}:attack(committed);
}
