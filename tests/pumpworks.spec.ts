import {renderFieldCue} from '../src/audio/combat-cues.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {splashExit,splashReturn,lungeReturn} from '../src/game/sluice-route.ts';
import {bagPocket,inspectBagItem} from './bag-ui.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {expect,test,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {PUMPWORKS_FRONT,HOPPER_FEET,PRACTICE_BELL} from '../src/game/pumpworks-room.ts';
import type {BowDraw,BowTrace,RodSweep,StaffPulse} from '../src/game/field-weapons.ts';
import type {PumpworksState} from '../src/game/pumpworks.ts';
import {HOPPER_MOVEMENT,type FieldImpact,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import type {Point} from '../src/game/world.ts';

const output=process.env.QA_EVIDENCE_DIR??'test-results/browser';
const close=(page:Page)=>page.getByRole('button',{name:'Close panel',exact:true});
type Pilot={
 snapshot():{room:string;nearby:string|null;position:Point;walking:boolean};
 pumpworks():PumpworksState;
 pumpworksMotion():{hopper:HopperMotion;impact:FieldImpact|null;draw:BowDraw|null;shot:BowTrace|null;sweep:RodSweep|null;pulse:StaffPulse|null;enemyHealth:number|null};
 screenPoint(x:number,y:number):Point;
 metrics():{visual:{pumpSealReady:boolean;pumpAngle:number|null;facing:string;fieldArmorArt?:string|null;fieldArmorWearArt?:string|null;fieldArmorFrame?:{name:string|number;width:number}|null;workshopPrint:string|null;fieldEquipment:{vest:boolean;kerchief:string|null;blade:boolean}}};
};
// Read the live camera and canvas in one frame, then use the actual
// input device. A separate locator stability pass can outlast the cue.
async function aimAt(page:Page,point:Point,touch:boolean){
 const at=await page.evaluate(({x,y})=>{
  const p=(window as Window&{__pilot:Pilot}).__pilot.screenPoint(x,y);
  const box=document.querySelector('canvas')!.getBoundingClientRect();
  return {x:box.left+p.x,y:box.top+p.y};
 },point);
 if(touch)await page.touchscreen.tap(at.x,at.y);
 else await page.mouse.click(at.x,at.y);
}

const read=(page:Page)=>page.evaluate(()=>{
 const pilot=(window as Window&{__pilot?:Pilot}).__pilot;
 return pilot?{...pilot.snapshot(),state:pilot.pumpworks(),combat:pilot.pumpworksMotion()}:null;
});

for(const shape of [{name:'desktop',width:1440,height:900,text:100,touch:false},{name:'phone',width:320,height:640,text:100,touch:true},{name:'short200',width:844,height:390,text:200,touch:true}]){
 test('Pumpworks real-time chase, dodge, equipment and field seal · '+shape.name,async({browser,browserName})=>{
  test.setTimeout(120000);
  mkdirSync(output,{recursive:true});
  const recording=process.env.QA_RECORD_PUMPWORKS==='1'&&shape.name==='phone'?{dir:output+'/raw-motion',size:{width:320,height:640}}:undefined;
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch,recordVideo:recording});
  const page=await context.newPage();
  const errors:string[]=[],requests:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))requests.push(request.url());});
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const press=async(name:string)=>{if(shape.touch)await button(name).tap();else await button(name).click();};
  const capture=(id:string)=>page.screenshot({path:output+'/pumpworks-'+shape.name+'-'+id+'.png'});
  const walk=async(id:string)=>{
   await press('Places');
   const destination=page.locator('[data-destination="'+id+'"]');
   if(shape.touch)await destination.tap();else await destination.click();
  };
  const station=async(id:string)=>{
   await walk(id);
   await expect.poll(async()=>(await read(page))?.nearby,{timeout:23000}).toBe(id);
   await page.locator('#interact').click();
  };
  async function ready(room:string){
   await expect(page.locator('canvas')).toBeVisible();
   await expect(page.locator('#location')).toHaveAttribute('data-room',room);
   await page.evaluate(text=>document.documentElement.style.fontSize=text+'%',shape.text);
  }
  async function move(point:Point){
   const position=await page.evaluate(point=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(point.x,point.y),point);
   const canvas=page.locator('canvas');
   if(shape.touch)await canvas.tap({position});else await canvas.click({position});
  }
  async function drag(point:Point){
   if(browserName!=='chromium'){await move(point);return;}
   const device=await context.newCDPSession(page);
   const canvas=(await page.locator('canvas').boundingBox())!;
   const {position}=(await read(page))!;
   const dx=point.x-position.x,dy=point.y-position.y,length=Math.hypot(dx,dy);
   const x=canvas.x+canvas.width*.46,y=canvas.y+canvas.height*.58;
   try{
    await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y}]});
    await device.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:1,x:x+38*dx/length,y:y+38*dy/length}]});
    const ring=page.locator('.field-touch-ring');
    await expect(ring).toBeVisible();
    const brace=(await button('Brace').boundingBox())!;
    // A second thumb can brace without canceling the live steering gesture.
    await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
     {id:1,x:x+38*dx/length,y:y+38*dy/length},
     {id:2,x:brace.x+brace.width/2,y:brace.y+brace.height/2},
    ]});
    await expect.poll(async()=>(await read(page))!.combat.hopper.guard,{timeout:450,intervals:[20]}).toBeGreaterThan(0);
    await expect(ring).toBeVisible();
    await capture('steering');
    await expect.poll(async()=>{
     const live=(await read(page))!.position;
     return (live.x-position.x)*dx/length+(live.y-position.y)*dy/length;
    },{timeout:950,intervals:[20]}).toBeGreaterThan(length-.13);
   }finally{
    await device.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await device.detach();
   }
   await expect(page.locator('.field-touch-ring')).toBeHidden();
  }
  async function outmaneuver(){
   await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{timeout:7500,intervals:[35]}).toBe('windup');
   const before=(await read(page))!;
   const {aim,origin}=before.combat.hopper;
   const vector={x:aim!.x-origin!.x,y:aim!.y-origin!.y};
   const magnitude=Math.hypot(vector.x,vector.y)||1;
   const perpendicular={x:vector.y/magnitude,y:-vector.x/magnitude};
   const points=[1,-1].map(s=>({x:aim!.x+perpendicular.x*1.45*s,y:aim!.y+perpendicular.y*1.45*s}));
   const target=points.find(p=>p.x>13&&p.x<18.9&&p.y>4.7&&p.y<12.3)??{x:15,y:6.4};
   await move(target);
   await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{timeout:4500,intervals:[35]}).toBe('recover');
   expect((await read(page))!.state.health).toBe(before.state.health);
  }
  async function fight(){
   for(let turns=0;turns<48;turns++){
    const live=(await read(page))!;
    if(live.state.cleared)return;
    expect(live.room).toBe('pumpworks');
    if(live.combat.hopper.phase==='windup'&&live.combat.hopper.braceCooldown===0){
     if(shape.touch)await press('Brace');else await page.keyboard.press('Shift');
    }
    if(live.state.oatcake==='packed'&&live.state.health<=5&&live.state.satchel==='carried'&&await button('Eat oatcake · +3 health').isEnabled()){
     await press('Eat oatcake · +3 health');
    }
    const feet=live.combat.hopper.feet;
    const dx=live.position.x-feet.x,dy=live.position.y-feet.y;
    const distance=Math.hypot(dx,dy);
    if(distance>HOPPER_MOVEMENT.reach&&live.combat.hopper.phase==='recover'){
     await move({x:feet.x+dx/distance*1.1,y:feet.y+dy/distance*1.1});
    }else if(distance<=HOPPER_MOVEMENT.reach&&await button('Strike').isEnabled()){
     if(shape.touch)await press('Strike');else await page.keyboard.press('Space');
    }
    await page.waitForTimeout(130);
   }
   expect((await read(page))!.state.cleared).toBe(true);
  }
  try{
   // Only starting feet and cosmetic lighting are seeded. Enemy motion and
   // actions use the real browser clock with no API or action interception.
   await page.addInitScript(point=>{
    if(!localStorage.getItem('ih2:pilot-position:v1')){
     localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:point}));
    }
   },PUMPWORKS_FRONT);
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await ready('square');
   const workshop=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   await capture('hatch');
   await press('Enter the Pumpworks');
   await ready('pumpworks');
   await expect(page.locator('#pump-health')).toContainText('Health 8 / 8');
   const patrolStart=(await read(page))!.combat.hopper.feet;
   await expect.poll(async()=>{
    const live=(await read(page))!;
    expect(live.state.fight).toBeNull();
    const feet=live.combat.hopper.feet;
    return Math.hypot(feet.x-patrolStart.x,feet.y-patrolStart.y);
   },{timeout:3500,intervals:[55]}).toBeGreaterThan(.12);
   await capture('arrival');
   await station('pumpworks-locker');
   await press('Equip rod and take kit');
   await expect(page.locator('[data-pumpworks=locker]')).toContainText('Sounding rod equipped.');
   expect((await read(page))!.state.rod).toBe('equipped');
   if(shape.name==='desktop'){
    await press('Open Bag');
    await expect(page.locator('[data-bag-pocket=equipment]')).toHaveAttribute('aria-pressed','true');
    const gear=page.getByRole('list',{name:'Equipment'}).locator('[data-pump-bag=rod]');
    await expect(gear.locator('.bag-stack-count')).toHaveText('1');
    await expect(gear).toContainText('Equipped');
    const ration=button('Inspect Oatcake');
    const furniture=page.locator('.bag-arrangement');
    await expect(furniture).toBeHidden();
    await bagPocket(page,'furniture').click();
    await expect(furniture).toBeVisible();
    await bagPocket(page,'equipment').click();
    await expect(furniture).toBeHidden();
    const beforeInspection=(await read(page))!.state;
    await ration.scrollIntoViewIfNeeded();
    await page.mouse.move(3,3);
    await ration.hover();
    await expect(page.getByRole('tooltip')).toContainText(/Oatcake ×1 · restores up to/);
    await inspectBagItem(page,'Oatcake');
    await expect(page.locator('.pump-oatcake')).toBeVisible();
    expect((await read(page))!.state).toEqual(beforeInspection);
    await capture('bag-ration');
    await inspectBagItem(page,'Sounding rod');
    await press('Pack sounding rod');
    await expect(gear).toContainText('Packed');
    await press('Equip sounding rod');
    await expect(gear).toContainText('Equipped');
    await capture('bag');
   }
   await close(page).click();

   await walk('pumpworks-bell');
   await expect.poll(async()=>(await read(page))?.nearby).toBe('pumpworks-bell');
   await expect.poll(async()=>{
    const here=await read(page);
    return !!here&&!here.walking&&here.position.x<PRACTICE_BELL.x-1;
   }).toBe(true);
   await capture('bell-approach');
   // From east of the bell, the walking pose points east. Strike must turn
   // west, toward the bell rather than the hopper across the canal.
   await move({x:PRACTICE_BELL.x+.78,y:PRACTICE_BELL.y});
   await expect.poll(async()=>{const live=await read(page);return live&&!live.walking&&live.position.x>PRACTICE_BELL.x+.55;}).toBe(true);
   await expect(page.locator('#pump-controls')).toContainText('Try a swing');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceBandWeapon)).toBe('rod');
   const beforePractice=(await read(page))!.state;
   if(shape.touch)await press('Strike');else await page.keyboard.press('Space');
   await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[20]}).toBe('bell');
   expect((await read(page))!.state).toEqual(beforePractice);
   await expect.poll(()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.facing)).toBe('west');
   await expect(page.locator('dialog')).toBeHidden();
   await expect(page.locator('#feedback')).toContainText('brass studs');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.brassStuds)).toBe(true);
   const bounds=await page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceSign);
   expect(bounds.sign.x).toBeGreaterThan(bounds.resident.x+bounds.resident.width);
   expect(bounds.rack).toBeLessThan(.3);
   await expect(page.locator('header #location')).toHaveAttribute('data-room','pumpworks');
   await capture('practice');
   // Accepted hits train the weapon; this dry-side swing left all marks alone.
   expect(beforePractice.weaponPractice).toBeUndefined();

   await walk('pumpworks-hopper');
   await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{timeout:15000,intervals:[40]}).toBe('windup');
   const first=(await read(page))!;
   expect(first.combat.hopper.feet).not.toEqual(HOPPER_FEET);
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceBandWeapon)).toBeNull();
   await expect(page.locator('dialog')).toBeHidden();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.brassStuds)).toBe(false);
   await capture('lunge');
   if(shape.name==='short200'){
    for(const name of ['Strike','Brace','Eat oatcake · +3 health','Places','Bag','Journal'])await expect(button(name)).toBeInViewport({ratio:1});
    await expect(page.locator('#interact')).toBeInViewport({ratio:1});
    expect(await page.locator('canvas').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThan(145);
    // Deliver lifecycle events without depending on headless window management.
    await page.evaluate(()=>{
     document.dispatchEvent(new Event('freeze'));
     window.dispatchEvent(new Event('blur'));
    });
    const frozen=(await read(page))!;
    await page.waitForTimeout(1400);
    await page.evaluate(()=>document.dispatchEvent(new Event('resume')));
    await page.waitForTimeout(160);
    const unfocused=(await read(page))!;
    expect(unfocused.combat.hopper).toEqual(frozen.combat.hopper);
    expect(unfocused.state).toEqual(frozen.state);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect.poll(async()=>(await read(page))!.combat.hopper).not.toEqual(frozen.combat.hopper);
    await press('Journal');
    const paused=(await read(page))!;
    await page.setViewportSize({width:820,height:390});
    await page.waitForTimeout(1350);
    const afterResize=(await read(page))!;
    expect(afterResize.combat.hopper).toEqual(paused.combat.hopper);
    expect(afterResize.state).toEqual(paused.state);
    const canvas=page.locator('canvas');
    await expect(canvas).toBeInViewport({ratio:1});
    await close(page).tap();
    await expect.poll(async()=>(await read(page))!.combat.hopper).not.toEqual(paused.combat.hopper);
   }
   if(shape.name==='desktop'){
    await move({x:12.45,y:11.55});
    await expect.poll(async()=>(await read(page))?.state.fight,{timeout:4500}).toBeNull();
    await expect(page.locator('#pump-controls')).toContainText('Cross the bridge');
    await capture('retreat');
    await walk('pumpworks-hopper');
    await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{timeout:11000,intervals:[40]}).toBe('windup');
    await expect.poll(async()=>(await read(page))?.state.health,{intervals:[30]}).toBe(5);
    await page.keyboard.press('f');
    await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[20]}).toBe('heal');
    const restored=(await read(page))!.state;
    expect(restored.health).toBe(8);
    expect(restored.oatcake).toBe('used');
    await capture('heal');
    await expect(button('Eat oatcake · +3 health')).toBeDisabled();
    // Standing still through several lunges is a genuine loss condition.
    await expect(page.locator('[data-pumpworks=bed]')).toBeVisible({timeout:19000});
    await ready('lodging');
    await page.reload();
    await ready('lodging');
    await expect(page.locator('#pump-health')).toContainText('Health 0 / 8');
    await capture('bed');
    await press('Get up and recover');
    await expect(page.locator('[data-pumpworks=bed]')).toContainText('Health restored');
    await expect(button('Walk to lost property')).toBeVisible();
    if(shape.name==='desktop'){
     await close(page).click();
     await station('lodging-exit');
     await ready('square');
     await page.locator('#journal').click();
     await press('Find the lost satchel');
    }else await press('Walk to lost property');
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks',{timeout:45000});
    await ready('pumpworks');
    await expect(page.locator('[data-pumpworks=cache]')).toBeVisible({timeout:23000});
    expect((await read(page))!.state.fight).toBeNull();
    expect((await read(page))!.state.satchel).toBe('at-pump');
    await capture('safe-shelf');
    await press('Recover your field satchel');
    await expect(page.locator('[data-pumpworks=cache]')).toContainText('Field satchel recovered');
    await close(page).click();
    await walk('pumpworks-hopper');
    await expect.poll(async()=>(await read(page))?.state.fight,{timeout:14000}).not.toBeNull();
   }else if(shape.name==='phone'){
    await outmaneuver();
    await capture('opening');
    const before=(await read(page))!.combat.enemyHealth!;
    await press('Strike');
    await expect.poll(async()=>(await read(page))?.combat.enemyHealth,{intervals:[25]}).toBe(before-4);
    expect((await read(page))!.combat.impact?.kind).toBe('counter');
    await capture('counter');
    await expect(page.getByRole('meter',{name:'Silt hopper health'})).toHaveJSProperty('value',before-4);
    expect((await read(page))!.combat.hopper.counterUsed).toBe(true);
    await expect.poll(async()=>(await read(page))?.combat.hopper.strikeCooldown,{intervals:[25]}).toBe(0);
    await press('Strike');
    await expect.poll(async()=>(await read(page))?.combat.enemyHealth,{intervals:[25]}).toBe(before-5);
    await capture('after-dodge');
    await expect.poll(async()=>{
     const motion=(await read(page))?.combat.hopper;
     return motion?.phase==='windup'?motion.pattern:null;
    },{timeout:7500,intervals:[40]}).toBe('splash');
    const start=(await read(page))!;
    const target=splashExit(start.combat.hopper,start.position)!;
    expect(target).toBeTruthy();
    await capture('splash');
    await drag(target);
    await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{timeout:4500,intervals:[35]}).toBe('recover');
    const dry=(await read(page))!;
    expect(dry.state.health).toBe(start.state.health);
    const back=splashReturn(dry.combat.hopper,dry.position,'rod');
    expect(back).toBeTruthy();
    await capture('splash-return');
   }
   await fight();
   const earned=(await read(page))!.state.weaponPractice;
   expect(earned?.rod).toBeGreaterThanOrEqual(4);
   expect(earned?.bow).toBeUndefined();
   expect(earned?.staff).toBeUndefined();
   await press('Bag');
   if(shape.touch)await bagPocket(page,'equipment').tap();else await bagPocket(page,'equipment').click();
   await inspectBagItem(page,'Sounding rod',shape.touch);
   const practiceCard=page.locator('[data-pump-bag=rod] .pump-weapon-skill');
   await expect(practiceCard).toContainText('Rodwork');
   await practiceCard.scrollIntoViewIfNeeded();
   await capture('skills');
   await close(page).click();
   await page.reload();
   await ready('pumpworks');
   expect((await read(page))!.state.weaponPractice).toEqual(earned);
   await station('pumpworks-report');
   await press('Take the field seal');
   await close(page).click();
   await press('Journal');
   await expect(page.locator('[data-pump-journal]')).toContainText('Field seal');
   await capture('seal');
   expect(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   if(shape.name==='phone'){
    expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBeNull();
    await press('Preview field seal');
    await expect(page.getByLabel('Choose a workshop print')).toHaveValue('pumpworks-seal');
    const preview=page.locator('.workshop-print-preview');
    await expect(preview).toHaveAttribute('src','/art/pumpworks/field-seal.svg');
    await expect.poll(()=>preview.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
    await capture('seal-preview');
    await press('Display print');
    await expect(page.getByText('On display · Pumpworks inspection seal')).toBeVisible();
    await press('See it in the workshop');
    await expect(page.locator('#location')).toHaveAttribute('data-room','workshop',{timeout:60000});
    const display=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual?.workshopPrint);
    await expect.poll(display).toBe('pumpworks-seal');
    await capture('workshop-seal');
    await page.reload();
    await ready('workshop');
    await expect.poll(display).toBe('pumpworks-seal');
    await press('Journal');
    await press('Preview field seal');
    await expect(page.getByText('On display · Pumpworks inspection seal')).toBeVisible();
    await press('Take print down');
    await expect(page.getByText('No print on display.')).toBeVisible();
    await expect(page.getByLabel('Choose a workshop print').locator('option[value="pumpworks-seal"]')).toHaveCount(1);
   }
   if(shape.name==='desktop'){
    await close(page).click();
    await station('pumpworks-bench');
    await press('Start a rematch');
    await expect(page.locator('[data-pumpworks=bench]')).toContainText('The hopper is patrolling again');
    await close(page).click();
    await page.reload();
    await ready('pumpworks');
    expect((await read(page))!.state).toMatchObject({reported:true,cleared:false,rematch:true,oatcake:'used'});
    await walk('pumpworks-hopper');
    await expect.poll(async()=>(await read(page))?.state.fight,{timeout:13000}).not.toBeNull();
    await fight();
    expect((await read(page))!.state).toMatchObject({reported:true,cleared:true,rematch:false,oatcake:'used'});
    await press('Journal');
    await expect(button('Preview field seal')).toBeVisible();
    await capture('rematch-seal');
   }
   expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toEqual(workshop);
   expect(requests).toEqual([]);
   expect(errors).toEqual([]);
  }finally{
   const video=page.video();
   await context.close();
   if(video)await video.saveAs(output+'/pumpworks-phone-playthrough.webm');
  }
 });
}

test('Pausing while a lunge is waiting to save preserves the pending contact',async({page})=>{
 const feet={x:15,y:9};
 await page.addInitScript(position=>{
  if(localStorage.getItem('ih2:pumpworks:v1'))return;
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
  }));
 },feet);
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[20]}).toBe('windup');
 // Another holder delays the real persistence lock until after focus is lost.
 await page.evaluate(()=>new Promise<void>(acquired=>{
  const harness=window as Window&{releaseCombatLock?:()=>void};
  void navigator.locks.request('ih2:pumpworks:v1',()=>new Promise<void>(released=>{
   harness.releaseCombatLock=released;
   acquired();
  }));
 }));
 await expect.poll(async()=>(await read(page))?.combat.hopper.contact,{intervals:[20]}).toBe(true);
 await page.evaluate(()=>{
  window.dispatchEvent(new Event('blur'));
  (window as Window&{releaseCombatLock?:()=>void}).releaseCombatLock!();
 });
 await expect.poll(async()=>(await read(page))?.combat.hopper.contact,{timeout:1000,intervals:[20]}).toBe(false);
 const paused=(await read(page))!;
 expect(paused.state.health).toBe(8);
 expect(paused.state.revision).toBe(1);
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await expect.poll(async()=>(await read(page))?.state.health,{timeout:850,intervals:[20]}).toBe(5);
 expect((await read(page))!.state.revision).toBe(2);
});

for(const shape of [{width:1440,height:900,touch:false,name:'desktop'},{width:320,height:640,touch:true,name:'phone'}]){
 test('Field bow and vest · ranged shots, armor and a dyed kerchief · '+shape.name,async({browser})=>{
  test.setTimeout(65000);
  mkdirSync(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch});
  const page=await context.newPage();
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const activate=async(control:ReturnType<typeof button>)=>shape.touch?control.tap():control.click();
  const go=async(id:string)=>{
   await activate(button('Places'));
   await activate(page.locator('[data-destination="'+id+'"]'));
   await expect.poll(async()=>(await read(page))?.nearby,{timeout:14000,intervals:[25,40,60]}).toBe(id);
  };
  // A locator click waits for two stable animation frames. At low frame
  // rates that delay can consume the entire 380 ms practice window.
  const aimAt=async(point:Point)=>{
   const {x,y}=await page.evaluate(target=>{
    const local=(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(target.x,target.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    const x=box.left+local.x,y=box.top+local.y;
    if(document.elementFromPoint(x,y)?.tagName!=='CANVAS')throw Error('Walking target is obscured');
    return {x,y};
   },point);
   return ()=>shape.touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  };
  const shoot=()=>shape.touch?activate(button('Shoot')):page.keyboard.press('Space');
  const arriveAtBell=async()=>{
   await go('pumpworks-bell');
   await expect.poll(async()=>{
    const current=await read(page);
    return current?.nearby==='pumpworks-bell'&&!current.walking;
   }).toBe(true);
   await expect(button('Shoot')).toBeEnabled();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceBandWeapon)).toBe('bow');
  };
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pilot-position:v1'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:5.05,y:9.45}}));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
   await expect.poll(async()=>(await read(page))?.nearby).toBe('pumpworks-locker');
   await activate(page.locator('#interact'));
   await activate(button('Equip rod and take kit'));
   await activate(button('Borrow padded vest'));
   await expect(page.locator('[data-pumpworks=locker]')).toContainText('Padded vest equipped.');
   await activate(button('Try a field bow'));
   await expect(page.locator('[data-pumpworks=locker]')).toContainText('Field bow equipped.');
   await activate(button('Open Bag'));
   const bow=page.locator('[data-pump-bag=bow]'),rod=page.locator('[data-pump-bag=rod]');
   const vest=page.locator('[data-pump-bag=vest]');
   await expect(vest).toContainText('Equipped · 1 Armor');
   await inspectBagItem(page,'Padded vest',shape.touch);
   await activate(button('Pack padded vest'));
   await expect(vest).toContainText('Packed');
   await activate(button('Equip padded vest'));
   await expect(vest).toContainText('Equipped');
   await expect(bow).toContainText('Equipped');
   await expect(rod).toContainText('Packed');
   for(const item of [bow,rod,vest]){
    await expect.poll(()=>item.locator('.bag-slot-art img').evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBeGreaterThan(0);
   }
   await page.screenshot({path:output+'/field-bow-'+shape.name+'-bag.png'});
   await inspectBagItem(page,'Sounding rod',shape.touch);
   await activate(button('Equip sounding rod'));
   await expect(bow).toContainText('Packed');
   await expect(rod).toContainText('Equipped');
   await inspectBagItem(page,'Field bow',shape.touch);
   await activate(button('Equip field bow'));
   await expect(bow).toContainText('Equipped');
   await expect(rod).toContainText('Packed');
   await expect(vest).toContainText('Equipped');
   await inspectBagItem(page,'Trail kerchief',shape.touch);
   const kerchief=page.locator('[data-field-kerchief]');
   const kerchiefTile=button('Inspect Trail kerchief');
   const icon=kerchiefTile.locator('[data-kerchief-icon]');
   await expect(icon).toHaveAttribute('data-dye','none');
   const color=kerchief.getByLabel('Kerchief color');
   await color.selectOption('fern');
   await expect(kerchief.getByRole('img',{name:'Fern kerchief preview'})).toBeVisible();
   const packedLook=(await read(page))!.state;
   expect(packedLook.kerchief).toBe('none');
   await color.selectOption('indigo');
   const tie=kerchief.getByLabel('Kerchief tie');
   await tie.selectOption('wrap');
   await expect(kerchief.locator('.outfit-preview')).toHaveAttribute('data-tie','wrap');
   await expect(kerchief.locator('[data-outfit-layer=armor]')).toBeVisible();
   expect((await read(page))!.state).toEqual(packedLook);
   await expect(icon).toHaveAttribute('data-dye','none');
   await activate(button('Save kerchief'));
   await expect(kerchief).toContainText('Indigo kerchief worn');
   const slot=page.locator('[data-bag-gear-slot=kerchief]');
   const packed=page.getByRole('group',{name:'Packed items'});
   await expect(slot.getByRole('button',{name:'Inspect Trail kerchief',exact:true})).toBeVisible();
   await expect(icon).toHaveAttribute('data-dye','indigo');
   await expect(icon).toHaveAttribute('data-tie','wrap');
   await expect(button('Save kerchief')).toBeDisabled();
   const wear=kerchief.getByLabel('Wear kerchief');
   await wear.uncheck();
   await activate(button('Save kerchief'));
   await expect(kerchief).toContainText('Indigo · Packed');
   expect((await read(page))!.state).toMatchObject({kerchief:'none',kerchiefDye:'indigo',kerchiefTie:'wrap',vest:'equipped',bow:'equipped'});
   await expect(color).toHaveValue('indigo');
   await expect(tie).toHaveValue('wrap');
   await wear.check();
   await activate(button('Save kerchief'));
   await expect(kerchief).toContainText('Indigo kerchief worn');
   await activate(button('Pack trail kerchief'));
   await expect(packed.getByRole('button',{name:'Inspect Trail kerchief',exact:true})).toBeVisible();
   expect((await read(page))!.state).toMatchObject({kerchief:'none',kerchiefDye:'indigo',kerchiefTie:'wrap'});
   await activate(button('Wear trail kerchief'));
   await expect(slot.getByRole('button',{name:'Inspect Trail kerchief',exact:true})).toBeVisible();
   await kerchief.locator('.outfit-preview').scrollIntoViewIfNeeded();
   await page.screenshot({path:output+'/field-kerchief-'+shape.name+'-bag.png'});
   await activate(close(page));
   await expect(button('Shoot')).toBeInViewport({ratio:1});
   const layers=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.fieldEquipment);
   await expect.poll(layers).toEqual({vest:true,kerchief:expect.stringMatching(/:wrap:indigo$/),blade:false});
   await expect(page.locator('.pump-armor')).toHaveText('Armor 1');
   await expect(page.locator('.pump-armor')).toBeInViewport({ratio:1});

   await arriveAtBell();
   const practice=(await read(page))!.state;
   const interrupt=await aimAt({x:6.6,y:8.15});
   await shoot();
   await expect.poll(async()=>(await read(page))?.combat.draw?.practice,{intervals:[15]}).toBe(true);
   await interrupt();
   await expect.poll(async()=>(await read(page))?.combat.draw,{intervals:[20]}).toBeNull();
   expect((await read(page))!.combat.shot).toBeNull();
   expect((await read(page))!.state).toEqual(practice);

   await arriveAtBell();
   await shoot();
   await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[20]}).toBe('bell');
   await page.screenshot({path:output+'/field-bow-'+shape.name+'-practice.png'});
   expect((await read(page))!.state).toEqual(practice);

   await go('pumpworks-hopper');
   // Use the feet and aim from the same frame. A second snapshot and the
   // default one-second poll interval could consume the entire windup.
   const windup=await page.waitForFunction(()=>{
    const pilot=(window as Window&{__pilot?:Pilot}).__pilot!;
    const hopper=pilot.pumpworksMotion().hopper;
    if(hopper.phase!=='windup')return false;
    return {position:pilot.snapshot().position,aim:hopper.aim,origin:hopper.origin};
   });
   const approach=await windup.jsonValue();
   const {aim,origin}=approach;
   const angle=Math.atan2(aim!.y-origin!.y,aim!.x-origin!.x);
   // A lane near the wall can rule out a perpendicular step. Pick an open
   // sidestep that ends outside rod range and can be reached during the tell.
   const sidesteps=[90,-90,65,-65,115,-115,45,-45,135,-135].map(degrees=>{
    const rotation=angle+degrees*Math.PI/180;
    return {x:aim!.x+Math.cos(rotation)*2.18,y:aim!.y+Math.sin(rotation)*2.18};
   }).filter(p=>p.x>13.1&&p.x<18.8&&p.y>4.65&&p.y<12.25);
   expect(sidesteps.length).toBeGreaterThan(0);
   const target=sidesteps.sort((a,b)=>Math.hypot(a.x-approach.position.x,a.y-approach.position.y)
    -Math.hypot(b.x-approach.position.x,b.y-approach.position.y))[0];
   await (await aimAt(target))();
   await expect.poll(async()=>{
    const live=(await read(page))!;
    const gap=Math.hypot(live.position.x-live.combat.hopper.feet.x,live.position.y-live.combat.hopper.feet.y);
    return live.combat.hopper.phase==='recover'&&!live.walking&&gap>HOPPER_MOVEMENT.reach;
   },{intervals:[20]}).toBe(true);
   const before=(await read(page))!;
   await shoot();
   await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[25]}).toBe('counter');
   const after=(await read(page))!;
   expect(after.state.fight?.health).toBe(6);
   expect(after.state.health).toBe(8);
   expect(after.state.revision).toBe(before.state.revision+1);
   await expect(page.locator('dialog')).toBeHidden();
   await page.screenshot({path:output+'/field-bow-'+shape.name+'-ranged.png'});
   await expect.poll(async()=>(await read(page))?.state.health,{timeout:7800,intervals:[25]}).toBe(6);
   await expect(page.locator('#feedback')).toHaveText('Hit by the lunge · lost 2 health.');
   await page.screenshot({path:output+'/padded-vest-'+shape.name+'-hit.png'});
   await page.reload();
   await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
   await expect(button('Shoot')).toBeVisible();
   expect((await read(page))!.state.bow).toBe('equipped');
   await expect(page.locator('.pump-armor')).toHaveText('Armor 1');
   expect((await read(page))!.state.vest).toBe('equipped');
   expect((await read(page))!.state.kerchief).toBe('indigo');
   await expect.poll(layers).toEqual({vest:true,kerchief:expect.stringMatching(/:wrap:indigo$/),blade:false});
  }finally{await context.close();}
 });
}

test('A short-screen staff pulse trades damage for room to move',async({browser})=>{
 test.setTimeout(40000);
 mkdirSync(output,{recursive:true});
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true});
 const page=await context.newPage();
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const go=async(id:string)=>{
  await button('Places').tap();
  await page.locator('[data-destination="'+id+'"]').tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:12000}).toBe(id);
 };
 try{
  await page.addInitScript(()=>{
   if(localStorage.getItem('ih2:pilot-position:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:5.05,y:9.45}}));
  });
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect.poll(async()=>(await read(page))?.nearby).toBe('pumpworks-locker');
  await page.locator('#interact').tap();
  await button('Equip rod and take kit').tap();
  await button('Try a breeze staff').tap();
  await expect(page.locator('[data-pumpworks=locker]')).toContainText('Breeze staff equipped.');
  await close(page).tap();
  await go('pumpworks-bell');
  const stored=(await read(page))!.state;
  expect(stored.rod).toBe('packed');
  await button('Pulse').tap();
  await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[15]}).toBe('bell');
  expect((await read(page))!.state).toEqual(stored);
  await page.screenshot({path:output+'/breeze-staff-short200-practice.png'});
  await go('pumpworks-hopper');
  await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[25]}).toBe('windup');
  await button('Brace').tap();
  await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[25]}).toBe('recover');
  const before=(await read(page))!;
  // After a lunge the hopper is adjacent. One small step gives the pulse
  // an unambiguous direction and still leaves time to hit its opening.
  const step={x:before.position.x-.65,y:before.position.y+.35};
  const position=await page.evaluate(target=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(target.x,target.y),step);
  await page.locator('canvas').tap({position});
  await expect.poll(async()=>(await read(page))!.position.y,{timeout:500,intervals:[20]}).toBeGreaterThan(before.position.y+.16);
  await expect(button('Pulse')).toBeInViewport({ratio:1});
  await button('Pulse').tap();
  await expect.poll(async()=>(await read(page))?.state.fight?.health,{intervals:[20],timeout:700}).toBe(7);
  const after=(await read(page))!;
  const moved=Math.hypot(after.combat.hopper.feet.x-before.combat.hopper.feet.x,after.combat.hopper.feet.y-before.combat.hopper.feet.y);
  expect(moved).toBeGreaterThan(.5);
  expect(after.state.health).toBe(before.state.health);
  await expect(page.locator('#feedback')).toHaveText('The pulse pushes the hopper back.');
  await page.screenshot({path:output+'/breeze-staff-short200-counter.png'});
 }finally{await context.close();}
});


test('Dry-side forge finishes one independent order and the armor shows outside the field',async({browser})=>{
 test.setTimeout(90000);
 mkdirSync(output,{recursive:true});
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true});
 const page=await context.newPage();
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const room=(name:string)=>expect(page.locator('#location')).toHaveAttribute('data-room',name,{timeout:15000});
 const artwork=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.fieldArmorArt);
 const route=async(id:string)=>{
  await button('Places').tap();
  await page.locator('[data-destination="'+id+'"]').tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:16000}).toBe(id);
 };
 try{
  // Only starting feet, daylight and a synthetic wall clock for the 30-minute
  // order. Progress, world movement, real input and storage are exercised.
  await page.addInitScript(()=>{
   if(!localStorage.getItem('ih2:pilot-position:v1'))localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({
    version:1,room:'pumpworks',position:{x:4.55,y:9.6},
   }));
  });
  const now=Date.UTC(2026,10,25,18,30);
  await page.clock.setFixedTime(now);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await room('pumpworks');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  const holdings=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
  await button('Inspect Survey locker').tap();
  await button('Equip rod and take kit').tap();
  await button('Borrow padded vest').tap();
  await close(page).tap();
  await route('pumpworks-forge');
  await button('Inspect Dry-side forge').tap();
  const offer=page.locator('[data-pumpworks=forge]');
  await expect(offer).toContainText('One supplied blank · 30 minutes');
  await expect(button('Start riveted vest')).toBeInViewport({ratio:1});
  await page.screenshot({path:output+'/dry-forge-short200-offer.png'});
  await button('Start riveted vest').tap();
  await expect(offer).toContainText('Ready in 30:00');
  await expect(button('Collect and equip vest')).toHaveCount(0);
  await page.clock.setFixedTime(now+FORGE_ORDER_MS-1);
  await expect(offer).toContainText('Ready in 0:01');
  await expect(button('Collect and equip vest')).toHaveCount(0);
  await close(page).tap();
  await route('pumpworks-exit');
  await button('Return to Willow meadow').tap();
  await room('square');
  await page.reload();
  await room('square');
  expect((await read(page))!.state.forge?.readyAt).toBe(now+FORGE_ORDER_MS);
  await page.clock.setFixedTime(now+FORGE_ORDER_MS);
  await button('Journal').tap();
  await expect(page.locator('[data-forge-journal]')).toContainText('Ready to collect.');
  await button('Walk to the forge').tap();
  await room('pumpworks');
  await expect(button('Collect and equip vest')).toBeInViewport({ratio:1,timeout:18000});
  await button('Collect and equip vest').tap();
  await expect(offer).toContainText('Riveted vest collected and equipped.');
  await expect(button('Start riveted vest')).toHaveCount(0);
  await close(page).tap();
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-poses');
  await expect(page.locator('.pump-armor')).toHaveText('Armor 1');
  await button('Bag').tap();
  await bagPocket(page,'equipment').tap();
  const padded=page.locator('[data-pump-bag=vest]'),riveted=page.locator('[data-pump-bag=riveted]');
  await inspectBagItem(page,'Padded vest',true);
  await page.getByRole('combobox',{name:'Padded vest finish'}).selectOption('blackberry');
  await expect(padded.locator('img')).toHaveAttribute('src','/art/pumpworks/padded-vest-blackberry.svg');
  expect((await read(page))!.state.armorFinishes).toBeUndefined();
  await button('Save padded vest finish').tap();
  await expect(padded).toContainText('Armor finish saved.');
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-poses');
  await inspectBagItem(page,'Riveted vest',true);
  await page.getByRole('combobox',{name:'Riveted vest finish'}).selectOption('dusk');
  await button('Save riveted vest finish').tap();
  await expect(riveted).toContainText('Armor finish saved.');
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-dusk-poses');
  const armorFrame=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.fieldArmorFrame);
  await expect.poll(armorFrame).toMatchObject({width:64});
  expect(String((await armorFrame())?.name)).toMatch(/^[0-3]$/);
  await inspectBagItem(page,'Trail kerchief',true);
  await page.getByLabel('Kerchief color').selectOption('fern');
  await page.getByLabel('Kerchief tie').selectOption('wrap');
  await button('Save kerchief').tap();
  const outfit=page.locator('[data-field-kerchief] .outfit-preview');
  await expect(outfit.locator('[data-outfit-layer=armor]')).toHaveAttribute('href','/art/pumpworks/riveted-vest-dusk-poses.svg');
  await expect(outfit).toHaveAttribute('data-tie','wrap');
  await outfit.scrollIntoViewIfNeeded();
  await page.screenshot({path:output+'/vest-finish-outfit-short200.png'});
  await inspectBagItem(page,'Padded vest',true);
  await button('Equip padded vest').tap();
  await expect.poll(artwork).toBe('pumpworks-padded-vest-blackberry-poses');
  await inspectBagItem(page,'Riveted vest',true);
  await button('Equip riveted vest').tap();
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-dusk-poses');
  await close(page).tap();
  await expect(page.locator('.pump-armor')).toHaveText('Armor 1');
  await route('pumpworks-exit');
  await button('Return to Willow meadow').tap();
  await room('square');
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-dusk-poses');
  await page.reload();
  await room('square');
  await expect.poll(artwork).toBe('pumpworks-riveted-vest-dusk-poses');
  const state=(await read(page))!.state;
  expect(state).toMatchObject({vest:'packed',forge:{phase:'equipped',startedAt:now,readyAt:now+FORGE_ORDER_MS},armorFinishes:{padded:'blackberry',riveted:'dusk'},kerchief:'fern',kerchiefTie:'wrap'});
  expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(holdings);
 }finally{await context.close();}
});

test('Forge readiness lights Journal and updates its open entry without moving or settling inventory',async({page})=>{
 const now=Date.UTC(2026,10,25,18,30),readyAt=now+1750;
 await page.clock.setFixedTime(now);
 await page.addInitScript(({startedAt,readyAt})=>{
  if(localStorage.getItem('ih2:pumpworks:v1'))return;
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:6.3,y:5.85}}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:2,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:null,recovering:false,cleared:false,reported:false,forge:{phase:'working',startedAt,readyAt},
  }));
 },{startedAt:readyAt-FORGE_ORDER_MS,readyAt});
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const mark=page.locator('#journal-ready-mark');
 const journal=page.locator('[data-forge-journal]');
 const storage=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
 const before=await storage();
 await expect(mark).toBeHidden();
 await button('Journal').click();
 const status=journal.getByRole('status');
 const localDeadline=await page.evaluate(at=>new Intl.DateTimeFormat(undefined,{
  month:'short',day:'numeric',hour:'numeric',minute:'2-digit',
 }).format(at),readyAt);
 await expect(status).toHaveText('Ready '+localDeadline+'.');
 await expect(status.locator('time')).toHaveAttribute('datetime',new Date(readyAt).toISOString());
 await page.clock.setFixedTime(readyAt-1);
 await expect(status).toHaveText('Ready '+localDeadline+'.');
 await expect(mark).toBeHidden();
 await page.clock.setFixedTime(readyAt);
 await expect(journal.getByRole('status')).toHaveText('Ready to collect.');
 await expect(mark).toBeVisible();
 expect(await storage()).toBe(before);
 await button('Walk to the forge').click();
 await button('Collect and equip vest').click();
 await expect(mark).toBeHidden();
 await close(page).click();
 await button('Journal').click();
 await expect(journal).toHaveCount(0);
});

test('Condition marks distinguish a worn vest and clear after an actual loan exchange',async({browser},info)=>{
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const worn=await phone.newPage(),broken=await desktop.newPage();
 const game=process.env.IH2_WEAR_TEST_GAME_URL??'http://127.0.0.1:4208';
 const errors:string[]=[];
 const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const mark=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.fieldArmorWearArt);
 async function join(page:Page,resident:string){
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await action(page,resident).click();
  await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
 }
 try{
  await join(worn,'Thread');
  await expect.poll(()=>mark(worn)).toMatch(/^Worn:/);
  await expect(worn.locator('#pump-controls .pump-condition')).toContainText('Worn');
  await worn.screenshot({path:info.outputPath('phone-worn-vest.png')});
  await action(worn,'Bag').tap();
  await bagPocket(worn,'equipment').tap();
  await expect(worn.locator('[data-pump-bag=vest]')).toContainText('Cushions one more hit.');
  await inspectBagItem(worn,'Padded vest',true);
  const doll=worn.getByRole('img',{name:'Your equipped outfit'});
  await expect(doll.locator('[data-outfit-layer=armor]')).toBeVisible();
  await action(worn,'Pack padded vest').tap();
  await expect(doll.locator('[data-outfit-layer=armor]')).toBeHidden();
  await expect(worn.locator('[data-pump-bag=vest]')).toContainText('Packed');
  await close(worn).tap();
  await expect.poll(()=>mark(worn)).toBeNull();

  await join(broken,'Snap');
  await expect.poll(()=>mark(broken)).toMatch(/^Broken:/);
  await expect(broken.locator('#pump-controls .pump-condition')).toHaveText('Vest broken');
  await broken.screenshot({path:info.outputPath('desktop-broken-vest.png')});
  await action(broken,'Bag').click();
  await bagPocket(broken,'equipment').click();
  await inspectBagItem(broken,'Padded vest');
  const exchangeRoute=action(broken,'Open survey locker');
  await expect(exchangeRoute).toBeInViewport();
  await expect(broken.locator('[data-pump-bag=vest]')).toContainText('Free exchange');
  await exchangeRoute.press('Enter');
  await expect(broken.locator('#pump-controls .pump-condition')).toHaveText('Vest broken');
  await action(broken,'Exchange broken loan vest').click();
  await expect(broken.getByRole('dialog')).toContainText('Loan vest exchanged.');
  await close(broken).click();
  await expect.poll(()=>mark(broken)).toBeNull();
  await expect(broken.locator('#pump-controls .pump-condition')).toHaveText('Vest 24/24');
  await broken.screenshot({path:info.outputPath('desktop-restored-vest.png')});
  expect(errors).toEqual([]);
 }finally{
  await phone.close();
  await desktop.close();
 }
});

test('A worn riveted vest leads from the Bag to an explicit forge repair',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const game=process.env.IH2_WEAR_TEST_GAME_URL??'http://127.0.0.1:4208';
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const repairs:string[]=[];
 page.on('request',request=>{
  if(request.method()==='POST'&&request.url().endsWith('/api/town/field')&&request.postData()?.includes('repair-riveted'))
   repairs.push(request.postDataJSON().id);
 });
 try{
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Mend').tap();
  await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
  await expect(page.locator('#pump-controls .pump-condition')).toHaveText('Vest 20/100 · Worn');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await button('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await inspectBagItem(page,'Riveted vest',true);
  const route=button('Walk to the Dry-side forge');
  const crafted=page.locator('[data-pump-bag=riveted] [data-quality=uncommon]');
  await expect(crafted).toContainText('Uncommon');
  await expect(crafted).toContainText('Crafted at the Dry-side forge');
  await expect(page.locator('[data-pump-bag=riveted]')).toContainText('Forge repair gives 80/80 for 1 Scrap.');
  await route.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-gear-service.png')});
  await route.tap();
  const repair=button('Repair to 80/80 · 1 Scrap');
  await expect(repair).toBeVisible({timeout:15000});
  expect(repairs).toEqual([]);
  await expect(page.locator('#pump-controls .pump-condition')).toHaveText('Vest 20/100 · Worn');
  await repair.tap();
  await expect(page.getByRole('dialog')).toContainText('Vest repaired to 80/80.');
  expect(repairs).toHaveLength(1);
  await close(page).tap();
  await expect(page.locator('#pump-controls .pump-condition')).toHaveText('Vest 80/80');
  await page.reload();
  await expect(page.locator('#pump-controls .pump-condition')).toHaveText('Vest 80/80');
 } finally {await context.close();}
});

test('The Equipment Bag compares learned counter, reach and Dexterity on a phone',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const game=process.env.IH2_WEAPON_STATS_TEST_GAME_URL??'http://127.0.0.1:4208';
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 const action=(name:string)=>page.getByRole('button',{name,exact:true});
 const first=page.locator('[data-pump-bag=rod]');
 const blade=page.locator('[data-pump-bag=blade]');
 const values=(card:typeof first)=>card.locator('.weapon-facts dd strong');
 try{
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await action('Tilly').tap();
  await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
  await expect.poll(async()=>(await read(page))?.state?.training?.dexterity).toBe(2);
  await action('Bag').tap();
  await bagPocket(page,'equipment').tap();
  const sheet=page.locator('.bag-paper-stats');
  const stats=sheet.locator('dl');
  const outfit=page.getByRole('img',{name:'Your equipped outfit'});
  await expect(outfit).toBeVisible();
  await expect(outfit.locator('[data-outfit-layer=weapon]')).toHaveAttribute('href','/art/pumpworks/sounding-rod.svg');
  await sheet.locator(':scope > summary').tap();
  await expect(stats.locator('dt')).toHaveText(['Health','Armor','Base damage','Strength','Dexterity','Intelligence','Counter damage','Reach','Attack recovery']);
  await expect(stats.locator('dd')).toHaveText(['8/8','0','1','0','2','0','5','1.95 tiles','0.41 s']);
  await expect(sheet.locator('.equipped-practice')).toContainText('Sounding rod · Rodwork rank');
  const skills=sheet.locator('.skill-history');
  await skills.locator('summary').tap();
  await expect(skills.locator('li strong').filter({hasText:'Rodwork'})).toContainText('Equipped');
  await skills.locator('summary').tap();
  await sheet.locator(':scope > summary').scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-character-sheet.png')});
  await sheet.locator(':scope > summary').tap();
  await inspectBagItem(page,'Sounding rod',true);
  await expect(first.locator('.weapon-facts dt')).toHaveText(['Damage','Counter damage','Reach','Attack recovery']);
  await expect(values(first)).toHaveText(['1','5','1.95 tiles','0.41 s']);
  await expect(values(page.locator('[data-pump-bag=bow]'))).toHaveText(['1','4','3.6 tiles','0.74 s']);
  const staff=page.locator('[data-pump-bag=staff]');
  await expect(staff.locator('.weapon-facts dt')).toHaveText(['Damage','Counter damage Lower','Reach Farther','Attack recovery Slower','Ward']);
  await expect(values(staff)).toHaveText(['1','2','2.65 tiles','0.7 s','1 Mana · 2.2 s · blocks up to 1 damage from the next hit']);
  await expect(values(blade)).toHaveText(['2','3','1.35 tiles','0.36 s']);
  await first.locator('.weapon-facts').scrollIntoViewIfNeeded();
  await expect(first.locator('.weapon-facts')).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('phone-weapon-stats.png')});

  await page.setViewportSize({width:1440,height:900});
  await inspectBagItem(page,'Clearing blade',true);
  await blade.locator('.weapon-facts').scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('desktop-weapon-stats.png')});
  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  const equip=action('Equip clearing blade');
  await equip.scrollIntoViewIfNeeded();
  await expect(equip).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('short-weapon-equip.png')});
  await equip.press('Enter');
  await expect(action('Pack clearing blade')).toBeVisible();
  await expect(outfit.locator('[data-outfit-layer=weapon]')).toHaveAttribute('href','/art/pumpworks/clearing-blade.svg');
  await expect(stats.locator('dd')).toHaveText(['8/8','0','2','0','2','0','3','1.35 tiles','0.36 s']);
  await expect(values(blade)).toHaveText(['2','3','1.35 tiles','0.36 s']);
  await inspectBagItem(page,'Sounding rod',true);
  await expect(action('Equip sounding rod')).toBeVisible();
  const training=action('Open field training');
  await training.scrollIntoViewIfNeeded();
  await training.press('Enter');
  await expect(page.getByRole('heading',{name:'Training',exact:true})).toBeFocused();
  const planner=page.locator('.training-planner');
  await planner.locator('summary').tap();
  const original=(await read(page))?.state;
  await planner.getByRole('combobox').selectOption({label:'Strength 2'});
  await expect(planner).toContainText('Max Health 8 → 10');
  await expect(planner).toContainText('Return Dexterity point');
  expect((await read(page))?.state).toEqual(original);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('Muted reduced-motion Pumpworks distinguishes a short swing, shell, guard, counter and follow-up',async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:360,height:640});
 await page.addInitScript(()=>{
  const close=sessionStorage.getItem('near-hopper')==='1';
  const position=close?{x:15,y:9}:{x:13,y:6};
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
  }));
 });
 const pose=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.hopperPose);
 const impact=async(kind:FieldImpact['kind'])=>{
  await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[16]}).toBe(kind);
  await page.screenshot({path:info.outputPath(kind+'.png')});
 };
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('chase');
 await page.keyboard.press('Space');
 await impact('miss');
 expect(await pose()).toBe(0);
 expect((await read(page))?.combat.enemyHealth).toBe(9);
 await page.evaluate(()=>sessionStorage.setItem('near-hopper','1'));
 await page.reload();
 await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('windup');
 await page.keyboard.press('Space');
 await page.keyboard.press('Shift');
 await impact('shell');
 expect(await pose()).toBe(1);
 expect((await read(page))?.combat.enemyHealth).toBe(9);
 await impact('blocked');
 expect((await read(page))?.state.health).toBe(7);
 await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('recover');
 await expect.poll(pose,{intervals:[16]}).toBe(2);
 await page.screenshot({path:info.outputPath('open.png')});
 await page.keyboard.press('Space');
 await impact('counter');
 expect((await read(page))?.combat.enemyHealth).toBe(5);
 await expect.poll(async()=>(await read(page))?.combat.hopper.strikeCooldown,{intervals:[16]}).toBe(0);
 await page.keyboard.press('Space');
 await impact('strike');
 expect((await read(page))?.combat.enemyHealth).toBe(4);
});

for(const [width,height] of [[1280,800],[320,640],[390,844],[667,375],[844,390]]){
 test('Sluice Step dodges a marked lunge into a counter · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===320?'reduce':'no-preference'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
     fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
    }));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const step=page.getByRole('button',{name:'Step',exact:true});
   const phase=async()=>(await read(page))?.combat.hopper.phase;
   let before:Point|undefined;
   await expect.poll(async()=>{
    const sample=await read(page);
    before=sample?.position;
    return sample?.combat.hopper.phase;
   },{intervals:[16]}).toBe('windup');
   if(width>=1000)await page.keyboard.press('q');
   else await step.tap();
   // Start watching for Queue hit as soon as the step lands. Previously
   // the full-page screenshot could finish after the prompt had gone.
   const counter=async()=>{
    if(width===1280||width===390){
     await page.waitForFunction(()=>document.querySelector('#pump-controls .pump-control-status')?.textContent==='Queue hit');
     if(width===1280)await page.keyboard.press('Space');
     else await page.getByRole('button',{name:'Strike',exact:true}).tap();
    }else{
     await expect.poll(phase,{intervals:[16]}).toBe('recover');
     await page.getByRole('button',{name:'Strike',exact:true}).click();
    }
   };
   const checkStep=async()=>{
    await expect(step).toBeDisabled();
    const bounds=await step.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
    expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width);
    expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(height);
   };
   const distance=async()=>{
    await expect.poll(async()=>{
     const end=(await read(page))!.position;
     return Math.hypot(end.x-before!.x,end.y-before!.y);
    },{intervals:[20]}).toBeCloseTo(1.26,2);
    await page.screenshot({path:info.outputPath('clear-'+width+'.png')});
   };
   await Promise.all([counter(),checkStep(),distance()]);
   expect((await read(page))!.state.health).toBe(8);
   await expect.poll(async()=>(await read(page))?.state.fight?.health).toBe(5);
   await expect(step).toBeEnabled();
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const width of [320,1280]){
 test('Dry Socks Society stamps a clean rematch and keeps it in Journal · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:width===320?640:800},hasTouch:width===320});
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:22,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',weaponPractice:{rod:10},
     fight:null,recovering:false,cleared:false,reported:true,rematch:true,
    }));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const phase=async()=>(await read(page))?.combat.hopper.phase;
   const press=async(name:string)=>{
    const button=page.getByRole('button',{name,exact:true});
    if(width===320)await button.tap();else await button.click();
   };
   for(const health of [5,0]){
    await expect.poll(phase,{intervals:[16]}).toBe('windup');
    await press('Step');
    await expect.poll(phase,{intervals:[16]}).toBe('recover');
    await press('Strike');
    await expect.poll(async()=>(await read(page))?.state.fight?.health??0).toBe(health);
   }
   expect((await read(page))!.state.drySocks).toEqual(['rod']);
   await press('Journal');
   await page.locator('[data-pump-journal] .dry-socks summary').click();
   const report=page.getByLabel('Last rematch this visit');
   await expect(report).toContainText('Stamp earned');
   await expect(report).toContainText('2 counters · 0 contacts');
   await report.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('recap-'+width+'.png')});
   await page.reload();
   await expect(report).toHaveCount(0);
   await press('Journal');
   const card=page.locator('[data-pump-journal] .dry-socks');
   await card.locator('summary').click();
   await expect(card).toContainText('Dry Socks Society · 1/4');
   await expect(card.locator('[data-stamped=true]')).toContainText('Sounding rod');
   await expect(card.locator('li')).toHaveCount(4);
   await card.scrollIntoViewIfNeeded();
   expect(await card.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   await page.screenshot({path:info.outputPath('stamps-'+width+'.png')});
   await press('Preview The last dry pair');
   await expect(page.getByLabel('Choose a workshop print')).toHaveValue('dry-socks');
   const preview=page.locator('.workshop-print-preview');
   await expect(preview).toHaveAttribute('src','/art/pumpworks/dry-socks.svg');
   await preview.evaluate((img:HTMLImageElement)=>img.decode());
   await preview.screenshot({path:info.outputPath('dry-pair-'+width+'.png')});
   expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBeNull();
   await press('Display print');
   await expect(page.getByText('On display · The last dry pair')).toBeVisible();
   await press('See it in the workshop');
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop',{timeout:60000});
   const onWall=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual?.workshopPrint);
   await expect.poll(onWall).toBe('dry-socks');
   await page.screenshot({path:info.outputPath('display-'+width+'.png')});
   await page.reload();
   await expect.poll(onWall).toBe('dry-socks');
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]] as const){
 test('Field milestones · inspect ranks and display the equipped honor at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:50,health:8,rod:'equipped',bow:'packed',oatcake:'packed',satchel:'carried',
     weaponPractice:{rod:38,bow:9},fight:null,recovering:false,cleared:true,reported:true,rematch:false,
    }));
   });
   await page.goto('/');
   const snapshot=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   const before=await snapshot();
   await page.locator('#bag').click();
   await bagPocket(page,'equipment').click();
   const honor=page.locator('.field-honor');
   await page.getByRole('button',{name:'Enlarge equipped portrait'}).click();
   await expect(honor).toBeVisible();
   await expect(honor).toContainText('Inspector of suspicious puddles');
   await honor.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('honor-'+width+'.png')});
   await page.getByRole('button',{name:'Shrink equipped portrait'}).click();
   await page.locator('.bag-paper-stats > summary').click();
   await page.locator('.skill-history summary').click();
   const rank=page.getByRole('button',{name:'Archery rank 2 preview',exact:true});
   await expect(rank).toHaveAttribute('aria-pressed','true');
   const row=page.locator('.field-milestones').filter({has:rank});
   await expect(row).toContainText('1 Hopper counter from here.');
   const next=row.getByRole('button',{name:'Archery rank 3 preview'});
   if(width<1000)await next.tap();else await next.press('Enter');
   await expect(row).toContainText('3.75 tiles');
   await expect(row).toContainText('7 Hopper counters');
   await row.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('skills-'+width+'.png')});
   if(width===320)await page.addStyleTag({content:'html{font-size:200%!important}'});
   expect(await row.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   expect(await snapshot()).toEqual(before);
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]] as const){
 test('Fitting mirror keeps one confirmed outfit through a gear change at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:50,health:8,rod:'equipped',bow:'packed',oatcake:'packed',satchel:'carried',
     weaponPractice:{rod:38,bow:9},fight:null,recovering:false,cleared:true,reported:true,rematch:false,
    }));
   });
   await page.goto('/');
   const button=(name:string)=>page.getByRole('button',{name,exact:true});
   const snapshot=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   const before=await snapshot();
   await page.locator('#bag').click();
   await bagPocket(page,'equipment').click();
   await button('Enlarge equipped portrait').click();
   await button('Keep outfit to compare').click();
   const mirror=page.locator('.fitting-mirror');
   await expect(mirror.locator('svg')).toHaveCount(2);
   await expect(mirror).toContainText('Same field stats');
   expect(await snapshot()).toBe(before);
   await button('Shrink equipped portrait').click();
   await inspectBagItem(page,'Field bow',width<1000);
   await button('Equip field bow').click();
   await button('Enlarge equipped portrait').click();
   await expect(mirror).toContainText('Sounding rod → Field bow');
   await expect(mirror.locator('[data-direction=gain]')).toContainText('farther');
   await expect(mirror.locator('[data-direction=cost]').filter({hasText:'slower'})).toHaveCount(1);
   expect(await mirror.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   const equipped=await snapshot();
   await mirror.locator('.fitting-pair').scrollIntoViewIfNeeded();
   const frames=mirror.locator('.fitting-pair div > svg');
   await expect(frames).toHaveCount(2);
   expect(await frames.evaluateAll(poses=>poses.every(el=>{
    const box=el.getBoundingClientRect(),view=(el as SVGSVGElement).viewBox.baseVal;
    return box.height>0&&box.width>0&&box.width<=box.height*view.width/view.height+1;
   }))).toBe(true);
   await page.screenshot({path:info.outputPath('mirror-'+width+'.png')});
   await button('Clear comparison').click();
   await expect(button('Keep outfit to compare')).toBeFocused();
   expect(await snapshot()).toBe(equipped);
  }finally{await page.close();}
 });
}

for(const width of [320,667,1280]){
 test('Overtime pairs the rush and splash before each counter · '+width,async({browser},info)=>{
  test.setTimeout(40000);
  const touch=width!==1280;
  const page=await browser.newPage({viewport:{width,height:width===667?375:width===320?640:800},hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
  const errors:string[]=[];
  page.on('pageerror',err=>errors.push(err.message));
  const press=async(name:string)=>{
   const b=page.getByRole('button',{name,exact:true});
   if(touch)await b.tap();else await b.click();
  };
  const tap=(p:Point)=>aimAt(page,p,touch);
  const capture=async(name:string)=>page.screenshot({path:info.outputPath('shift-'+name+'-'+width+'.png')});
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:4.7,y:5.1}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:22,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',weaponPractice:{rod:10},
     fight:null,recovering:false,cleared:true,reported:true,rematch:false,
    }));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await page.locator('#interact').click();
   await press('Take the overtime shift');
   await expect(page.getByRole('button',{name:'Clock out of overtime'})).toBeVisible();
   await press('Clock out of overtime');
   await press('Take the overtime shift');
   await close(page).click();
   await press('Places');
   await page.locator('[data-destination=pumpworks-hopper]').click();
   const phase=async()=>{
    const h=(await read(page))?.combat.hopper;
    return h?.phase+'/'+h?.pattern;
   };
   for(const health of [5,0]){
    await expect.poll(phase,{intervals:[16],timeout:14000}).toBe('windup/lunge');
    await press('Step');
    await expect(page.getByRole('button',{name:'Strike',exact:true})).toBeDisabled();
    await expect.poll(phase,{intervals:[16]}).toBe('windup/splash');
    await expect(page.locator('#feedback')).not.toContainText('walk stopped before');
    const wave=(await read(page))!;
    const out=splashExit(wave.combat.hopper,wave.position)!;
    expect(out).toBeTruthy();
    await Promise.all([health&&capture('escape'),tap(out)]);
    await expect.poll(phase,{intervals:[16]}).toBe('recover/splash');
    const dry=(await read(page))!;
    expect(dry.state.health).toBe(8);
    const back=splashReturn(dry.combat.hopper,dry.position,'rod')!;
    await Promise.all([health&&capture('return'),tap(back)]);
    await expect(page.locator('#pump-controls')).toContainText('Counter now',{timeout:1000});
    await press('Strike');
    await expect.poll(async()=>(await read(page))?.state.fight?.health??0,{intervals:[20]}).toBe(health);
   }
   expect((await read(page))!.state.shiftAward).toBe('silent');
   expect((await read(page))!.state.drySocks).toBeUndefined();
   await page.reload();
   await press('Journal');
   const card=page.locator('[data-pump-journal] .pump-shift');
   await card.locator('summary').click();
   await press('Ring Silent bell');
   await expect(card).toContainText('noise complaint');
   await card.locator('summary').scrollIntoViewIfNeeded();
   expect(await card.evaluate(c=>c.scrollWidth<=c.clientWidth)).toBe(true);
   await capture('prize');
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const width of [320,667,1280]){
 test('Skim resets Step on clean landing before a second splash · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:width===667?375:width===320?640:800},hasTouch:width<1000,reducedMotion:'reduce'});
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:9,dry:true},recovering:false,cleared:false,
     reported:true,rematch:true,overtime:true}));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const step=page.getByRole('button',{name:'Step',exact:true});
   // Capture the brief disabled frame in the browser. A second trip
   // through the runner can arrive after a clean landing has reset Step.
   await page.waitForFunction(()=>{
    const button=document.querySelector('button[data-skim=now]');
    if(!button?.getClientRects().length||getComputedStyle(button).visibility==='hidden')return false;
    const observer=new MutationObserver(()=>{
     if(button.matches(':disabled')){
      button.setAttribute('data-tested-recovery','yes');
      observer.disconnect();
     }
    });
    observer.observe(button,{attributes:true,attributeFilter:['disabled']});
    return true;
   },null,{timeout:8000});
   if(width===1280)await page.keyboard.press('q');else await step.tap();
   await expect(step).toHaveAttribute('data-tested-recovery','yes');
   await page.locator('[data-skim=ready]').waitFor({timeout:2500});
   await expect(step).toBeEnabled();
   await expect(page.locator('#feedback')).toContainText('Skim');
   const dry=(await read(page))!;
   expect(dry.state.health).toBe(8);
   expect(dry.combat.hopper.pattern).toBe('splash');
   await page.screenshot({path:info.outputPath('skim-'+width+'.png')});
  }finally{await page.close();}
 });
}

import {applyWorkshop,createWorkshop} from '../src/game/live-workshop.ts';
for(const width of [320,667,1280]){
 test('Title office checks deeds and remembers a Bag honor without changing gear at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:width===667?375:width===320?640:800},hasTouch:true});
  try{
   const save=createWorkshop(Date.now()-1000);
   save.stats.plantersCrafted=save.stats.placed=save.stats.crafted=save.skills.making=1;
   save.owned.planter=1;save.stats.planterPlacedAfterCraft=true;
   save.placements['north-west']='planter';
   await page.addInitScript(s=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:50,health:8,rod:'equipped',bow:'packed',oatcake:'packed',satchel:'carried',
     weaponPractice:{rod:38},fight:null,recovering:false,cleared:true,reported:true,rematch:false,shiftAward:'silent',
    }));
   },save);
   await page.goto('/');
   const stored=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   const original=await stored();
   const office=page.locator('.title-office');
   const choose=office.locator('select');
   const open=async()=>{
    await page.locator('#journal').tap();
    await office.locator('summary').tap();
   };
   await open();
   await choose.selectOption('quiet');
   await office.getByRole('button',{name:'Track this title'}).tap();
   await expect(office.locator('summary')).toContainText('The Unsplashed');
   await expect(office.getByRole('button',{name:'Wear this title'})).toBeDisabled();
   await choose.selectOption('inspector');
   await office.getByRole('button',{name:'Wear this title'}).tap();
   await expect(office).toContainText('Title issued');
   await office.scrollIntoViewIfNeeded();
   expect(await office.evaluate(c=>c.scrollWidth<=c.clientWidth)).toBe(true);
   await page.screenshot({path:info.outputPath('title-'+width+'.png')});
   await page.reload();
   await page.locator('#bag').tap();
   await bagPocket(page,'equipment').tap();
   await page.getByRole('button',{name:'Enlarge equipped portrait'}).tap();
   await expect(page.locator('.field-honor')).toContainText('Damp Inspector');
   await close(page).click();
   await open();
   await office.getByRole('button',{name:'Use equipment honor'}).tap();
   await close(page).click();
   await page.locator('#bag').tap();
   await bagPocket(page,'equipment').tap();
   await expect(page.locator('.field-honor')).toContainText('Inspector of suspicious puddles');
   expect(await stored()).toEqual(original);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]] as const){
 test('Gear checklist remembers packed and extra items after a gear change at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  try{
   await page.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:50,health:8,rod:'equipped',bow:'packed',oatcake:'packed',satchel:'carried',
     weaponPractice:{rod:38,bow:9},fight:null,recovering:false,cleared:true,reported:true,rematch:false,
    }));
   });
   await page.goto('/');
   const button=(name:string)=>page.getByRole('button',{name,exact:true});
   const snapshot=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   const before=await snapshot();
   await page.locator('#bag').click();
   await bagPocket(page,'equipment').click();
   const rack=page.locator('.gear-sets');
   await rack.locator('summary').click();
   await rack.getByLabel('Gear set name').fill('River visit');
   await rack.getByRole('button',{name:'Save worn gear'}).click();
   await expect(rack).toContainText('Perfect fit');
   expect(await snapshot()).toBe(before);
   await rack.locator('summary').click();
   await inspectBagItem(page,'Field bow',width<1000);
   await button('Equip field bow').click();
   await expect.poll(snapshot).not.toBe(before);
   const equipped=await snapshot();
   await page.reload();
   await page.locator('#bag').click();
   await bagPocket(page,'equipment').click();
   await rack.locator('summary').click();
   await expect(rack.getByLabel('Gear set name')).toHaveValue('River visit');
   await expect(rack).toContainText('Extra · Field bow');
   const rod=rack.getByRole('button',{name:/Packed · Sounding rod/});
   await expect(rod).toBeVisible();
   await rod.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('gear-set-'+width+'.png')});
   await rod.click();
   expect(await snapshot()).toBe(equipped);
  }finally{await page.close();}
 });
}

test('Overtime · rejected shortcuts leave a buffered Step intact',async({page})=>{
 // A rod at this distance can legitimately vent the cheek. The bow
 // cannot, so Space and the full-health snack are both rejected.
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'packed',bow:'equipped',
   oatcake:'packed',satchel:'carried',fight:{health:9,dry:true},recovering:false,cleared:false,
   reported:true,rematch:true,overtime:true}));
 });
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 const step=page.locator('button[aria-keyshortcuts=Q][data-skim]:visible');
 // Leave a few frames of headroom. The Step cooldown is wall time,
 // but the rush advances by at most 65 ms per frame on slow devices.
 // Step midway into this lunge, before the late skim can refund it.
 await page.waitForFunction(()=>{
  const m=(window as Window&{__pilot?:Pilot}).__pilot?.pumpworksMotion()?.hopper;
  return m?.phase==='windup'&&m.pattern==='lunge'&&m.elapsed>=.37&&m.elapsed<.62;
 },undefined,{timeout:4000});
 await page.keyboard.press('q');
 await expect(step).toBeDisabled();
 // Send the inputs together on the first eligible splash frame, inside 140 ms.
 await page.waitForFunction(()=>{
  const step=document.querySelector<HTMLButtonElement>('[data-pattern=splash][data-phase=windup] button[aria-keyshortcuts=Q]:enabled');
  if(!step||parseFloat(step.style.getPropertyValue('--step-left'))<=0)return false;
  if(document.querySelector('#pump-controls button[aria-keyshortcuts=Space]:enabled,#pump-controls button[aria-keyshortcuts=F]:enabled'))return false;
  for(const [key,code] of [['q','KeyQ'],[' ','Space'],['f','KeyF']])
   window.dispatchEvent(new KeyboardEvent('keydown',{key,code,bubbles:true}));
  return true;
 },undefined,{timeout:4500});
 await expect.poll(()=>step.evaluate(el=>parseFloat(el.style.getPropertyValue('--step-left'))),{timeout:850,intervals:[16]}).toBeGreaterThan(60);
 expect((await read(page))?.state.oatcake).toBe('packed');
});

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Overstep the lunge and return on the chalk · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:'reduce'});
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false}));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const walk=(point:Point)=>aimAt(page,point,width<1000);
   await page.locator('[data-phase=windup][data-pattern=lunge]').waitFor();
   await walk({x:16.25,y:11.15});
   // Synchronize to the first visible frame. Backoff polling can spend
   // most of a 1.18 s opening waiting to notice that it has begun.
   const cue=(label:string,timeout:number)=>page.waitForFunction(label=>
    [...document.querySelectorAll('.pump-control-status')].some(el=>el.getClientRects().length&&el.textContent===label),
    label,{timeout,polling:'raf'});
   await cue('Strike and close',3000);
   const open=(await read(page))!;
   const spot=lungeReturn(open.combat.hopper,open.position,'rod');
   expect(spot).toBeTruthy();
   const closeAndStrike=async()=>{
    await walk(spot!);
    await cue('Counter now',1200);
    if(width<1000)await page.getByRole('button',{name:'Strike',exact:true}).tap();else await page.keyboard.press('Space');
   };
   await Promise.all([page.screenshot({path:info.outputPath('return-'+width+'.png')}),closeAndStrike()]);
   await expect.poll(async()=>(await read(page))?.combat.enemyHealth,{timeout:900,intervals:[16]}).toBe(5);
   expect((await read(page))?.state.health).toBe(8);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Hopper tells · lunge fins and splash cheeks at '+width,async({browser},info)=>{
  const touch=width<1000;
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:9,dry:true},recovering:false,cleared:false,
     reported:true,rematch:true,overtime:true}));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const capture=async(pattern:string)=>{
    await page.waitForFunction(pattern=>{
     const m=(window as Window&{__pilot?:Pilot}).__pilot?.pumpworksMotion()?.hopper;
     return m?.phase==='windup'&&m.pattern===pattern&&m.elapsed>.55;
    },pattern,{timeout:4500});
    const frame=await page.screenshot({path:info.outputPath(pattern+'-'+width+'.png')});
    return frame.toString('base64');
   };
   const fins=await capture('lunge');
   if(touch)await page.getByRole('button',{name:'Step',exact:true}).tap();else await page.keyboard.press('q');
   const cheeks=await capture('splash');
   expect((await read(page))!.state.health).toBe(8);
   // Decode only after the timed dodge. Check both silhouettes in actual
   // frame pixels, including when WebGL does not preserve its drawing buffer.
   for(const [png,water] of [[fins,false],[cheeks,true]] as const){
    const counts=await page.evaluate(async data=>{
     const image=new Image();
     image.src='data:image/png;base64,'+data;
     await image.decode();
     const canvas=document.createElement('canvas');
     canvas.width=image.width;canvas.height=image.height;
     const ctx=canvas.getContext('2d')!;
     ctx.drawImage(image,0,0);
     const pixels=ctx.getImageData(0,0,image.width,image.height).data;
     let amber=0,mint=0;
     for(let i=0;i<pixels.length;i+=4){
      const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      if(Math.abs(r-247)<5&&Math.abs(g-190)<5&&Math.abs(b-87)<5)amber++;
      if(Math.abs(r-119)<5&&Math.abs(g-199)<5&&Math.abs(b-176)<5)mint++;
     }
     return {amber,mint};
    },png);
    expect(water?counts.mint:counts.amber).toBeGreaterThan(water?55:6);
    expect(water?counts.amber:counts.mint).toBeLessThan(6);
   }
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const [width,marks,bonus] of [[320,10,'+1 counter damage'],[667,20,'+0.15 tiles of reach'],[1280,36,'Professor of Ducking']] as const){
 test('Confirmed skill gains explain the next benefit · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:width===667?375:width===320?640:800},hasTouch:width<1000});
  try{
   const sounded=()=>page.evaluate(()=>(window as any).__rankAudio as number[]);
   await page.addInitScript(marks=>{
    localStorage.setItem('ih2:world-effects','on');
    const heard:number[]=[];
    Object.defineProperty(window,'__rankAudio',{get:()=>heard});
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
     if(this.buffer&&!this.loop)heard.push(this.buffer.length);
     start.apply(this,args);
    };
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:5},weaponPractice:{rod:marks},recovering:false,cleared:false,reported:false,rematch:false}));
   },marks);
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await page.locator('[data-phase=windup][data-pattern=lunge]').waitFor();
   await page.keyboard.press('q');
   await page.locator('[data-counter-ready]').waitFor({timeout:2800});
   await page.keyboard.press('Space');
   await expect(page.locator('#feedback')).toContainText(bonus,{timeout:2000});
   const notes=await sounded();
   expect(notes.filter(n=>n===renderFieldCue('field-rank',AUDIO_RATE).length)).toHaveLength(1);
   expect(notes).toContain(renderFieldCue('counter',AUDIO_RATE).length);
   const earned=(await read(page))!.state;
   expect(earned.weaponPractice?.rod).toBe(marks+2);
   expect(earned.fight?.health??0).toBe(marks===10?1:0);
   await page.screenshot({path:info.outputPath('promotion-'+width+'.png')});
   await page.reload();
   await expect.poll(async()=>(await read(page))?.state.weaponPractice?.rod).toBe(marks+2);
   await expect(page.locator('#feedback')).not.toContainText(bonus);
   expect(await sounded()).not.toContain(renderFieldCue('field-rank',AUDIO_RATE).length);
  }finally{await page.close();}
 });
}

import {veteranWorkshop} from './helpers/trade-mastery.ts';
for(const [width,height] of [[320,640],[667,375],[1280,800]] as const){
 test('Trade mastery honors survive a trip from Skills to the Bag at '+width,async({page},info)=>{
  await page.setViewportSize({width,height});
  const save=veteranWorkshop();
  const result=applyWorkshop(save,{kind:'claim',id:'mastery-finish',expectedRevision:save.revision},save.job!.readyAt);
  expect(result.ok).toBe(true);
  await page.addInitScript(s=>{
   if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
  },result.state);
  await page.goto('/');
  const office=page.locator('.title-office');
  await page.locator('#journal').click();
  await page.getByText('Skills & town progress',{exact:true}).click();
  for(const id of ['gathering','making']){
   await page.locator('[data-discipline="'+id+'"]').getByRole('button',{name:/Review .* title/}).click();
   await expect(office.locator('select')).toHaveValue('master-'+id);
   await expect(office.locator('select')).toBeFocused();
   await office.getByRole('button',{name:'Wear this title',exact:true}).click();
   await expect(office).toContainText('Title issued');
  }
  await page.reload();
  await page.locator('#bag').click();
  await bagPocket(page,'equipment').click();
  await page.getByRole('button',{name:'Enlarge equipped portrait'}).click();
  await expect(page.locator('.field-honor')).toContainText('Reason the Shed Stands');
  await expect(page.locator('.field-honor')).toBeInViewport({ratio:0.99});
  const figure=page.locator('.bag-paper-portrait > svg');
  await expect(figure).toBeInViewport({ratio:0.99});
  const header=await page.locator('#panel .dialog-head').boundingBox();
  expect((await figure.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
  expect(await figure.evaluate(el=>{
   const box=el.getBoundingClientRect();
   return box.width/box.height;
  })).toBeLessThanOrEqual(0.64);
  await page.screenshot({path:info.outputPath('honors-'+width+'.png')});
 });
}

for(const [width,height,marks] of [[320,640,22],[667,375,21],[1280,800,22]] as const){
 test('Earned range at the practice bell · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  try{
   await page.addInitScript(({marks,position})=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:null,weaponPractice:{rod:marks},recovering:false,cleared:false,reported:false,rematch:false}));
   },{marks,position:{x:PRACTICE_BELL.x,y:PRACTICE_BELL.y+1.9}});
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   const ready=marks===22;
   await expect(page.locator('#pump-controls .pump-control-status')).toHaveText(ready?'Extra reach · +0.15':'Practice bell · move closer');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceBandReach)).toBeCloseTo(ready?1.95:1.8);
   const {sign,resident}=await page.evaluate(()=>(window as any).__pilot.metrics().visual.practiceSign);
   expect(sign.x).toBeGreaterThan(resident.x+resident.width);
   const strike=page.getByRole('button',{name:'Strike',exact:true});
   await expect(strike).toBeEnabled({enabled:ready});
   const before=(await read(page))!.state;
   await page.screenshot({path:info.outputPath('range-'+width+'.png')});
   if(ready&&width<1000)await strike.tap();
   else await page.keyboard.press('Space');
   if(ready)await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[20]}).toBe('bell');
   else expect((await read(page))!.combat.impact).toBeNull();
   expect((await read(page))!.state).toEqual(before);
  }finally{await page.close();}
 });
}

for(const [width,height,reduce] of [[320,640,false],[667,375,true],[1280,800,false]] as const){
 test('Hopper flight keeps the shadow on the simulated feet · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'});
  try{
   await page.addInitScript(()=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:15,y:9}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false}));
   });
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await page.locator('[data-phase=windup][data-pattern=lunge]').waitFor();
   await page.keyboard.press('Shift');
   const track=await page.evaluate(()=>new Promise<{lift:number;shade:number;offset:number;pressed:boolean;rebound:boolean}>((resolve,reject)=>{
    const pilot=(window as any).__pilot;
    const start=performance.now();
    const result={lift:0,shade:1,offset:0,pressed:false,rebound:false};
    const sample=()=>{
     const m=pilot.pumpworksMotion().hopper;
     const v=pilot.metrics().visual.hopperFlight;
     if(m.phase==='charge'||m.phase==='recover'){
      result.offset=Math.max(result.offset,Math.hypot(v.floorX-(m.feet.x+.5)*32,v.floorY-(m.feet.y+.5)*32));
      result.lift=Math.max(result.lift,v.lift);
      result.shade=Math.min(result.shade,v.shade);
      if(m.phase==='charge'&&m.contact&&Math.hypot(m.feet.x-15,m.feet.y-9)>.9)result.rebound=true;
      if(m.phase==='recover'&&v.bodyHeight<.99)result.pressed=true;
      if(m.phase==='recover'&&m.elapsed>.2)return resolve(result);
     }
     if(performance.now()-start>5000)return reject(Error('No guarded landing'));
     requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
   }));
   expect(track.offset).toBeLessThan(.01);
   expect(track.rebound).toBe(true);
   expect(track.pressed).toBe(!reduce);
   if(reduce){expect(track.lift).toBe(0);expect(track.shade).toBe(1);}
   else{expect(track.lift).toBeGreaterThan(13);expect(track.shade).toBeLessThan(.75);}
   expect((await read(page))?.state.health).toBe(7);
   await page.screenshot({path:info.outputPath('land-'+width+'.png')});
   await page.keyboard.press('Space');
   await expect.poll(async()=>(await read(page))?.combat.enemyHealth).toBe(5);
  }finally{await page.close();}
 });
}

for(const touch of [true,false])test('Hopper flank interrupt without Step or Brace · '+(touch?'touch':'keyboard'),async({browser},info)=>{
 const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:320,height:640}:{width:1280,height:800},reducedMotion:touch?'reduce':'no-preference'});
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:world-effects','off');
   localStorage.setItem('ih2:local-music','off');
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:16.2,y:9.75}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
    version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
    fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
   }));
  });
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.addStyleTag({content:'.pump-readout,#feedback{visibility:hidden!important}'});
  const point=async(x:number,y:number)=>page.evaluate(({x,y})=>{
   const at=(window as Window&{__pilot:Pilot}).__pilot.screenPoint(x,y);
   const rect=document.querySelector('canvas')!.getBoundingClientRect();
   return {x:at.x+rect.left,y:at.y+rect.top};
  },{x,y});
  await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('windup');
  const side=await point(17.6,8.3);
  if(touch)await page.touchscreen.tap(side.x,side.y);else await page.mouse.click(side.x,side.y);
  await expect(page.locator('#pump-controls .pump-readout')).toContainText('Strike the fin',{timeout:1150});
  // Capture the exchange without charging PNG encoding to the player's reaction window.
  const body=touch?await point(16.2,7.5):null;
  const strike=()=>body?page.touchscreen.tap(body.x,body.y):page.keyboard.press('Space');
  await Promise.all([
   page.screenshot({path:info.outputPath('fin.png')}),
   strike().then(()=>expect.poll(async()=>(await read(page))?.combat.enemyHealth,{intervals:[16],timeout:400}).toBe(5)),
  ]);
  await strike();
  const hit=(await read(page))!;
  expect(hit.combat.hopper).toMatchObject({phase:'recover',counterUsed:true,aim:null});
  expect(hit.combat.enemyHealth).toBe(5);
  expect(hit.state.health).toBe(8);
  expect(hit.walking).toBe(false);
  await page.screenshot({path:info.outputPath('counter.png')});
  await page.reload();
  await expect.poll(async()=>(await read(page))?.state.fight?.health).toBe(5);
 }finally{await page.close();}
});

for(const reduced of [true,false])test('Pump drive restarts and the desk releases the seal once · '+(reduced?'still':'moving'),async({page},info)=>{
 await page.setViewportSize(reduced?{width:320,height:640}:{width:1280,height:800});
 await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
 await page.addInitScript(()=>{
  if(localStorage.getItem('ih2:pumpworks:v1'))return;
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:21.7,y:6.8}}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:4,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:null,recovering:false,cleared:true,reported:false,rematch:false,
  }));
 });
 const drive=()=>page.evaluate(()=>{
  const v=(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual;
  return {ready:v?.pumpSealReady,angle:v?.pumpAngle};
 });
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await expect.poll(async()=>(await drive()).ready).toBe(true);
 await expect(page.locator('#feedback')).toContainText('Inspect the desk');
 await page.screenshot({path:info.outputPath('available.png')});
 const angle=(await drive()).angle;
 if(reduced){
  expect(angle).toBeCloseTo(.35,6);
  await page.waitForTimeout(220);
  expect((await drive()).angle).toBe(angle);
 }else await expect.poll(async()=>(await drive()).angle).not.toBe(angle);
 await page.locator('#interact').click();
 const take=page.getByRole('button',{name:'Take the field seal'});
 await take.click();
 await expect(take).toHaveCount(0);
 await close(page).click();
 await expect.poll(async()=>(await drive()).ready).toBe(false);
 const reported=(await read(page))!.state;
 expect(reported.reported).toBe(true);
 await page.reload();
 await expect.poll(async()=>(await read(page))?.state).toEqual(reported);
 await expect.poll(async()=>(await drive()).angle).toEqual(expect.any(Number));
 expect((await drive()).ready).toBe(false);
 await page.screenshot({path:info.outputPath('claimed.png')});
 await page.locator('#interact').click();
 await expect(page.getByText(/inspection seal is in your Journal/)).toBeVisible();
 await expect(take).toHaveCount(0);
});

for(const width of [320,667,1280])test('Water press sets three rivets on one existing vest · '+width,async({browser},info)=>{
 const touch=width!==1280;
 const page=await browser.newPage({viewport:{width,height:width===320?640:touch?375:800},hasTouch:touch});
 try{
  await page.addInitScript(fromDesk=>{
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:fromDesk?{x:21.7,y:6.8}:{x:6.3,y:5.85}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
    version:1,revision:5,health:8,rod:'equipped',vest:'equipped',oatcake:'packed',satchel:'carried',
    fight:null,recovering:false,cleared:true,reported:!fromDesk,rematch:false,
   }));
  },width===320);
  const press=async(name:string)=>{
   const b=page.getByRole('button',{name,exact:true});
   if(touch)await b.tap({timeout:3500});else await b.press('Enter',{timeout:3500});
  };
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.locator('#interact').click();
  if(width===320){
   await press('Take the field seal');
   await press('Walk to the Dry-side forge');
   await expect(page.locator('[data-pumpworks=forge]')).toBeVisible({timeout:16000});
   const feet=(await read(page))!.position;
   expect(Math.hypot(feet.x-6.3,feet.y-5.85)).toBeLessThanOrEqual(1.25);
  }
  await press('Start riveted vest');
  const box=page.locator('.water-press');
  const valve=box.getByRole('slider');
  const strike=box.getByRole('button');
  await expect(strike).toBeDisabled();
  const working=(await read(page))!.state;
  await close(page).click();
  await page.reload();
  if(width===320){
   await press('Journal');
   await press('Walk to the forge');
  }else await page.locator('#interact').click();
  await expect(valve).toBeVisible();
  expect((await read(page))!.state).toEqual(working);
  for(const level of [2,5,3]){
   await valve.scrollIntoViewIfNeeded();
   const bounds=(await valve.boundingBox())!;
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   if(touch)await page.touchscreen.tap(bounds.x+8+(bounds.width-16)*(level-1)/5,bounds.y+bounds.height/2);
   else {
    await valve.press('Home');
    for(let i=1;i<level;i++)await valve.press('ArrowRight');
   }
   await expect(strike).toBeEnabled({timeout:1000});
   if(level===5)await page.screenshot({path:info.outputPath('press.png')});
   expect((await read(page))!.state).toEqual(working);
   if(touch)await strike.tap();else await strike.press('Enter');
  }
  await expect(box).toHaveCount(0);
  await expect(page.locator('[data-pumpworks=forge]')).toContainText('Smithing · Rank 1');
  await close(page).click();
  const finished=(await read(page))!.state;
  expect(finished).toMatchObject({forge:{phase:'equipped',waterDriven:true},vest:'packed',revision:working.revision+1});
  await page.reload();
  await expect.poll(async()=>(await read(page))?.state).toEqual(finished);
  await expect.poll(()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual?.fieldArmorArt)).toBe('pumpworks-riveted-vest-poses');
  await page.screenshot({path:info.outputPath('worn.png')});
 }finally{await page.close();}
});

for(const [width,die] of [[320,'fox'],[667,'owl'],[1280,'snail']] as const)test('Stamp one earned '+die+' on brass · '+width,async({browser},info)=>{
 const page=await browser.newPage({viewport:{width,height:width===320?640:width===667?375:800},hasTouch:width!==1280});
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const click=async(name:string)=>{
  if(width===1280)await button(name).press('Enter',{timeout:4500});
  else await button(name).tap({timeout:4500});
 };
 const badge=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.engraved);
 try{
  await page.addInitScript(id=>{
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:6.3,y:5.85}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:7,health:8,rod:'equipped',vest:'packed',
    forge:{startedAt:1000,readyAt:1801000,phase:'equipped'},oatcake:'packed',satchel:'carried',fight:null,recovering:false,cleared:true,reported:true,rematch:false}));
   for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
   for(const mark of ['won','print'])localStorage.setItem('ih2:solo:briar:v1:'+mark,'1');
   localStorage.setItem('ih2:solo:leaf-binding:v1','bound');
   localStorage.setItem('ih2:solo:field-sketches:v1',JSON.stringify({active:null,pages:[id]}));
  },die);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.locator('#interact').click();
  await click('Start brass plate');
  const box=page.locator('.die-bench');
  await expect(button('Stamp brass')).toBeDisabled();
  await box.scrollIntoViewIfNeeded();
  const before=(await read(page))!.state;
  for(let i=0;i<(die==='fox'?2:3);i++)await click(die==='owl'?'Turn right':'Turn left');
  await expect(button('Stamp brass')).toBeEnabled();
  expect((await read(page))!.state).toEqual(before);
  await page.screenshot({path:info.outputPath('bench.png')});
  await click('Stamp brass');
  await expect(page.locator('[data-pumpworks=forge]')).toContainText('Smithing · Rank 2');
  await expect(button('Stamp brass')).toBeDisabled();
  await close(page).click();
  await expect.poll(badge).toBe('brass-die-'+die);
  await page.screenshot({path:info.outputPath('worn.png')});
  const finished=(await read(page))!.state;
  expect(finished).toMatchObject({stamp:{die},armorFinishes:{riveted:'brass'},revision:before.revision+1});
  await page.reload();await expect.poll(badge).toBe('brass-die-'+die);
  expect((await read(page))!.state).toEqual(finished);
  await click('Bag');await bagPocket(page,'equipment').click();
  const portrait=page.getByRole('img',{name:'Your equipped outfit'});
  await expect(portrait.locator('[data-outfit-layer=engraving]')).toHaveAttribute('data-die',die);
  await expect(page.locator('.bag-gear-tile .die-mark')).toHaveAttribute('data-die',die);
  await portrait.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('portrait.png')});
  // Isolate the recognition check from travel. Only change the saved feet.
  await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:32,y:25}})));
  await page.reload();
  await expect.poll(badge).toBe('brass-die-'+die);
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('caretaker');
  await page.locator('#interact').click();
  await expect(page.locator('.inkwood-news')).toContainText({fox:'brass paw',snail:'brass spiral',owl:'brass feather'}[die]);
  expect((await read(page))!.state).toEqual(finished);
  await page.screenshot({path:info.outputPath('jun.png')});
 }finally{await page.close();}
});

for(const [width,side] of [[360,1],[667,-1],[1280,1]] as const){
 test('Overtime · turn a clean sidestep into a cheek interrupt and one counter · '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height:width===667?375:800},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
  try{
   await p.addInitScript(()=>{
    if(localStorage.getItem('ih2:pumpworks:v1'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:16.2,y:10.4}}));
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:22,health:8,rod:'equipped',
     oatcake:'packed',satchel:'carried',fight:{health:9,dry:true},recovering:false,cleared:false,
     reported:true,rematch:true,overtime:true}));
   });
   const touch=(x:number,y:number)=>aimAt(p,{x,y},true);
   await p.goto('/');
   await p.waitForFunction(()=>(window as any).__pilot?.pumpworksMotion()?.hopper?.phase==='windup');
   await touch(16.2+side*1.42,10.4);
   await p.waitForFunction(()=>document.querySelector('#pump-controls .pump-control-status')?.textContent==='Pop the cheek',null,{timeout:4000});
   await expect(p.getByText(/Strike the gold cheek or run clear/)).toBeVisible();
   const interrupt=async()=>{
    if(width===1280)await p.keyboard.press('Space');else await touch(16.2+side,10.4-.72);
    await p.waitForFunction(side=>(window as any).__pilot.pumpworksMotion().hopper.vented===side,side,{timeout:900});
    return read(p);
   };
   const [,vent]=await Promise.all([p.screenshot({path:info.outputPath('intake.png')}),interrupt()]);
   expect(vent?.combat.hopper.phase).toBe('recover');
   expect(vent?.state.fight?.health).toBe(9);
   expect(vent?.state.health).toBe(8);
   await expect(p.getByText('Splash cancelled. The plumbing objects.',{exact:true})).toBeVisible();
   const counter=async()=>{
    await p.waitForFunction(()=>document.querySelector('#pump-controls .pump-control-status')?.textContent==='Counter now',null,{timeout:1000});
    await touch(16.2,9.54);
   };
   await Promise.all([p.screenshot({path:info.outputPath('pop.png')}),counter()]);
   await expect.poll(async()=>(await read(p))?.state.fight?.health,{timeout:1400}).toBe(5);
   await p.keyboard.press('Space');
   await p.waitForTimeout(540);
   expect((await read(p))?.state.fight?.health).toBe(5);
   expect((await read(p))?.state.health).toBe(8);
   await p.screenshot({path:info.outputPath('counter.png')});
   await p.reload();
   await p.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
   expect((await read(p))?.combat.hopper.vented).toBeUndefined();
  }finally{await p.close();}
 });
}

for(const mode of ['touch','keyboard','cancel','stride','swift'])test('Spring reed before takeoff · '+mode,async({browser},info)=>{
 const touch=mode==='touch'||mode==='stride';
 const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:320,height:640}:{width:1280,height:800},reducedMotion:touch?'reduce':'no-preference'});
 try{
  await page.addInitScript(face=>{
   if(face==='stride'||face==='swift'){
    localStorage.setItem('ih2:solo:loom:v1:shuttle:2','1');
    localStorage.setItem('ih2:solo:briar:v1:comb','1');
    localStorage.setItem('ih2:solo:preserves:v1:wax','cool');
    localStorage.setItem('ih2:solo:loom:v1:waxed-cuff',face+'/worn');
   }
   localStorage.setItem('ih2:world-effects','off');
   localStorage.setItem('ih2:local-music','off');
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:16.2,y:9.75}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
    version:1,revision:1,health:8,rod:'packed',bow:'equipped',oatcake:'packed',satchel:'carried',
    fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
   }));
  },mode);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.addStyleTag({content:'.pump-readout,#feedback{visibility:hidden!important}'});
  const point=async(x:number,y:number)=>page.evaluate(({x,y})=>{
   const at=(window as Window&{__pilot:Pilot}).__pilot.screenPoint(x,y);
   const rect=document.querySelector('canvas')!.getBoundingClientRect();
   return {x:at.x+rect.left,y:at.y+rect.top};
  },{x,y});
  await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('windup');
  const back=await point(16.2,11.15);
  if(touch)await page.touchscreen.tap(back.x,back.y);else await page.mouse.click(back.x,back.y);
  await expect(page.locator('#pump-controls .pump-readout')).toContainText('Snap the reed',{timeout:1200});
  await page.waitForFunction(()=>(window as Window&{__pilot:Pilot}).__pilot.snapshot().walking===false,null,{polling:12,timeout:400});
  const reed=touch?await point(17.15,7.13):null;
  // Swift lasts only 250 ms. Inspect the same draw that satisfied the predicate.
  const shoot=()=>reed?page.touchscreen.tap(reed.x,reed.y):page.keyboard.press('Space');
  const [draw]=await Promise.all([
   page.waitForFunction(()=>{
    const active=(window as Window&{__pilot:Pilot}).__pilot.pumpworksMotion().draw;
    return active?.practice===false?{seconds:active.seconds,radius:active.radius}:null;
   },null,{polling:16,timeout:290}),
   shoot(),
  ]);
  if(mode==='swift')expect(await draw.jsonValue()).toMatchObject({seconds:.25,radius:.18});
  if(mode==='stride'){
   expect(await draw.jsonValue()).toMatchObject({seconds:.38,radius:2.2});
   const side=await point(15.6,11.15);
   await page.touchscreen.tap(side.x,side.y);
  }
  if(mode==='cancel'){
   await page.keyboard.down('ArrowLeft');
   await page.waitForTimeout(190);
   await page.keyboard.up('ArrowLeft');
   await expect.poll(async()=>(await read(page))?.combat.draw).toBeNull();
   await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('recover');
   const missed=(await read(page))!;
   expect(missed.combat.enemyHealth).toBe(9);
   expect(missed.combat.hopper.reedSplit).toBeUndefined();
   expect(missed.combat.hopper.counterUsed).toBe(false);
   expect(missed.state.health).toBe(8);
   return;
  }
  await page.screenshot({path:info.outputPath('draw.png')});
  await expect.poll(async()=>(await read(page))?.combat.enemyHealth,{intervals:[16],timeout:900}).toBe(6);
  const hit=(await read(page))!;
  expect(hit.combat.hopper).toMatchObject({phase:'recover',counterUsed:true,reedSplit:1,aim:null});
  expect(hit.state.health).toBe(8);
  if(mode==='stride')expect(hit.position.x).toBeLessThan(15.8);
  expect(hit.walking).toBe(false);
  await page.screenshot({path:info.outputPath('split.png')});
  await shoot();
  await page.waitForTimeout(250);
  expect((await read(page))!.combat.enemyHealth).toBe(6);
 }finally{await page.close();}
});

test('The practice bell teaches the equipped walking stitch and rings after moving',async({page},info)=>{
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:solo:loom:v1:shuttle:2','1');
  localStorage.setItem('ih2:solo:briar:v1:comb','1');
  localStorage.setItem('ih2:solo:preserves:v1:wax','cool');
  localStorage.setItem('ih2:solo:loom:v1:waxed-cuff','stride/worn');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:4.38,y:7.35}}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:1,health:8,rod:'packed',bow:'equipped',oatcake:'packed',satchel:'carried',
   fight:null,recovering:false,cleared:false,reported:false,rematch:false,
  }));
 });
 await page.goto('/');
 await page.locator('#interact').click();
 await expect(page.locator('#feedback')).toContainText('Move up to 2.2 tiles');
 const at=await page.evaluate(()=>{
  const c=document.querySelector('canvas')!.getBoundingClientRect();
  const p=(window as Window&{__pilot:Pilot}).__pilot.screenPoint(6.3,8.15);
  return {x:p.x+c.left,y:p.y+c.top};
 });
 await page.getByRole('button',{name:'Shoot',exact:true}).click();
 await page.mouse.click(at.x,at.y);
 await expect.poll(async()=>(await read(page))?.position.x,{intervals:[16],timeout:900}).toBeGreaterThan(4.65);
 await expect.poll(async()=>(await read(page))?.combat.impact?.kind,{intervals:[15],timeout:1400}).toBe('bell');
 await page.screenshot({path:info.outputPath('mobile-bell.png')});
});

for(const fighting of [false,true])test('The dry address keeps the far bank after '+(fighting?'the Hopper spots you':'satchel recovery'),async({page},info)=>{
 await page.setViewportSize({width:360,height:740});
 await page.addInitScript(active=>{
  const position=active?{x:15,y:9}:{x:16.6,y:13.8};
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position}));
  localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:active?{health:9}:null,recovering:false,cleared:false,reported:false,rematch:false,
  }));
  for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
 },fighting);
 await page.goto('/');
 await page.locator('#journal').click();
 await page.getByRole('button',{name:'Story · The dry address',exact:true}).click();
 await expect(page.locator('[data-spring=hopper]')).toContainText(fighting?'The fight is paused':'The far bank');
 await expect(page.getByRole('button',{name:'Walk to the practice bell'})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('lead.png')});
 const paused=await read(page);
 await page.waitForTimeout(1700);
 expect((await read(page))!.state.health).toBe(paused!.state.health);
 await page.getByRole('button',{name:fighting?'Resume the fight':'Keep exploring'}).click();
 const active=(await read(page))!;
 expect(active.position.x).toBeGreaterThan(12.35);
 expect(active.walking).toBe(false);
 expect(!!active.state.fight).toBe(fighting);
});

for(const touch of [true,false])test('Rod wind back needs a real closing step · '+(touch?'touch':'keyboard'),async({browser},info)=>{
 const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:360,height:640}:{width:1280,height:800},reducedMotion:touch?'reduce':'no-preference'});
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:world-effects','off');
   localStorage.setItem('ih2:local-music','off');
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:16.2,y:9.75}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
    version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
    fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
   }));
  });
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await page.addStyleTag({content:'.pump-readout,#feedback{visibility:hidden!important}'});
  const point=async(x:number,y:number)=>page.evaluate(({x,y})=>{
   const at=(window as Window&{__pilot:Pilot}).__pilot.screenPoint(x,y);
   const rect=document.querySelector('canvas')!.getBoundingClientRect();
   return {x:at.x+rect.left,y:at.y+rect.top};
  },{x,y});
  await expect.poll(async()=>(await read(page))?.combat.hopper.phase,{intervals:[16]}).toBe('windup');
  const side=await point(17.9,11.25);
  if(touch)await page.touchscreen.tap(side.x,side.y);else await page.mouse.click(side.x,side.y);
  const status=page.locator('#pump-controls .pump-control-status');
  await expect(status).toHaveText('Strike and close',{timeout:2400});
  const back=touch?await point(16.75,10.25):null;
  const strike=page.getByRole('button',{name:'Strike',exact:true});
  // Observe health at the cue, before sending either direction.
  const [cue]=await Promise.all([
   page.waitForFunction(()=>document.querySelector('.pump-control-status')?.textContent==='Move in!'?
    {health:(window as Window&{__pilot:Pilot}).__pilot.pumpworksMotion().enemyHealth}:null,null,{timeout:300}),
   touch?strike.tap():page.keyboard.press('Space'),
  ]);
  if(back)await page.touchscreen.tap(back.x,back.y);
  else await Promise.all([page.keyboard.down('a'),page.keyboard.down('w')]);
  expect(await cue.jsonValue()).toEqual({health:9});
  await expect.poll(async()=>(await read(page))!.combat.enemyHealth,{intervals:[16],timeout:650}).toBe(5);
  if(!touch){await page.keyboard.up('a');await page.keyboard.up('w');}
  const hit=(await read(page))!;
  expect(hit.state.health).toBe(8);
  expect(hit.combat.hopper.counterUsed).toBe(true);
  const swing=hit.combat.sweep!;
  expect(Math.hypot(swing.from.x-swing.to.x,swing.from.y-swing.to.y)).toBeLessThanOrEqual(1.8);
  await page.screenshot({path:info.outputPath('return.png')});
 }finally{await page.close();}
});
