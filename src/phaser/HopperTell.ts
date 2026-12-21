import {OVERTIME_TIMING} from '../game/overtime.ts';
import type Phaser from 'phaser';
import {hopperWindow,HOPPER_MOVEMENT,SHARED_HOPPER_TIMING,type HopperMotion} from '../game/pumpworks-chase.ts';

// Read the locked attack, never the player's current feet. The windup
// compresses against the floor. Water drains as the splash lands.
export function hopperTell(m:HopperMotion|undefined,reduced:boolean,shared:boolean){
 if(!m?.origin||!m.aim||m.returning||m.contact||m.phase!=='windup'&&m.phase!=='charge')return;
 const span=m.phase==='charge'?HOPPER_MOVEMENT.chargeSeconds:
  shared?SHARED_HOPPER_TIMING.windupSeconds:HOPPER_MOVEMENT.windupSeconds;
 const t=Math.min(1,Math.max(0,m.elapsed/span));
 const ease=t*t*(3-2*t);
 const pressure=reduced?1:m.phase==='windup'?ease:1-ease;
 const dx=m.aim.x-m.origin.x,dy=m.aim.y-m.origin.y;
 const lean=m.pattern==='lunge'?dx/Math.max(.001,Math.hypot(dx,dy)):0;
 return {pattern:m.pattern,pressure,angle:reduced?0:lean*pressure*.13,
  height:reduced?1:1-pressure*(m.pattern==='lunge'?.18:.1)};
}

// At rest the fluted fins fold under the shell. A lunge flares two
// pointed reeds. The round cheek sacs are exclusive to a splash.
export function drawHopperTell(g:Phaser.GameObjects.Graphics,tell:ReturnType<typeof hopperTell>,flank=0){
 g.clear().setVisible(!!tell);
 if(!tell)return;
 const p=tell.pressure;
 for(const side of [-1,1]){
  const x=side*32;
  if(tell.pattern==='splash'){
   const r=8+6*p+(flank===side?3:0);
   if(flank===side){
    g.fillStyle(0xffd365,.32).fillCircle(x,-23,r+8)
     .lineStyle(3,0xffeeab).strokeCircle(x,-23,r+3);
    for(const offset of [-1,0,1]){
     g.lineStyle(2,0xfffae2).lineBetween(x+side*(r+4),-23+offset*8,x+side*(r+10),-23+offset*13);
    }
   }
   g.fillStyle(0x223f39).fillCircle(x,-23,r+2);
   g.fillStyle(0x397877).fillCircle(x,-23,r);
   g.fillStyle(flank===side?0xffb23d:0x77c7b0).fillEllipse(x,-25,r*1.85,r*1.58);
   g.fillStyle(0xc7f4d1).fillEllipse(x-side*r*.32,-23-r*.54,r*.64,r*.44);
   g.fillStyle(0xfff6c2).fillCircle(x+side*r*.28,-23-r*.43,1.5);
   g.lineStyle(2,0x285850,1).lineBetween(x-side*3,-23+r*.51,x+side*4,-23+r*.28);
  }else{
   if(flank===side){
    // An unfurled fin and exposed pale ribs read even without the floor ink.
    for(const n of [0,1,2]){
     const y=-25-n*11,tip=x+side*(17-n*7);
     g.fillStyle(0x173a3a).fillTriangle(x-side*10,y-6,tip+side*3,y-21,x+side*2,y+9);
     g.fillStyle(0x44c9ab).fillTriangle(x-side*6,y-4,tip,y-17,x+side*2,y+6);
     g.lineStyle(3,0xfff6c2).lineBetween(x-side*3,y+1,tip-side*4,y-12);
    }
    continue;
   }
   for(let n=1;n>=0;n--){
    const y=-23-n*9;
    const tip=x+side*(10+p*6-n*3);
    g.fillStyle(0x243d35).fillTriangle(x-side*7,y-5,tip,y-16-p*4,x+side*2,y+7);
    g.fillStyle(n?0xef9d50:0xf7be57).fillTriangle(x-side*4,y-4,tip-side*5,y-11-p*4,x+side*2,y+3);
    g.lineStyle(1.5,0xffecad,1).lineBetween(x,y-3,tip-side*6,y-10-p*4);
   }
  }
 }
}

// Keep the chase stride on the same clock as its shadow. The shell and
// winded poses take over on the first frame of their respective phases.
export function hopperStride(m:HopperMotion|undefined,reduced:boolean){
 if(reduced||m?.phase!=='chase')return 0;
 const phase=(m.elapsed*7.5%Math.PI)/Math.PI;
 return phase<.12||phase>=.9?0:phase<.38?3:phase<.65?4:5;
}

// The shadow stays on the simulated feet. Take the jump and the soft landing
// from the encounter clock so a pause or a repeated snapshot cannot replay it.
export function hopperFlight(m:HopperMotion|undefined,reduced:boolean){
 const leap=m?.pattern==='lunge';
 const lift=reduced?0:m?.phase==='chase'?Math.abs(Math.sin(m.elapsed*7.5))*7:
  leap&&m.phase==='charge'?Math.sin(Math.PI*Math.min(1,m.elapsed/HOPPER_MOVEMENT.chargeSeconds))*16:0;
 const settle=!reduced&&leap&&m.phase==='recover'&&!m.counterUsed&&m.elapsed<.16?
  Math.sin(Math.PI*m.elapsed/.16)*(1-m.elapsed/.16):0;
 return {lift,settle,shade:1-lift/48};
}

// Read the same counter deadline as the action bar. The gold drains toward
// the elbow of each bracket, leaving a stationary outline until it closes.
export function hopperOpening(m:HopperMotion,shared:boolean,overtime:boolean){
 const cue=hopperWindow(m,shared,undefined,overtime?OVERTIME_TIMING:undefined);
 if(cue?.kind!=='counter')return;
 return {horizontal:11*cue.fraction,vertical:10*cue.fraction};
}

// A short spray falls back under gravity close to the feet. It never reaches
// the edge of the danger ring or plays while an attack can still hit.
export function landingSpray(m:HopperMotion,reduced:boolean){
 if(reduced||m.phase!=='recover'||m.returning||m.elapsed<0||m.elapsed>=.42)return;
 const t=m.elapsed/.42;
 return {drift:14*t,lift:4*t*(1-t)*(m.pattern==='splash'?24:13),opacity:1-t*t};
}

export function drawLanding(g:Phaser.GameObjects.Graphics,x:number,y:number,m:HopperMotion,reduced:boolean){
 const spray=landingSpray(m,reduced);
 if(!spray)return;
 const {drift,lift,opacity}=spray;
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const dx=side*(28+4*i+drift*(1+i*.35)),dy=-4+i*2-lift*(1-i*.19);
   g.fillStyle(0x24423c,opacity).fillEllipse(x+dx,y+dy,6-i,8-i);
   g.fillStyle(0x98d9cf,opacity).fillEllipse(x+dx,y+dy,4-i,5-i);
   g.fillStyle(0xfff9da,opacity).fillCircle(x+dx-.6,y+dy-1,.85);
  }
 }
}

// A short jet arcs back into the canal. Draw from the inflated cheek,
// not the floor. With motion off, leave one readable frozen burst.
export function ventJet(g:Phaser.GameObjects.Graphics,side:number,elapsed:number,reduced:boolean){
 const t=reduced?.46:elapsed/.54;
 g.clear().setVisible(elapsed<.54);
 if(elapsed>=.54)return;
 const x=side*32,y=-23;
 for(let i=0;i<8;i++){
  const dx=side*(22+(i*31%63)),vy=68+(i*23%44);
  const start=Math.max(0,t-.13);
  const row=(u:number)=>y-vy*u+95*u*u;
  g.lineStyle(3,0x91f2ea,1-t).lineBetween(x+dx*start,row(start),x+dx*t,row(t));
  g.fillStyle(0x28475a).fillCircle(x+dx*t,row(t),3.5)
   .fillStyle(0xa7fbec).fillCircle(x+dx*t-1,row(t)-1,2);
 }
 const r=5+t*18;
 g.lineStyle(3,0xffefae,1-t).strokeCircle(x,y,r);
}

// A cattail unfolds above the far side of the shell. Crack the reed
// into two bent halves and let the fluff blow free on a successful hit.
export function paintReed(g:Phaser.GameObjects.Graphics,side:number,age:number,reduced:boolean){
 const split=age>=0,u=split?(reduced?.55:Math.min(1,age/.54)):0;
 const x=side*31,y=-42;
 if(!split){
  g.fillStyle(0xffdc58,.25).fillCircle(x,y,19);
  g.lineStyle(5,0x322833).lineBetween(side*20,-19,x,y);
  g.lineStyle(2,0xb4d360).lineBetween(side*20,-19,x,y);
  g.lineStyle(3,0xfffaca).lineBetween(x+side*13,y,x+side*19,y-2).lineBetween(x,y-16,x+2,y-21);
 }
 if(!split){
  g.fillStyle(0x193b32).fillTriangle(x-3,y+12,x-18,y,x-6,y+17).fillTriangle(x+2,y+17,x+15,y+1,x+10,y+17);
  g.fillStyle(0xb9df79).fillTriangle(x-4,y+13,x-13,y+5,x-7,y+14).fillTriangle(x+5,y+15,x+12,y+6,x+8,y+15);
 }
 for(const d of [-1,1]){
  const a=x+d*19*u,b=y+(d*6+31)*u-18*Math.sin(u*Math.PI)+d*5;
  g.fillStyle(0x432e29).fillEllipse(a,b,16,19);
  g.fillStyle(0xdc7824).fillEllipse(a,b,12,15);
  g.fillStyle(0xffdf68).fillEllipse(a-1,b-1,10,12);
  g.fillStyle(0xfffee6).fillEllipse(a-3,b-3,4,6);
 }
 if(split)for(let i=0;i<10;i++){
  const a=i*2.39,r=9+u*(15+i*3);
  g.fillStyle(0xfff6c7,1-u).fillEllipse(x+Math.cos(a)*r,y+Math.sin(a)*r*.6-u*15,5,3);
 }
}
