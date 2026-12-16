import {briarOpeningMs,inHollow,type BriarState} from './briar-hollow.ts';
import {clearSegment} from './world.ts';
import {HOLLOW_WORLD,HOLLOW_FOE_HEALTH} from './briar-hollow-room.ts';
import {FIELD_WEAPONS} from './field-weapons.ts';
import type {Lens} from './lampwright.ts';

// The fan stays committed to the original line. Cut across one flank to
// catch a reflection in the side leaves. Running straight back never works.
export function catchLight(s:BriarState,lens:Lens|null){
 const {player,foe,at}=s,w=foe.warning;
 if(!lens||!s.health||s.attackAt>at||foe.variant!=='mossward'||foe.health!==HOLLOW_FOE_HEALTH||
    foe.phase!=='warning'||w?.kind!=='sweep'||!inHollow(player))return false;
 const left=foe.until-at;
 if(!(left>190&&left<=(lens.quality===2?1320:1120)))return false;
 const dx=w.target.x-w.from.x,dy=w.target.y-w.from.y;
 const x=player.x-w.from.x,y=player.y-w.from.y;
 const reach=Math.hypot(x,y),aim=Math.hypot(dx,dy);
 return reach>=.85&&reach<=(lens.quality===2?3.1:2.65)&&aim>.01&&
  Math.abs(x*dx+y*dy)<.53*aim*reach&&clearSegment('trail',player,foe.position,HOLLOW_WORLD);
}

export function flashMoss(s:BriarState,lens:Lens|null):BriarState{
 if(!catchLight(s,lens))return s;
 const {foe,at}=s;
 return {...s,attackAt:at+FIELD_WEAPONS.rod.cooldown*1000,effectUntil:at+320,
  foe:{...foe,health:foe.health-FIELD_WEAPONS.rod.counter,phase:'opening',until:at+briarOpeningMs(true),warning:null},
  message:'The hedge is photosynthesizing. Close in for one hit!'};
}
