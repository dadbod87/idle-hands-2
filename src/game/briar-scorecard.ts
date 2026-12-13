import type {BriarPracticeView} from './briar-practice-protocol.ts';
import {HOLLOW_HEALTH} from './briar-hollow-room.ts';

const titles={first:'Bailiff',rematch:'Appeal',mossward:'Mossward',final:'Final appeal'};
type Bout=keyof typeof titles;
type Result='scratched'|'clean'|'lost';
export type BoutScore={kind:Bout;result:Result};
const notes={
 final:'The court has adjourned to a very tall tree.',
 first:'The bear has asked to see the rulebook. He ate it on Tuesday.',
 rematch:'The appeal has been dismissed for lack of paw prints.',
 mossward:'The hedge would like to speak to your gardener.',
};

// A session challenge, not a source of awards. Only terminal server views count.
export class BriarScorecard{
 private owner?:string;
 private lastEncounter?:string;
 private latest?:BoutScore;
 private clean=new Set<Bout>();
 private streak=0;
 private best=0;
 select(owner:string|undefined){
  if(owner===this.owner)return;
  this.owner=owner;
  this.lastEncounter=undefined;this.latest=undefined;
  this.clean.clear();this.streak=0;this.best=0;
 }
 observe(owner:string|undefined,view:BriarPracticeView|null,soloRoundHits?:number){
  this.select(owner);
  if(!owner||!view||view.encounter===this.lastEncounter)return;
  const {health,snack,foe,rematch}=view.field;
  if(health&&foe.phase!=='cleared')return;
  const kind=view.field.pairStep?'final':foe.variant?'mossward':rematch?'rematch':'first';
  // The solo circuit can carry missing health or a spent snack into a
  // new bout. Shared practice starts each bout with both restored.
  const clean=soloRoundHits===undefined?health===HOLLOW_HEALTH&&snack:soloRoundHits===0;
  const result=!health?'lost':clean?'clean':'scratched';
  this.lastEncounter=view.encounter;this.latest={kind,result};
  if(result==='clean'){
   this.clean.add(kind);this.streak++;this.best=Math.max(this.best,this.streak);
  }else this.streak=0;
  return this.latest;
 }
 report(owner:string|undefined){
  if(!owner||owner!==this.owner||!this.latest)return;
  const {kind,result}=this.latest;
  const missing=(Object.keys(titles) as Bout[]).filter(k=>k!=='final'&&!this.clean.has(k));
  const verdict=result==='clean'?'Untouched':result==='lost'?'Defeat':'Won with a scratch';
  const hint=kind==='final'?'Dodge both attacks. Wait for the second attack to pass before hitting.':kind==='first'?'Step sideways as the bear lowers his shoulders.':
   kind==='rematch'?'Circle past the paw, then sidestep the rush.':'Slip past the fan before the leaves fold.';
  return {
   summary:titles[kind]+' · '+verdict,
   detail:result==='clean'?notes[kind]:hint,
   streak:'Untouched wins in a row · '+this.streak+' · Best '+this.best,
   goal:!missing.length&&this.clean.has('final')?'All four spotless. You have been disqualified from the role of picnic basket.':missing.length?'Win without a scratch · '+missing.map(k=>titles[k]).join(', '):
    'All three spotless. The Bailiff has opened an investigation into your shoes.',
  };
 }
}
