import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { applyWorkshop, createWorkshop, RESOURCE_IDS } from '../src/game/live-workshop.ts';
import { SURVEY_IDS, SURVEYS } from '../src/game/fieldwork.ts';
import { GARDEN_RULES } from '../src/game/garden.ts';
import { BROWSER_ORCHARD_KEY, ORCHARD_BRANCHES, newOrchard, orchardAction } from '../src/game/orchard.ts';
import { POND_WATCH_KEY } from '../src/game/pond-watch.ts';
import { RIVER_SPOT_IDS, RIVER_SURVEY_KEY } from '../src/game/river-survey.ts';

const output = 'test-results/browser/workbench-outing';
const hour = 3600_000;

test('a confirmed long bench job offers a free walk to the next unfinished sketch', async ({ browser }) => {
 const startedAt = Date.now() - 10_000;
 let now = startedAt, workshop = createWorkshop(now), sequence = 0;
 function apply(command: Record<string, unknown>) {
  const result = applyWorkshop(workshop, { ...command, id: 'outing-' + ++sequence, expectedRevision: workshop.revision }, now);
  expect(result.ok, result.message).toBe(true);
  workshop = result.state;
 }
 for (const resource of RESOURCE_IDS) apply({ kind: 'gather', resource });
 apply({ kind: 'craft', recipe: 'planter' });
 now += 5000;
 apply({ kind: 'claim' });
 apply({ kind: 'survey', station: 'oak', choice: 'broad-crown' });

 for (const size of [
  { tag: 'desktop', width: 1440, height: 900, touch: false, fontSize: '100%' },
  { tag: 'enlarged', width:320,height:660,touch:true,fontSize:'200%' },
  { tag: 'phone', width: 320, height: 640, touch: true, fontSize: '100%' },
  { tag: 'short', width: 844, height: 390, touch: true, fontSize: '200%' },
 ]) {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch });
  try {
   const page = await context.newPage();
   const errors: string[] = [], api: string[] = [];
   page.on('pageerror', error => errors.push(error.message));
   page.on('request', request => { if (request.url().includes('/api/')) api.push(request.url()); });
   await page.addInitScript(state => {
    localStorage.setItem('ih2:workshop:v2', JSON.stringify(state));
   }, workshop);
   await page.goto('/');
   await page.evaluate(fontSize => document.documentElement.style.fontSize = fontSize, size.fontSize);
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   await page.locator('#journal').click();
   await page.locator('[data-activity-open=bench]').click();
   const outing = page.locator('[data-bench-outing]');
   await expect(outing).toBeHidden();
   await page.locator('[data-craft=planter]').click();
   const action = outing.getByRole('button', { name: 'Walk to the pale-barked tree' });
   await expect(action).toBeVisible();
   if(size.tag==='enlarged'){
    expect((await page.locator('.dialog-head').boundingBox())!.height).toBeLessThan(100);
   }
   const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('ih2:workshop:v2')!));
   const queued = await read();
   expect(queued.job.readyAt - queued.job.startedAt).toBe(8 * hour);
   const more=outing.getByText('Another outing',{exact:true});
   const alternative=outing.getByRole('button',{name:'Walk to the Riverwalk',exact:true});
   await expect(alternative).toBeHidden();
   if(size.touch)await more.tap();
   else await more.press('Enter');
   await expect(alternative).toBeVisible();
   expect((await alternative.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   expect((await read()).job).toEqual(queued.job);
   if(size.tag==='desktop'){
    await alternative.press('Enter');
    await expect(page.getByRole('heading',{name:'Riverwalk',exact:true})).toBeVisible({timeout:30000});
    expect(await read()).toEqual(queued);
    expect(api).toEqual([]);
    expect(errors).toEqual([]);
    continue;
   }
   await more.tap();
   await action.focus();
   await expect(action).toBeInViewport();
   expect(await outing.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
   expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   mkdirSync(output, { recursive: true });
   await page.screenshot({ path: output + '/' + size.tag + '.png' });

   if (size.tag === 'short') {
    const position = await action.boundingBox();
    await page.clock.setFixedTime(queued.job.readyAt + 1000);
    await expect(page.locator('[data-claim]')).toBeEnabled();
    expect(await action.boundingBox()).toEqual(position);
    await expect(action).toBeFocused();
   }
   if (size.touch) await action.tap();
   else await page.keyboard.press('Enter');
   await expect(page.getByRole('heading', { name: 'Pale-barked tree', exact: true })).toBeVisible({ timeout: 20_000 });
   const arrived = await read();
   expect(arrived.sketches).toEqual(['oak']);
   expect(arrived.inventory).toEqual(queued.inventory);
   expect(arrived.job).toEqual(queued.job);
   expect(arrived.owned).toEqual(queued.owned);
   if (size.tag === 'phone') {
    await page.getByRole('button', { name: 'A pale trunk with dark marks' }).tap();
    await expect.poll(async () => (await read()).sketches).toEqual(['oak', 'birch']);
    await page.getByRole('button', { name: 'Close panel' }).tap();
    await page.locator('#journal').tap();
    await page.locator('[data-activity-open=bench]').tap();
    await expect(outing.getByRole('button', { name: 'Walk to the corner fruit tree' })).toBeVisible();
    await page.getByRole('button', { name: 'Close panel' }).focus();
    await page.clock.setFixedTime(queued.job.readyAt + 1000);
    await expect(page.locator('[data-claim]')).toBeEnabled();
    await expect(outing).toBeHidden();
    expect((await read()).job).toEqual(queued.job);
   }
   expect(api).toEqual([]);
   expect(errors).toEqual([]);
  } finally {
   await context.close();
  }
 }
});

for(const label of ['harvest','pond-watch','still-growing','surveyed','depleted'] as const){
 test(`bench outing after the completed sketchbook · ${label}`,async({browser})=>{
  const epoch=Date.now()-GARDEN_RULES.firstRadishMs-10_000;
  let now=epoch,seq=0,state=createWorkshop(now);
  function apply(command:Record<string,unknown>){
   const result=applyWorkshop(state,{...command,id:'ready-allotment-'+ ++seq,expectedRevision:state.revision},now);
   expect(result.ok,result.message).toBe(true);
   state=result.state;
  }
  for(const resource of RESOURCE_IDS)apply({kind:'gather',resource});
  apply({kind:'craft',recipe:'planter'});
  now+=5000;
  apply({kind:'claim'});
  for(const station of SURVEY_IDS)apply({kind:'survey',station,choice:SURVEYS[station].answer});
  apply({kind:'garden',gardenAction:{action:'plant',bed:1,crop:'radish'}});
  const waiting=structuredClone(state);
  const ready=label==='harvest';
  const context=await browser.newContext({viewport:{width:320,height:650},hasTouch:true});
  try{
   const page=await context.newPage();
   const fixture=structuredClone(waiting);
   if(!ready){
    fixture.garden.beds[1]!.plantedAt=Date.now();
    fixture.garden.beds[1]!.readyAt=fixture.garden.beds[1]!.plantedAt+GARDEN_RULES.firstRadishMs;
    fixture.garden.observedAt=fixture.garden.beds[1]!.plantedAt;
    fixture.observedAt=fixture.garden.observedAt;
   }
   await page.addInitScript(saved=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(saved)),fixture);
   if(label==='pond-watch')await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({version:1,recorded:['pond-reeds']}));
   },POND_WATCH_KEY);
   if(label==='surveyed'||label==='depleted')await page.addInitScript(({key,recorded})=>{
    localStorage.setItem(key,JSON.stringify({version:1,recorded,cast:null}));
   },{key:RIVER_SURVEY_KEY,recorded:[...RIVER_SPOT_IDS]});
   if(label==='depleted'){
    let pantry=newOrchard();
    for(const branch of ORCHARD_BRANCHES){
     const result=orchardAction(pantry,{kind:'pick',branch:branch.id},Date.now());
     expect(result.ok).toBe(true);
     if(result.ok)pantry=result.state;
    }
    await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:BROWSER_ORCHARD_KEY,value:JSON.stringify(pantry)});
   }
   const errors:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto('/');
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   await page.locator('#journal').tap();
   await page.locator('[data-activity-open=bench]').tap();
   await page.locator('[data-craft=planter]').tap();
   const trip=page.locator('[data-bench-outing]');
   if(label==='pond-watch'){
    const readPond=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),POND_WATCH_KEY);
    const savedBench=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
    const before=await savedBench();
    const walk=trip.getByRole('button',{name:'Walk to Water lookout',exact:true});
    await expect(walk).toBeVisible();
    await expect(trip).toContainText('1 of 3 observations saved');
    await walk.tap();
    await expect(page.getByRole('heading',{name:'Water lookout',exact:true})).toBeVisible({timeout:25000});
    expect((await readPond()).recorded).toEqual(['pond-reeds']);
    await page.getByRole('button',{name:'Water strider',exact:true}).tap();
    await expect(page.locator('.pond-watch-progress')).toHaveText('2 of 3 observations saved');
    expect((await readPond()).recorded).toEqual(['pond-reeds','pond-water']);
    expect(await savedBench()).toBe(before);
    expect(errors,label).toEqual([]);
    mkdirSync(output,{recursive:true});
    await page.screenshot({path:output+'/phone-pond-return.png'});
    return;
   }
   if(label==='depleted'){
    const walk=trip.getByRole('button',{name:'Walk to the woodland work desk',exact:true});
    await expect(walk).toBeVisible();
    const before=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
    await walk.tap();
    await expect(page.getByRole('heading',{name:'Woodland work',exact:true})).toBeVisible({timeout:25000});
    const borrow=page.getByRole('button',{name:'Borrow brace · suited to this route',exact:true});
    await expect(borrow).toBeEnabled();
    expect(await page.evaluate(()=>localStorage.getItem('ih2:woodland-outing:v1'))).toBeNull();
    await borrow.tap();
    await expect(page.getByText('Wind at the bend · Borrowed brace',{exact:true})).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(before);
    expect(errors,label).toEqual([]);
    return;
   }
   if(label==='surveyed'){
    const orchard=trip.getByRole('button',{name:'Walk to the low branch',exact:true});
    await expect(orchard).toBeVisible();
    await expect(trip.getByRole('button',{name:'Walk to the Riverwalk'})).toHaveCount(0);
    const prior=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
    const currentOrchard=()=>page.evaluate(key=>localStorage.getItem(key),BROWSER_ORCHARD_KEY);
    expect(await currentOrchard()).toBeNull();
    await orchard.tap();
    await expect(page.getByRole('heading',{name:'Low branch',exact:true})).toBeVisible({timeout:25000});
    await expect(page.getByRole('button',{name:'Pick an apple',exact:true})).toBeEnabled();
    expect(await currentOrchard()).toBeNull();
    expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(prior);
    expect(errors,label).toEqual([]);
    return;
   }
   if(!ready){
    const river=trip.getByRole('button',{name:'Walk to the Riverwalk',exact:true});
    await expect(river).toBeVisible();
    const before=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
    await river.tap();
    await expect(page.getByRole('heading',{name:'Riverwalk',exact:true})).toBeVisible({timeout:20_000});
    await expect(page.getByRole('button',{name:'Cast at Reed bank',exact:true})).toBeEnabled();
    expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(before);
    expect(errors,label).toEqual([]);
    mkdirSync(output,{recursive:true});
    await page.screenshot({path:output+'/phone-riverwalk-return.png'});
    return;
   }
   const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!));
   const before=await read();
   const walk=trip.getByRole('button',{name:'Walk to your allotment'});
   await expect(walk).toBeVisible();
   await walk.tap();
   await expect(page.getByRole('heading',{name:'Your rented allotment',exact:true})).toBeVisible({timeout:20_000});
   await expect(page.locator('[data-garden-bed="1"]')).toHaveAttribute('aria-pressed','true');
   await expect(page.getByRole('button',{name:'Harvest · 1 produce + 1 seed',exact:true})).toBeEnabled();
   const after=await read();
   expect(after.garden.beds).toEqual(before.garden.beds);
   expect(after.garden.produce).toEqual(before.garden.produce);
   expect(after.job).toEqual(before.job);
   expect(after.inventory).toEqual(before.inventory);
   expect(errors,label).toEqual([]);
   mkdirSync(output,{recursive:true});
   await page.screenshot({path:output+'/phone-harvest.png'});
  } finally{
   await context.close();
  }
 });
}

test('the brass owl shows saved work from the street and rings only at completion',async({page},info)=>{
 const started=Date.now()-3000;
 let state=createWorkshop(started);
 for(const command of [...RESOURCE_IDS.map(resource=>({kind:'gather',resource})),{kind:'craft',recipe:'planter'}]){
  const result=applyWorkshop(state,{...command,id:'owl-'+state.revision,expectedRevision:state.revision},started);
  expect(result.ok,result.message).toBe(true);
  state=result.state;
 }
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(started+2500);
 await page.addInitScript(save=>{
  if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:19.5,y:23}}));
  const sounds:number[]=[];
  Object.defineProperty(window,'owlSounds',{get:()=>sounds});
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
   if(!this.loop&&this.buffer)sounds.push(this.buffer.length);
   start.apply(this,args);
  };
 },state);
 const step=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.workDial);
 const played=()=>page.evaluate(()=>(window as any).owlSounds);
 await page.setViewportSize({width:540,height:840});
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await expect.poll(step).toBe(30);
 await page.locator('#journal').click();
 await page.getByRole('button',{name:'Close panel'}).click();
 await page.screenshot({path:info.outputPath('making.png')});
 const prior=await played();
 await page.clock.setFixedTime(state.job!.readyAt+1);
 await expect.poll(step).toBe(60);
 await expect(page.locator('#feedback')).toContainText('Collect at the bench');
 const {gearSound}=await import('../src/audio/clock-gears.ts');
 const {AUDIO_RATE}=await import('../src/design/audio-sketch.ts');
 const expected=[...prior,gearSound('gear-mesh',AUDIO_RATE).length];
 await expect.poll(played).toEqual(expected);
 for(const [width,height] of [[540,840],[320,640],[844,390],[1440,900]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>page.evaluate(()=>{
   const canvas=document.querySelector('canvas')!.getBoundingClientRect();
   const camera=(window as any).__pilot.metrics().visual.camera;
   return Math.abs(canvas.width-camera.worldView.width*camera.zoom)<1&&
    Math.abs(canvas.height-camera.worldView.height*camera.zoom)<1&&
    document.querySelector('#interact')!.getBoundingClientRect().bottom<=innerHeight;
  })).toBe(true);
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await page.screenshot({path:info.outputPath('ready-'+width+'.png')});
 }
 expect(await played()).toEqual(expected);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.reload();
 await expect.poll(step).toBe(60);
 await page.locator('#journal').click();
 await page.getByRole('button',{name:'Close panel'}).click();
 expect(await played()).toEqual([]);
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!));
 expect(after.job).toEqual(state.job);
 expect(after.inventory).toEqual(state.inventory);
 expect(errors).toEqual([]);
});

for(const [width,height] of [[320,640],[667,375],[1280,800]])test('Lunch break keeps a real solo timer and all supplies at '+width,async({browser},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===667?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  // Stage only a prior tutorial craft. Start the long order with a real click.
  let now=Date.now()-10000,stock=createWorkshop(now);
  function apply(command:Record<string,unknown>){
   const result=applyWorkshop(stock,{...command,id:'lunch-'+stock.revision,expectedRevision:stock.revision},now);
   expect(result.ok,result.message).toBe(true);stock=result.state;
  }
  for(const resource of RESOURCE_IDS)apply({kind:'gather',resource});
  apply({kind:'craft',recipe:'planter'});now+=5000;apply({kind:'claim'});
  await page.addInitScript(state=>{
   if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
  },stock);
  await page.goto('/');
  await expect(page.locator('.pilot-tag span')).toContainText('saved here');
  const act=async(selector:string)=>{
   const target=page.locator(selector);
   if(width<1000)await target.tap();else await target.press('Enter');
  };
  await act('#journal');await act('[data-activity-open=bench]');
  await act('[data-craft=planter]');
  const play=page.locator('[data-lunch-break]');
  await expect(play).toBeVisible();
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!));
  const before=await read();
  expect(before.job.readyAt-before.job.startedAt).toBe(8*hour);
  await act('[data-lunch-break]');
  const pool=page.locator('.lunch-break');
  await expect(pool).toHaveAttribute('data-round','1');
  const get=(name:string)=>pool.getByRole('button',{name,exact:true});
  await page.screenshot({path:info.outputPath('start.png')});
  await expect(get('Back to the bench')).toBeInViewport({ratio:1});
  await expect(page.locator('.lunch-pool')).toBeInViewport({ratio:1});
  expect(await pool.evaluate(el=>[...el.querySelectorAll('button:not([hidden])')].every(node=>{
   const r=node.getBoundingClientRect();return r.width>=44&&r.height>=44;
  }))).toBe(true);
  if(width<1000){
   await page.setViewportSize(width===320?{width:320,height:568}:{width:568,height:320});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
   await page.screenshot({path:info.outputPath('shorter.png')});
   await expect(page.locator('.lunch-pool')).toBeInViewport({ratio:1});
   await expect(get('Back to the bench')).toBeInViewport({ratio:1});
  }
  const steps=async(dir:string)=>{
   if(width===1280)await page.keyboard.press('Arrow'+dir[0].toUpperCase()+dir.slice(1));
   else await act('[data-swim='+dir+']');
   await page.waitForTimeout(210);
  };
  await get('Hint').click();
  await expect(page.locator('[data-swim=up]')).toHaveAttribute('data-hint','');
  await steps('right');
  await get('Undo').click();
  await expect(get('Undo')).toBeDisabled();
  await steps('up');await steps('left');
  await expect(pool).toHaveAttribute('data-done','true');
  await expect(pool.getByRole('status')).toContainText('Perfect!');
  await expect(pool.locator('.swim:visible')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('saved.png')});
  await get('Next pool').click();
  await expect(pool).toHaveAttribute('data-round','2');
  await steps('right');
  await get('Back to the bench').click();
  if(width===320){
   await page.reload();
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   await act('#journal');await act('[data-activity-open=bench]');
  }
  await act('[data-lunch-break]');
  await expect(pool).toHaveAttribute('data-round','2');
  await expect(pool.getByRole('status')).toContainText('1 move ·');
  await get('Undo').click();
  await expect(pool.getByRole('status')).toContainText('0 moves');
  if(width===320){
   for(const moves of ['ruld','urdlur','ulrdluru','lulurdruld']){
    for(const move of moves)await steps(({l:'left',r:'right',u:'up',d:'down'} as Record<string,string>)[move]);
    await expect(pool).toHaveAttribute('data-done','true');
    await expect(pool.getByRole('status')).toContainText('Perfect!');
    if(moves.length<10)await get('Next pool').tap();
   }
   await expect(pool).toContainText('Secretary of Meals');
   await expect(pool.locator('.lunch-medal')).toBeInViewport({ratio:1});
   await pool.locator('.lunch-medal img').evaluate((image:HTMLImageElement)=>image.decode());
   await page.screenshot({path:info.outputPath('finish.png')});
   await get('Play again').tap();
   await expect(pool.locator('.lunch-medal')).toBeHidden();
   await expect(pool).toHaveAttribute('data-round','1');
  }
  await get('Back to the bench').click();
  await expect(play).toBeVisible();
  const after=await read();
  expect(after.job).toEqual(before.job);
  expect(after.inventory).toEqual(before.inventory);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});
