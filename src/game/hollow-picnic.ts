import {inHollow,type BriarState} from './briar-hollow.ts';
import {HOLLOW_WORLD} from './briar-hollow-room.ts';
import {clearSegment,type Point} from './world.ts';

// These are side targets in the ordinary solo ring. The player throws
// their one ration. No transferable item or persistent charge is created.
export const hampers=[{x:9.6,y:10.55},{x:15.4,y:10.55}] as const;
export type Side=0|1;
export type Picnic={side:Side;from:Point;start:number;land:number;stuck?:boolean};
export function canThrow(s:BriarState,heal:number,side:Side){
 const aim=hampers[side],{player,foe,at}=s;
 if(!aim||!s.health||!s.snack||s.rematch||s.pairStep||foe.variant||!(heal>2)||!inHollow(player)||
    foe.phase!=='warning'||foe.warning?.kind!=='lunge'||foe.until-at<290||s.attackAt>at)return false;
 const distance=Math.hypot(foe.position.x-aim.x,foe.position.y-aim.y);
 return distance>=1.65&&distance<=4.9&&clearSegment('trail',foe.position,aim,HOLLOW_WORLD)&&
  clearSegment('trail',player,aim,HOLLOW_WORLD);
}
export function throwCake(s:BriarState,heal:number,side:Side){
 if(!canThrow(s,heal,side))return;
 const land=Math.max(s.foe.until,s.at+935);
 const target={...hampers[side]};
 const picnic:Picnic={side,from:{...s.player},start:s.at,land};
 const next:BriarState={...s,snack:false,
  foe:{...s.foe,until:land,warning:{kind:'lunge',from:s.foe.position,target}},
  message:'Oatcake away! Keep out of his path.'};
 return {next,picnic};
}
