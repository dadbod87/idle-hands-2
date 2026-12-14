// Deterministic standard-controller pilot. Read the visible chalk targets,
// aim with a fixed angular error, release near a mark, and react to openings.
// No direct state edits, no routed taps, no clock changes beyond practice mode.
import assert from 'node:assert/strict';
import {ClearingPad} from './controller.ts';
import {SoloBout} from './session.ts';
import {briarStrikeInReach,counterSteps,inHollow} from '../../src/game/briar-hollow.ts';
const cases=Number(process.argv[2]??40);
const degrees=Number(process.argv[3]??10);
assert.ok(Number.isInteger(cases)&&cases>0&&cases<=5000&&degrees>=0&&degrees<=45);
const quick=process.argv.includes('--step'),slow=process.argv.includes('--slow');
const audit=process.argv.includes('--audit');
const swap=process.argv.includes('--swap'),shoulders=process.argv.includes('--bumpers');
const strikeKey=shoulders?5:swap?1:0,stepKey=shoulders?4:swap?0:1;
const still={x:0,y:0};
for(const hz of [20,30,60,90,120])for(const reaction of [250,500,700,800,900,1000]){
 const row={...(audit?{full:0,perfect:0}:{}),degrees,hz,reaction,quick,slow,cases,clears:0,clean:0,defeats:0,outside:0,timeout:0,steps:0};
 for(let id=0;id<cases;id++){
  const pad=new ClearingPad(),bout=new SoloBout();
  if(audit)bout.startCase(id%6);else bout.startShuffle(id%6);
  bout.setSlow(slow);
  const input={index:0,mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:6},()=>({pressed:false}))};
  const list=[input];
  pad.read(list,swap);
  let seed=731+10973*id;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  const error=(rand()*2-1)*degrees*Math.PI/180;
  let target={x:12.5+rand()*1.8-.9,y:10.15},when=0,seen=0,swing=0,engaged=false;
  for(let t=0;t<45000&&!bout.done;t+=1000/hz){
   const {foe,player,attackAt,at}=bout.state;
   if(engaged&&!inHollow(player))break;
   if(foe.warning&&foe.until!==seen){
    engaged=true;seen=foe.until;target=null;when=t+reaction;swing=0;
   }
   let step=false,hit=false;
   if(foe.warning&&t>=when){
    const marks=counterSteps(foe.warning);
    assert.ok(marks.length);
    target=bout.acorn??marks[Math.floor(rand()*marks.length)];
    when=Infinity;
    step=quick&&Math.hypot(target.x-player.x,target.y-player.y)>1.15;
   }
   if(foe.phase==='opening'){
    if(!swing)swing=t+reaction*.6;
    if(t>=swing&&at>=attackAt){
     if(briarStrikeInReach(player,foe.position)){hit=true;swing=Infinity;}
     else target=foe.position;
    }
   }
   const gap=target?Math.hypot(target.x-player.x,target.y-player.y):0;
   if(gap<=Math.max(.11,2.2/hz))target=null;
   const a=target?Math.atan2(target.y-player.y,target.x-player.x)+error:0;
   input.axes[0]=target ? .85*Math.cos(a):0;
   input.axes[1]=target ? .85*Math.sin(a):0;
   input.buttons[strikeKey].pressed=hit;input.buttons[stepKey].pressed=step;
   const frame=pad.read(list,swap);
   if(frame.action==='strike')bout.act('strike');
   if(frame.action==='step'&&bout.requestStep(frame.direction??still))row.steps++;
   bout.tick(1000/hz,frame.direction??still);
  }
  if(audit&&bout.courtResult?.win&&bout.acorns===4){
   row.full++;
   if(!bout.courtResult.hits)row.perfect++;
  }
  if(!bout.done){
   if(!inHollow(bout.state.player))row.outside++;else row.timeout++;
  }else if(!bout.state.health)row.defeats++;
  else{row.clears++;if(bout.state.health===6)row.clean++;}
 }
 assert.equal(row.clears+row.defeats+row.timeout+row.outside,cases);
 console.log(JSON.stringify(row));
}
