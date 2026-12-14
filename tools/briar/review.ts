import {briarThreat,counterSteps,RUSH_RADIUS,type BriarState} from '../../src/game/briar-hollow.ts';
import {SWEEP_HALF_ANGLE,SWEEP_RADIUS,sweepHeading} from '../../src/game/lower-pumpworks.ts';
import type {Point} from '../../src/game/world.ts';

type Warning=NonNullable<BriarState['foe']['warning']>;
type Sample={at:number;feet:Point};
export type Incident={warning:Warning;frames:Sample[];lock:BriarState};

// Only keep the current windup and the last one that cost health.
// Sample at simulation boundaries so high-refresh displays cannot grow the log.
export class Footage{
 private active?:Incident;
 last?:Incident;
 observe(before:BriarState,after:BriarState){
  const warning=after.foe.warning;
  if(after.foe.phase==='warning'&&warning){
   if(!this.active||this.active.warning!==warning)this.active={warning,frames:[],lock:after};
   const frames=this.active.frames;
   if(!frames.length||after.at-frames.at(-1)!.at>=25)frames.push({at:after.at,feet:after.player});
  }else if(this.active){
   if(after.health<before.health){
    this.active.frames.push({at:after.at,feet:after.player});
    this.last=this.active;
   }
   this.active=undefined;
  }
 }
}

// Both runs start at the same lock. Use the most recent observed feet at
// each instant. Never interpolate through a wall or predict an early exit.
export function drillFeet(samples:Sample[],at:number,end=false){
 if(end)return samples.at(-1)?.feet;
 for(let i=samples.length-1;i>=0;i--){
  const sample=samples[i]!;
  if(sample.at<=at)return sample.feet;
 }
}

export function shotDiagram({warning,frames}:Incident,trial:Sample[]=[]){
 const {from,target,kind}=warning;
 const arc=kind==='sweep',aim=sweepHeading(from,target);
 const pair=({x,y}:Point)=>x+' '+y;
 const end=(a:number)=>pair({x:from.x+SWEEP_RADIUS*Math.cos(a),y:from.y+SWEEP_RADIUS*Math.sin(a)});
 const area=arc?'M '+pair(from)+' L '+end(aim-SWEEP_HALF_ANGLE)+' A '+SWEEP_RADIUS+' '+SWEEP_RADIUS+' 0 0 1 '+end(aim+SWEEP_HALF_ANGLE)+' Z':
  'M '+pair(from)+' L '+pair(target);
 const safe=counterSteps(warning);
 const positions=[from,target,...safe,...frames.map(f=>f.feet),...trial.map(f=>f.feet)];
 const xs=positions.map(p=>p.x),ys=positions.map(p=>p.y);
 const extent=arc?SWEEP_RADIUS:RUSH_RADIUS;
 const left=Math.min(from.x-extent,...xs)-.95,right=Math.max(from.x+extent,...xs)+.95;
 const top=Math.min(from.y-extent,...ys)-.95,bottom=Math.max(from.y+extent,...ys)+.95;
 return {area,arc,safe,viewBox:[left,top,right-left,bottom-top].join(' '),path:frames.map(f=>pair(f.feet)).join(' ')};
}

// Measure the recorded route, not the player's intentions. At 70% pace
// these times, like the scrubber, are in simulation milliseconds.
export function dodgeLesson({warning,frames}:Incident){
 const start=frames[0]!.feet;
 const end=frames.at(-1)!;
 const arc=warning.kind==='sweep';
 const tip=arc?'Circle past the edge of the fan.':'Step across the lane. The round end counts too.';
 for(let i=frames.length-2;i>=0;i--){
  const frame=frames[i]!;
  if(!briarThreat(frame.feet,warning)){
   return {index:i,button:'Show last safe position',
    text:'You were clear '+Math.round(end.at-frame.at)+' ms before impact. Hold that ground until the '+(arc?'paw falls.':'rush ends.')};
  }
 }
 const first=frames.findIndex(({feet})=>Math.hypot(feet.x-start.x,feet.y-start.y)>.08);
 if(first<0)return {index:0,button:'Show the warning',text:'The court found no evidence of a getaway. '+tip};
 const left=Math.round(end.at-frames[first]!.at);
 return {index:first,button:'Show first movement',
  text:'You started moving with '+left+' ms left and stayed in danger. '+tip};
}

export function reviewHit(hit?:Incident,trial?:Sample[]){
 const get=(id:string)=>document.getElementById(id)!;
 const panel=get('review') as HTMLDetailsElement;
 panel.hidden=!hit;
 panel.open=false;
 if(!hit)return;
 const {warning,frames}=hit;
 const {area,arc,safe,viewBox,path}=shotDiagram(hit,trial);
 const zone=get('danger');
 get('chart').setAttribute('viewBox',viewBox);
 zone.setAttribute('d',area);
 zone.setAttribute('stroke-width',String(arc ? .055 : 2*RUSH_RADIUS));
 zone.setAttribute('fill',arc?'#a94e3d':'none');
 get('track').setAttribute('points',path);
 get('retryTrack').setAttribute('points',trial?.map(f=>f.feet.x+' '+f.feet.y).join(' ')??'');
 get('retryFeet').setAttribute('visibility',trial?'visible':'hidden');
 const move=(id:string,p:Point)=>get(id).setAttribute('transform','translate('+p.x+' '+p.y+')');
 move('origin',warning.from);
 for(let i=0;i<2;i++){
  const p=safe[i],id='escape'+i;
  get(id).setAttribute('visibility',p?'visible':'hidden');
  if(p)move(id,p);
 }
 const advice=dodgeLesson(hit);
 const jump=get('jump-frame');
 jump.textContent=advice.button;
 get('lesson').textContent=advice.text+(safe.length?' Try a mint diamond.':'')+' The white dot is you.';
 if(trial)get('lesson').textContent=advice.text+' White dot · original hit. Gold ring · practice dodge. Drag to compare both routes.';
 get('reviewTitle').textContent=(trial?'Compare dodges · ':'Last hit · ')+(arc?'Sweep':'Rush');
 const slider=get('scrub') as HTMLInputElement;
 slider.max=String(frames.length-1);
 slider.value=slider.max;
 const draw=()=>{
  const {at,feet}=frames[Number(slider.value)]!;
  move('feet',feet);
  const time=Math.round(frames.at(-1)!.at-at);
  const retry=trial&&drillFeet(trial,at,!time);
  if(retry)move('retryFeet',retry);
  let label=time?time+' ms to impact · '+(briarThreat(feet,warning)?'In danger':'Clear'):'Impact · −2 HP';
  if(retry)label+=' · Drill '+(briarThreat(retry,warning)?'in danger':'clear');
  get('instant').textContent=label;
  slider.setAttribute('aria-valuetext',label);
 };
 jump.onclick=()=>{
  slider.value=String(advice.index);
  draw();
  slider.focus();
 };
 slider.oninput=draw;
 draw();
}
