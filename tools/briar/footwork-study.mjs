// Deterministic tap study against actual solo movement. No rendering, wall clock,
// network, real residents or saved state. The simulation is not a player survey.
import {PaceTrail} from './pace-trail.ts';
import {CourtDay} from './court-day.ts';
import {Casebook} from './casebook.ts';
import {SoloBout} from './session.ts';
import {inHollow,counterSteps,briarStrikeInReach} from '../../src/game/briar-hollow.ts';
import assert from 'node:assert/strict';

const runs=Number(process.argv[2]??50);
assert.ok(Number.isInteger(runs)&&runs>=1&&runs<=2000);
const initial=Number(process.argv[3]??127);
// Separate a slow fight from leaving the posts. Keep the original
// 45-second limit for the historical comparisons unless explicitly extended.
const extend=process.argv.includes('--finish-active');
const reenter=process.argv.includes('--reenter');
const center=process.argv.includes('--center');
const cases=process.argv.includes('--cases');
const race=process.argv.includes('--trail')?new PaceTrail():undefined;
assert.ok(!race||cases);
const audit=cases||process.argv.includes('--audit');
const radius=Number(process.argv.find(a=>a.startsWith('--radius='))?.slice(9)??.17);
assert.ok(Number.isFinite(radius)&&radius>=0&&radius<=1);
const slow=process.argv.includes('--slow');
const step=process.argv.includes('--step');
const fractional=process.argv.includes('--fractional');
let seed=initial;
function random(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed/4294967296;
}
const idle={x:0,y:0};
// Compare the same aim noise and frame schedules across every pair order.
const modes=audit||process.argv.includes('--shuffle')?[0,1,2,3,4,5]:['bear','appeal','moss','final'];
function pilot(game,reaction,i,row){
 game.setSlow(slow);
 game.walk({x:12.5+random()*2-1,y:9.8+random()*.6});
 let seen=0,answer=0,hitAt=0,real=0;
 const frame=[16,33,50,67][i%4];
 let resumed=false,continued=false;
 while(real<(resumed||continued?90000:45000)&&!game.done){
  const prior=game.state;
  const dt=frame+(fractional?random()*8:Math.floor(random()*8));
  real+=dt;game.tick(dt,idle);
  if(extend&&!continued&&!resumed&&!game.done&&real>=45000&&inHollow(game.state.player)){
   continued=true;
   row.longFights=(row.longFights??0)+1;
  }
  if(reenter&&!resumed&&real>=45000&&game.outsidePosts&&!game.destination){
   assert.ok(game.returnToRing());
   resumed=true;
   row.returns=(row.returns??0)+1;
  }
  if(race){
   race.observe(game);
   const trace=race.trace(game);
   if(trace?.length)assert.ok(trace.length<=5&&trace.at(-1)!==game.state.player);
  }
  const {foe,at,player,attackAt,health}=game.state;
  if(health<prior.health){
   if(prior.foe.warning?.kind==='sweep')row.missedSweep++;
   else row.missedRush++;
  }
  if(foe.warning&&seen!==foe.until){
   seen=foe.until;
   answer=real+reaction;
  }
  if(foe.warning&&answer&&real>=answer){
   const steps=counterSteps(foe.warning);
   assert.ok(steps.length>0);
   const choice=steps[Math.floor(random()*steps.length)];
   const p=game.acorn??choice;
   const angle=2*Math.PI*random(),error=radius*Math.sqrt(random());
   const aim={x:p.x+error*Math.cos(angle),y:p.y+error*Math.sin(angle)};
   // A tap fixes the destination. Test pressing Step immediately after
   // the tap, without repeating it or steering from internal coordinates.
   game.tap(aim,center);
   if(step&&game.quickstep(idle))row.steps++;
   answer=0;
  }
  if(foe.phase==='opening'&&briarStrikeInReach(player,foe.position)){
   if(!hitAt)hitAt=real+Math.floor(reaction*.62);
   if(real>=hitAt&&at>=attackAt){
    game.act('strike');
    hitAt=0;
   }
  }else hitAt=0;
 }
 if(race&&game.courtResult?.win){
  assert.ok(race.observe(game));
  assert.equal(race.observe(game),undefined);
 }
}

// Reuse the same tap pilot for six consecutive cases. Spend the single
// appeal on the first imperfect result. Stop on an unfinished case.
if(process.argv.includes('--day')){
 assert.ok(cases);
 for(const reaction of [300,500,700,800,900,1000,1100]){
  const row={reaction,runs,radius,step,slow,center,appeals:0,improved:0,timeout:0,perfect:0,total:0,
   missedRush:0,missedSweep:0,steps:0,histogram:Array(19).fill(0)};
  for(let i=0;i<runs;i++){
   seed=initial+i*7919;
   const day=new CourtDay(),game=new SoloBout();
   let expected=0,previous=0;
   while(!day.complete||day.canAppeal){
    const retry=day.canAppeal;
    assert.ok(day.begin(game,retry));
    pilot(game,reaction,i,row);
    if(!game.done){row.timeout++;break;}
    const result=game.courtResult;
    const score=result.win?1+Number(result.hits===0)+Number(game.acorns===4):0;
    if(retry){
     row.appeals++;
     if(score>previous)row.improved++;
     expected+=Math.max(0,score-previous);
    }else expected+=score;
    previous=score;
    day.record(game.file,{...result,acorns:game.acorns});
    assert.equal(day.total,expected);
   }
   if(!day.complete)continue;
   row.histogram[day.total]++;
   row.total+=day.total;
   if(day.total===18)row.perfect++;
  }
  assert.equal(row.timeout+row.histogram.reduce((a,b)=>a+b),runs);
  console.log(JSON.stringify(row));
 }
}else for(const mode of modes){
 for(const reaction of [300,500,700,800,900,1000,1100]){
  const row={mode,reaction,slow,runs,...(audit?{radius,center,full:0,banked:0}:{}),...(step?{steps:0}:{}),...(fractional?{fractional}:{}),clean:0,wounded:0,lost:0,timeout:0,missedRush:0,missedSweep:0};
  for(let i=0;i<runs;i++){
   seed=initial+i*7919;
   const game=new SoloBout();
   if(cases)game.startCase(mode);
   else if(typeof mode==='number')game.startShuffle(mode,audit);
   else game.start(mode);
   pilot(game,reaction,i,row);
   if(cases){
    const book=new Casebook();
    book.record(game);
    const won=!!game.courtResult?.win;
    assert.equal(book.count,won?1+Number(!game.courtResult.hits)+Number(game.acorns===4):0);
    assert.equal(book.record(game),undefined);
    row.seals=(row.seals??0)+book.count;
   }
   if(audit){
    row.banked+=game.acorns;
    if(game.done&&game.state.health&&game.acorns===4)row.full++;
    assert.equal(game.newRibbons.includes('Nut accountant'),!!(game.done&&game.state.health&&game.acorns===4));
   }
   if(!game.done){
    row.timeout++;
    const reason=!inHollow(game.state.player)?'outside':game.state.foe.phase;
    row[reason]=(row[reason]??0)+1;
   }
   else if(!game.state.health)row.lost++;
   else if(game.state.health===6)row.clean++;
   else row.wounded++;
  }
  console.log(JSON.stringify(row));
 }
}
