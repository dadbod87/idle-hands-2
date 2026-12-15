import {revealPlace} from './helpers/places.ts';
import {renderFieldCue} from '../src/audio/combat-cues.ts';
import {AUDIO_RATE,renderAccent} from '../src/design/audio-sketch.ts';
import {expect,test,type Page} from '@playwright/test';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,HOLLOW_EXIT,HOLLOW_INKWOOD_FRONT,HOLLOW_START,INKWOOD_BRIAR_PATH,MOSSWARD_POST} from '../src/game/briar-hollow-room.ts';
import {BRIAR_PRINT_AWARD,BRIAR_WIN_AWARD,MOSSWARD_WIN_AWARD} from '../src/game/briar-print.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import type {BriarPracticeView} from '../src/game/briar-practice-protocol.ts';
import type {Point} from '../src/game/world.ts';

type Pilot={
 briarPractice():BriarPracticeView|null;
 briarAtmosphere():{fireflies:boolean;frame:number}|null;
 metrics():{visual:{home:{room:string}}};
 snapshot():{room:string;position:Point;nearby?:string};
 screenPoint(x:number,y:number):Point;
 workshop():{inventory:Record<string,number>;revision:number};
 town():{quest:{awarded:string[]}};
};
declare global {interface Window {__pilot?:Pilot}}
const get=(page:Page)=>page.evaluate(()=>window.__pilot?.briarPractice());
const ambience=(page:Page)=>page.evaluate(()=>window.__pilot?.briarAtmosphere());
const feet=(page:Page)=>page.evaluate(()=>window.__pilot?.snapshot());
const stock=(page:Page)=>page.evaluate(()=>window.__pilot?.workshop());
const played=(page:Page)=>page.evaluate(()=>(window as Window&{__briarAudio?:number[]}).__briarAudio??[]);
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const press=(page:Page,name:string,touch:boolean)=>touch?button(page,name).tap():button(page,name).click();

async function swingCue(owner:Page){
  const opening=await owner.waitForFunction(()=>{
   const state=window.__pilot!.briarPractice();
   if(state?.field.foe.phase!=='opening')return false;
   const swing=document.querySelector<HTMLButtonElement>('#briar-controls button[data-counter]');
   if(!swing||swing.disabled)return false;
   const box=swing.getBoundingClientRect();
   const x=box.left+box.width/2,y=box.top+box.height/2;
   if(!swing.contains(document.elementFromPoint(x,y)))throw Error('Counter is covered');
   return {x,y,health:state.field.health,at:state.serverAt,label:swing.getAttribute('aria-label'),
    phase:document.querySelector('.briar-phase')?.textContent,counter:swing.getAttribute('data-counter')};
  },undefined,{timeout:3800});
  const cue=await opening.jsonValue();
  expect(cue.phase).toBe('Open · hit');
  expect(cue.label).toBe('Swing');
  expect(cue.counter).toBe('');
  return cue;
}
async function counterPair(owner:Page,cue:Point){
  await owner.touchscreen.tap(cue.x,cue.y);
  await expect.poll(async()=>(await get(owner))?.field.foe.health,{intervals:[30]}).toBe(3);
  await owner.waitForTimeout(500);
  await owner.touchscreen.tap(cue.x,cue.y);
}

async function walk(page:Page,to:Point){
 const at=await page.evaluate(({x,y})=>window.__pilot!.screenPoint(x,y),to);
 const canvas=page.locator('canvas'),box=(await canvas.boundingBox())!;
 expect(at.x).toBeGreaterThan(10);expect(at.x).toBeLessThan(box.width-10);
 expect(at.y).toBeGreaterThan(5);expect(at.y).toBeLessThan(box.height-5);
 await canvas.tap({position:at});
}
test('Briar Hollow uses a private practice fight while neighbors keep the safe path',async({browser,browserName},info)=>{
 test.setTimeout(100_000);
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([mobile.newPage(),desktop.newPage()]);
 const errors:string[]=[];
 const fixtureOrigin=process.env.IH2_BRIAR_BROWSER_URL??'http://127.0.0.1:4196';
 if(!['http://127.0.0.1:4196','http://127.0.0.1:4270'].includes(fixtureOrigin))throw Error('Use an isolated Briar browser fixture.');
 const url=fixtureOrigin+'/?town=1&sky-study=1&phase=day&weather=clear';
 try{
  for(const page of [owner,peer]){
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{
    Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});
    const sounds:number[]=[];
    Object.defineProperty(window,'__briarAudio',{get:()=>[...sounds]});
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
      if(!this.loop&&this.buffer)sounds.push(this.buffer.length);
      start.apply(this,args);
    };
   });
  }
  await owner.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
  await Promise.all([owner.goto(url),peer.goto(url.replace('phase=day','phase=night'))]);
  const visit=async(page:Page,touch:boolean,who:string)=>{
   await press(page,who,touch);
   await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
   await expect.poll(async()=>(await feet(page))?.room).toBe('trail');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.briarWreath)).toBe(false);
   await press(page,'Places',touch);
   const road=page.locator('[data-destination='+INKWOOD_BRIAR_PATH.id+']');
   if(touch)await road.tap();else await road.click();
   await press(page,'Enter Briar Hollow',touch);
   await expect.poll(async()=>(await feet(page))?.room).toBe(BRIAR_HOLLOW);
   await expect.poll(()=>get(page)).not.toBeNull();
   await expect.poll(()=>page.evaluate(()=>window.__pilot?.metrics().visual.home.room)).toBe(BRIAR_HOLLOW);
   expect((await feet(page))?.position).toEqual(HOLLOW_START);
  };
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await visit(owner,true,'Briar Rowan');
  await visit(peer,false,'Briar Moss');
  const statusFits=await owner.locator('.briar-phase').evaluate(el=>{
   const style=getComputedStyle(el);
   const ctx=document.createElement('canvas').getContext('2d')!;
   ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
   const width=el.getBoundingClientRect().width;
   return ['Sent','Joining','Recovering','sidestep','Mossward'].every(word=>ctx.measureText(word).width<=width);
  });
  expect(statusFits).toBe(true);
  const starting=await stock(owner);
  const opponent=(await get(owner))?.encounter;
  const guest=(await get(peer))?.encounter;
  expect(opponent).not.toBe(guest);
  await expect(button(peer,'Swing')).toBeDisabled();
  expect((await ambience(owner))?.fireflies).toBe(false);
  await expect.poll(async()=>(await ambience(peer))?.fireflies).toBe(true);
  const firstGlow=(await ambience(peer))!.frame;
  await expect.poll(async()=>(await ambience(peer))!.frame).toBeGreaterThan(firstGlow);
  await peer.emulateMedia({reducedMotion:'reduce'});
  await peer.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const stillGlow=(await ambience(peer))!.frame;
  await peer.waitForTimeout(350);
  expect(await ambience(peer)).toEqual({fireflies:true,frame:stillGlow});
  await peer.screenshot({path:info.outputPath('desktop-briar-safe-path.png')});
  await peer.setViewportSize({width:390,height:844});
  await peer.screenshot({path:info.outputPath('narrow-briar-fireflies.png')});
  await peer.emulateMedia({reducedMotion:'no-preference'});
  await peer.setViewportSize({width:2560,height:1440});
  await expect.poll(async()=>(await peer.locator('canvas').boundingBox())?.width).toBeGreaterThan(2400);
  await peer.screenshot({path:info.outputPath('wide-briar-woodland.png')});
  await peer.setViewportSize({width:1440,height:900});
  await expect.poll(async()=>(await peer.locator('canvas').boundingBox())?.width).toBeLessThan(1440);
  expect((await feet(peer))?.position).toEqual(HOLLOW_START);
  // Default-on neighbors hear their own entrance, never the other practice bout.
  const peerArrival=[renderAccent('door').length];
  expect(await played(peer)).toEqual(peerArrival);
  expect(await played(owner)).toEqual([]);
  await press(owner,'Sound settings',true);
  await press(owner,'Turn on effects',true);
  await expect(button(owner,'Turn off effects')).toBeVisible();
  await press(owner,'Close panel',true);
  await expect(owner.locator('.briar-health')).toHaveText('6 / 6 HP');
  await expect(owner.locator('.briar-health-meter')).toHaveCSS('height',/^[1-9]/);
  // Keep the peer connected at phone size after checking the wide views.
  // Give the active touch surface foreground frame scheduling.
  await peer.setViewportSize({width:390,height:844});
  await owner.bringToFront();
  await walk(owner,{x:12.5,y:13.35});
  await expect.poll(async()=>(await feet(owner))?.position.y).toBeLessThan(13.6);
  await walk(owner,{x:12.5,y:10.9});
  // Read the warning, feet and open canvas in one frame. Waiting for a
  // stable locator after the warning used up the full 1160 ms on Linux.
  const warning=await owner.waitForFunction(()=>{
   const pilot=window.__pilot!,foe=pilot.briarPractice()?.field.foe;
   if(foe?.phase!=='warning')return false;
   const feet=pilot.snapshot().position;
   const at=pilot.screenPoint(feet.x+1.17,feet.y);
   const canvas=document.querySelector('canvas')!,box=canvas.getBoundingClientRect();
   const x=box.left+at.x,y=box.top+at.y;
   if(document.elementFromPoint(x,y)!==canvas)throw Error('Dodge target is covered');
   const hit=document.querySelector('#briar-controls button')!.getBoundingClientRect();
   return {readyAt:foe.until,x,y,hitCenter:hit.top+hit.height/2};
  },undefined,{timeout:7000});
  const {readyAt,x,y,hitCenter}=await warning.jsonValue();
  await owner.touchscreen.tap(x,y);
  await owner.screenshot({path:info.outputPath('phone-briar-200-warning.png')});
  const cue=await swingCue(owner);
  expect(Math.abs(cue.y-hitCenter)).toBeLessThan(2);
  expect(cue.at).toBeGreaterThanOrEqual(readyAt);
  expect(cue.health).toBe(6);
  // Let the capture run alongside the input. Keep both taps on the
  // measured button, with the actual cooldown and no intervening UI scans.
  await Promise.all([
   owner.screenshot({path:info.outputPath('phone-briar-counter-opening.png')}),
   counterPair(owner,cue),
  ]);
  await expect.poll(async()=>(await get(owner))?.field.foe.phase).toBe('cleared');
  const warningFrames=renderFieldCue('briar-rustle',AUDIO_RATE).length;
  expect((await played(owner)).filter(frames=>frames===warningFrames)).toHaveLength(1);
  expect(await played(peer)).toEqual(peerArrival);
  await expect(owner.locator('#briar-controls')).toContainText('Cleared');
  const swingFrames=renderFieldCue('swing',AUDIO_RATE).length;
  await expect.poll(async()=>(await played(owner)).filter(frames=>frames===swingFrames).length).toBe(2);
  const counterFrames=renderFieldCue('counter',AUDIO_RATE).length;
  // Lunge and counter have equal duration. The Hollow announces a rush
  // with briar-rustle, so only the first hit may use this buffer here.
  expect((await played(owner)).filter(frames=>frames===counterFrames)).toHaveLength(1);
  const fit=await owner.locator('#briar-controls button').evaluateAll(buttons=>buttons.every(button=>{
   const box=button.getBoundingClientRect();
   const wordsFit=[...button.childNodes].every(node=>{
    const text=document.createRange();
    text.selectNodeContents(node);
    const glyphs=[...text.getClientRects()];
    return glyphs.length===1&&glyphs.every(rect=>rect.left>=box.left&&rect.right<=box.right);
   });
   return box.width>=44&&box.height>=44&&box.right<=innerWidth&&wordsFit;
  }));
  expect(fit).toBe(true);
  await owner.screenshot({path:info.outputPath('phone-briar-200-cleared.png')});
  expect((await get(peer))?.field.foe.phase).toBe('patrol');
  expect((await get(peer))?.field.health).toBe(6);
  expect((await get(peer))?.encounter).toBe(guest);
  const hasAward=(page:Page,id:string)=>page.evaluate(award=>window.__pilot!.town().quest.awarded.includes(award),id);
  await expect.poll(()=>hasAward(owner,BRIAR_WIN_AWARD)).toBe(true);
  await expect(button(owner,'Journal')).toHaveAccessibleDescription('Woodland print ready to collect. Open the Journal.');
  expect(await hasAward(peer,BRIAR_WIN_AWARD)).toBe(false);
  expect(await hasAward(owner,BRIAR_PRINT_AWARD)).toBe(false);
  await press(owner,'Places',true);
  await (await revealPlace(owner,'[data-destination='+BRIAR_PRACTICE_POST.id+']')).tap();
  const rematch=button(owner,'Start another bout');
  await expect(rematch).toBeEnabled();
  await expect(owner.locator('#feedback')).toHaveText('At the practice post. Choose Start another bout.');
  await owner.screenshot({path:info.outputPath('phone-briar-practice-post.png')});
  const restarts:string[]=[];
  await owner.route('**/api/town/briar-practice',async route=>{
   const request=route.request().postDataJSON();
   if(request.action!=='restart')return route.continue();
   restarts.push(request.id);
   if(restarts.length!==1)return route.continue();
   const reply=await route.fetch();
   expect((await reply.json()).ok).toBe(true);
   await route.abort();
  });
  const beforeRematch=await stock(owner);
  await rematch.tap();
  await expect.poll(()=>restarts.length).toBe(2);
  expect(new Set(restarts).size).toBe(1);
  await expect.poll(async()=>(await get(owner))?.encounter).not.toBe(opponent);
  await expect.poll(async()=>(await get(owner))?.field.foe.phase).toBe('patrol');
  expect((await get(owner))?.field.health).toBe(6);
  expect((await get(owner))?.field.snack).toBe(true);
  expect((await get(peer))?.encounter).toBe(guest);
  expect(await stock(owner)).toEqual(beforeRematch);
  await expect(owner.locator('#feedback')).toContainText('Another round is ready');
  await expect(button(owner,'Journal')).toHaveAccessibleDescription('Woodland print ready to collect. Open the Journal.');
  await press(owner,'Places',true);
  await owner.locator('[data-destination='+HOLLOW_EXIT.id+']').tap();
  await press(owner,'Return to Inkwood',true);
  await expect.poll(async()=>(await feet(owner))?.room).toBe('trail');
  await expect.poll(()=>get(owner)).toBeNull();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.metrics().visual.briarWreath)).toBe(true);
  await press(owner,'Places',true);
  await (await revealPlace(owner,'[data-destination=trail-exit]')).tap();
  await press(owner,'Enter town square',true);
  await expect.poll(async()=>(await feet(owner))?.room).toBe('square');
  await press(owner,'Places',true);
  await (await revealPlace(owner,'[data-destination=workshop]')).tap();
  await press(owner,'Enter workshop',true);
  await expect.poll(async()=>(await feet(owner))?.room).toBe('workshop');
  await press(owner,'Places',true);
  await (await revealPlace(owner,'[data-destination=door]')).tap();
  await expect(button(owner,'Enter town square')).toBeEnabled();
  await owner.evaluate(()=>Reflect.deleteProperty(document,'hidden'));
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await press(owner,'Journal',true);
  await expect(owner.getByRole('heading',{name:'Woodland print ready',exact:true})).toBeVisible();
  expect(await owner.locator('[data-briar-print-journal]').evaluate(entry=>
   !!(entry.compareDocumentPosition(document.querySelector('[data-journal-guidance]')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await press(owner,'Walk to the woodland print press',true);
  await expect.poll(async()=>(await feet(owner))?.room,{timeout:35_000}).toBe(BRIAR_HOLLOW);
  await expect.poll(async()=>(await get(owner))?.field.foe.phase).toBe('patrol');
  const returned=(await get(owner))!.encounter;
  expect(returned).not.toBe(opponent);
  expect(await hasAward(owner,BRIAR_PRINT_AWARD)).toBe(false);
  await press(owner,'Pull woodland print',true);
  const print=owner.getByRole('dialog',{name:'Officially Outdoors',exact:true});
  await expect(print).toBeVisible();
  const art=print.getByRole('img',{name:'Framed print with an amber pressed leaf and a red approval stamp'});
  await expect.poll(()=>art.evaluate((element:HTMLImageElement)=>element.naturalWidth)).toBe(180);
  const title=print.getByRole('heading',{name:'Officially Outdoors',exact:true});
  const keepWords=()=>title.evaluate(element=>{
   const words=element.textContent!.split(' ');
   const field=element.getBoundingClientRect();
   let start=0;
   return words.every(word=>{
    const line=document.createRange();
    line.setStart(element.firstChild!,start);
    line.setEnd(element.firstChild!,start+word.length);
    start+=word.length+1;
    const rectangles=[...line.getClientRects()];
    return rectangles.length===1&&rectangles.every(box=>box.left>=field.left&&box.right<=field.right+1);
   });
  });
  await expect.poll(keepWords).toBe(true);
  await expect(print.getByRole('button',{name:'Close panel',exact:true})).toBeInViewport({ratio:1});
  expect(await print.evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  await owner.screenshot({path:info.outputPath('phone-woodland-print.png')});
  await owner.setViewportSize({width:844,height:390});
  await expect.poll(keepWords).toBe(true);
  await expect(print.getByRole('button',{name:'Close panel',exact:true})).toBeInViewport({ratio:1});
  expect(await print.evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  await owner.screenshot({path:info.outputPath('short-woodland-print.png')});
  await owner.setViewportSize({width:320,height:640});
  expect(await owner.evaluate(award=>window.__pilot!.town().quest.awarded.includes(award),BRIAR_PRINT_AWARD)).toBe(true);
  await expect(button(owner,'Journal')).not.toHaveAttribute('aria-describedby','journal-ready-description');
  expect(await peer.evaluate(award=>window.__pilot!.town().quest.awarded.includes(award),BRIAR_PRINT_AWARD)).toBe(false);
  const repeated=await owner.evaluate(async({schema,encounter})=>{
   const reply=await fetch('/api/town/briar-practice',{method:'POST',
    headers:{'Content-Type':'application/json','X-IH2-Schema':schema},
    body:JSON.stringify({id:crypto.randomUUID(),encounter,action:'press-print'}),
   });
   const value=await reply.json();
   return {ok:value.ok,firstPrint:value.firstPrint};
  },{schema:TOWN_SCHEMA,encounter:returned});
  expect(repeated).toEqual({ok:true,firstPrint:false});
  await press(owner,'Close panel',true);
  // Use the same resident's real Bailiff win for the optional drill.
  await owner.evaluate(()=>document.documentElement.style.fontSize='100%');
  async function beginSweep(){
   await press(owner,'Places',true);
   await (await revealPlace(owner,'[data-destination='+MOSSWARD_POST.id+']')).tap();
   await press(owner,'Start Mossward drill',true);
   await expect.poll(async()=>(await get(owner))?.field.foe.variant).toBe('mossward');
   await walk(owner,{x:14.35,y:15.2});
   await expect.poll(async()=>(await feet(owner))?.position.x).toBeLessThan(14.43);
   await walk(owner,{x:12.45,y:13.3});
   await expect.poll(async()=>(await feet(owner))?.position.x).toBeLessThan(12.53);
   await walk(owner,{x:12.55,y:9.9});
   await expect.poll(async()=>(await get(owner))?.field.foe.warning?.kind,{intervals:[35]}).toBe('sweep');
  }
  await beginSweep();
  await expect(button(owner,'Swing')).toBeDisabled();
  // Move across the locked fan into swing range on its flank.
  const fan=(await get(owner))!.field.foe.warning!;
  const angle=Math.atan2(fan.target.y-fan.from.y,fan.target.x-fan.from.x);
  const flank=angle+(fan.from.x<12.5?-1:1)*Math.PI/2;
  await walk(owner,{x:fan.from.x+1.25*Math.cos(flank),y:fan.from.y+1.25*Math.sin(flank)});
  await owner.screenshot({path:info.outputPath('phone-mossward-warning.png')});
  const mossCue=await swingCue(owner);
  expect(mossCue.health).toBe(6);
  await counterPair(owner,mossCue);
  await expect.poll(()=>hasAward(owner,MOSSWARD_WIN_AWARD)).toBe(true);
  expect(await hasAward(peer,MOSSWARD_WIN_AWARD)).toBe(false);
  if(browserName==='chromium'){
   // A clean win retires the combat bar. Take a real hit in a fresh drill
   // so that the second finger has a usable snack while the first steers.
   await expect(button(owner,'Eat oatcake, one left')).toHaveCount(0);
   await beginSweep();
   await expect.poll(async()=>(await get(owner))?.field.health,{intervals:[45]}).toBe(4);
   const device=await mobile.newCDPSession(owner);
   const canvas=(await owner.locator('canvas').boundingBox())!;
   const snack=button(owner,'Eat oatcake, one left');
   await expect(snack).toBeEnabled();
   const food=(await snack.boundingBox())!;
   const ring=owner.locator('.field-touch-ring');
   const before=(await feet(owner))!.position;
   const finger={id:1,x:canvas.x+canvas.width*.45,y:canvas.y+canvas.height*.58};
   const back={...finger,y:finger.y+36};
   try{
    await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
    await device.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[back]});
    await expect(ring).toBeVisible();
    await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
     back,{id:2,x:food.x+food.width/2,y:food.y+food.height/2},
    ]});
    await expect.poll(async()=>(await get(owner))?.field.snack).toBe(false);
    await expect(ring).toBeVisible();
    await expect.poll(async()=>(await feet(owner))!.position.y).toBeGreaterThan(before.y+.35);
    await owner.screenshot({path:info.outputPath('phone-briar-drag-and-eat.png')});
   }finally{
    await device.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await device.detach();
   }
   await expect(ring).toBeHidden();
   expect((await get(owner))?.field.health).toBe(6);
  }
  await press(owner,'Journal',true);
  await expect(owner.locator('[data-mossward-journal]')).toContainText('Mossward drill passed');
  await press(owner,'Close panel',true);
  const ending=await stock(owner);
  expect(ending?.inventory).toEqual(starting?.inventory);
  expect(ending?.revision).toBe(starting?.revision);
  await press(owner,'Places',true);
  await owner.locator('[data-destination='+HOLLOW_EXIT.id+']').tap();
  await press(owner,'Return to Inkwood',true);
  await expect.poll(async()=>(await feet(owner))?.room).toBe('trail');
  expect((await feet(owner))?.position).toEqual(HOLLOW_INKWOOD_FRONT);
  expect(await get(owner)).toBeNull();
  // Honor actual document visibility during navigation. Forcing this old
  // page visible on unload would start a new snapshot in the departing tab.
  await owner.evaluate(()=>Reflect.deleteProperty(document,'hidden'));
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await press(owner,'Journal',true);
  await press(owner,'Preview woodland print',true);
  await expect(print).toBeVisible();
  await peer.bringToFront();
  await peer.setViewportSize({width:1440,height:900});
  expect(await played(peer)).toEqual(peerArrival);
  await press(peer,'Sound settings',false);
  await press(peer,'Turn off effects',false);
  await press(peer,'Close panel',false);
  await peer.locator('canvas').focus();
  await peer.keyboard.down('ArrowUp');
  // The patrol can rush diagonally from either side. Moving right by a
  // fixed amount can still leave us inside the angled lane. Move away
  // from its origin and measure displacement from the marked endpoint.
  const lane=await (async()=>{
   try{
    const handle=await peer.waitForFunction(()=>{
     const foe=window.__pilot?.briarPractice()?.field.foe;
     return foe?.phase==='warning'&&foe.warning?foe.warning:null;
    },undefined,{timeout:6500});
    return handle.jsonValue();
   }finally{await peer.keyboard.up('ArrowUp');}
  })();
  const direction=lane.from.x>lane.target.x?-1:1;
  const key=direction<0?'ArrowLeft':'ArrowRight';
  await peer.keyboard.down(key);
  try{
   await peer.waitForFunction(({target,direction})=>{
    const pilot=window.__pilot!;
    return pilot.briarPractice()?.field.foe.phase==='warning'&&
     direction*(pilot.snapshot().position.x-target.x)>=1.05;
   },{target:lane.target,direction},{timeout:1100});
  }finally{await peer.keyboard.up(key);}
  // Stay on the safe side of the same lane if a slow frame carried us
  // beyond counter reach.
  const adjustment=await peer.evaluate(({target,direction})=>{
   const pilot=window.__pilot!,pos=pilot.snapshot().position;
   if(Math.hypot(pos.x-target.x,pos.y-target.y)<1.6)return null;
   const point=pilot.screenPoint(target.x+direction*1.15,target.y);
   const canvas=document.querySelector('canvas')!,box=canvas.getBoundingClientRect();
   const x=box.left+point.x,y=box.top+point.y;
   if(document.elementFromPoint(x,y)!==canvas)throw Error('Return step is covered');
   return {x,y};
  },{target:lane.target,direction});
  if(adjustment)await peer.mouse.click(adjustment.x,adjustment.y);
  await peer.waitForFunction(()=>window.__pilot?.briarPractice()?.field.foe.phase==='opening'&&
   document.querySelector('#briar-controls button[data-counter]:enabled')!==null,undefined,{timeout:3500});
  expect((await get(peer))?.field.health).toBe(6);
  await peer.keyboard.press('Space');
  expect(await played(peer)).toEqual(peerArrival);
  await expect.poll(async()=>(await get(peer))?.field.foe.health).toBe(3);
  await peer.screenshot({path:info.outputPath('desktop-briar-keyboard-counter.png')});
  expect(errors).toEqual([]);
 }finally{await Promise.all([mobile.close(),desktop.close()]);}
});
