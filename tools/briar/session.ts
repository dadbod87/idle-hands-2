import {startHollow,stepHollow,snackHollow,strikeHollow,briarBoutFinished,HOLLOW_WORLD} from '../../src/game/briar-hollow.ts';
import type {BriarPracticeView} from '../../src/game/briar-practice-protocol.ts';
import {BriarScorecard} from '../../src/game/briar-scorecard.ts';
import {routeTo,type Point} from '../../src/game/world.ts';

export type Mode='bear'|'appeal'|'moss'|'final';
export class SoloBout{
 state=startHollow();
 private sequence=0;
 private round=1;
 private route:Point[]=[];
 private scores=new BriarScorecard();
 get report(){return this.scores.report('solo');}
 get done(){return briarBoutFinished(this.state);}
 start(mode:Mode){
  this.round++;
  this.route=[];
  this.state=startHollow(this.state.at,mode==='moss'?'mossward':undefined);
  if(mode==='final'){this.state.rematch='lunge';this.state.pairStep=1;}
  if(mode==='appeal')this.state.rematch='sweep';
  this.state.message=mode==='final'?'Dodge twice, then hit once. Rush and sweep first, then sweep and rush.':mode==='bear'?'Cross the posts. Dodge onto the footprints. Hit twice when he stops.':
   mode==='moss'?'Dodge the fan to open the shell. Please do not prune the instructor.':
   'Dodge the raised paw, then the rush. One hit per dodge. The bear has filed an appeal.';
 }
 walk(point:Point){this.route=routeTo('trail',this.state.player,point,HOLLOW_WORLD);}
 stop(){this.route=[];}
 tick(ms:number,keys:Point){
  if(this.done){this.state.at+=Math.min(100,ms);return;}
  let left=Math.min(100,ms);
  if(keys.x||keys.y)this.stop();
  while(left>0){
   const target=this.route[0],{player,at}=this.state;
   const direction=target?{x:target.x-player.x,y:target.y-player.y}:keys;
   const dt=Math.min(25,left);
   if(target&&Math.hypot(direction.x,direction.y)<.06){this.route.shift();continue;}
   this.state=stepHollow(this.state,at+dt,direction);
   left-=dt;
  }
 }
 act(action:'strike'|'eat'){
  if(!this.done)this.state=action==='strike'?strikeHollow(this.state):snackHollow(this.state);
 }
 view():BriarPracticeView{
  const {player,health,snack,foe,effectUntil,at,message,attackAt,rematch}=this.state;
  const {position,phase,until,warning,variant}=foe;
  const view:BriarPracticeView={encounter:String(this.round),sequence:++this.sequence,serverAt:at,
   field:{player,health,snack,foe:{position,health:foe.health,phase,until,warning,variant},
    effectUntil,message,pairStep:this.state.pairStep,readyAt:attackAt,rematch:rematch?true:undefined}};
  this.scores.observe('solo',view);
  return view;
 }
}
