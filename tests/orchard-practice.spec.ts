import {test,expect,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {BROWSER_ORCHARD_KEY,PACK_SNACK_MS,APPLE_REGROW_MS} from '../src/game/orchard.ts';
import {createWorkshop} from '../src/game/live-workshop.ts';

const output='test-results/browser/orchard-practice';
const at=1_795_117_200_000;
const feetKey='ih2:pilot-position:v1';
const workshopKey='ih2:workshop:v2';
const original=JSON.stringify(createWorkshop(at));
const playerFeet={version:1,room:'square',position:{x:95.8,y:50.8}};

async function boot(page:Page, blocked=false) {
 await page.clock.setFixedTime(new Date(at));
 await page.addInitScript(({feetKey,workshopKey,original,playerFeet,blocked,orchardKey})=>{
  if(!localStorage.getItem(feetKey))localStorage.setItem(feetKey,JSON.stringify(playerFeet));
  if(!localStorage.getItem(workshopKey))localStorage.setItem(workshopKey,original);
  if(blocked){
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key===orchardKey)throw new DOMException('Isolated fixture: orchard writes denied','QuotaExceededError');
    return set.call(this,key,value);
   };
  }
 },{feetKey,workshopKey,original,playerFeet,blocked,orchardKey:BROWSER_ORCHARD_KEY});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
}

const roomState=(page:Page)=>page.evaluate(()=>(window as any).__pilot.snapshot());
const pantry=(page:Page)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'null'),BROWSER_ORCHARD_KEY);
const inspect=(page:Page)=>page.locator('#interact').click();

async function walk(page:Page,name:string,stop:string){
 await page.locator('#places').click();
 await page.getByRole('searchbox',{name:'Find a place'}).fill(name);
 await page.getByRole('region',{name:'Matching places'}).getByRole('button',{name:'Walk to '+name+' →',exact:true}).click();
 await expect.poll(async()=>(await roomState(page)).nearby,{timeout:20000}).toBe(stop);
 await expect.poll(async()=>(await roomState(page)).walking).toBe(false);
}

test('browser orchard: pick along real paths, pack, explicitly collect and taste into the journal', async ({page}) => {
 mkdirSync(output,{recursive:true});
 const cart=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.packingCart);
 const api:string[]=[],errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
 await boot(page);
 await expect.poll(async()=>(await roomState(page)).nearby).toBe('orchard-branch-low-branch');
 await page.locator('canvas').press('e');
 await expect(page.getByRole('dialog')).toHaveAccessibleName('Low branch');
 await page.screenshot({path:output+'/desktop-branch.png'});
 await page.getByRole('button',{name:'Pick an apple'}).press('Enter');
 await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.variety.actorTexture),
  {intervals:[20,40,60]}).toBe('orchard-picking-devon');
 const flowering=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.floweringBranches.sort());
 expect((await pantry(page)).apples).toBe(1);
 await expect.poll(flowering).toEqual(['low-branch']);
 await inspect(page);
 await expect(page.getByText(/^Ripens in /)).toBeVisible();
 await expect(page.getByRole('button',{name:'Pick an apple'})).toBeDisabled();
 await page.getByRole('button',{name:'Close panel'}).click();

 await walk(page,'Forked branch','orchard-branch-two-forks');
 await inspect(page);
 await page.getByRole('button',{name:'Pick an apple'}).click();
 await expect(page.getByRole('dialog')).not.toBeVisible();
 expect((await pantry(page)).apples).toBe(2);
 await expect(page.locator('#feedback')).toContainText('Two apples. Pack a snack at the striped cart.');
 await expect.poll(flowering).toEqual(['low-branch','two-forks']);
 await walk(page,'Orchard walk','commons-orchard');
 await expect.poll(cart).toEqual({apples:2,step:'idle',text:'Pack snack'});
 await page.screenshot({path:output+'/desktop-at-table.png'});
 const table=await page.evaluate(()=>(window as any).__pilot.screenPoint(105.7,44));
 await page.locator('canvas').click({position:table});
 await expect(page.getByRole('dialog')).toHaveAccessibleName('Orchard packing table');
 await page.getByRole('button',{name:'Pack snack'}).click();
 await expect(page.getByText('Ready in 30:00')).toBeVisible();
 const atTable=await roomState(page);
 expect(atTable.nearby).toBe('commons-orchard');
 const savedPosition=await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:pilot-position:v1')??'null'));
 expect(savedPosition).toEqual({version:1,room:'square',position:atTable.position});
 const cooking=await pantry(page);
 expect(cooking.apples).toBe(0);
 await expect.poll(cart).toEqual({apples:0,step:'packing',text:'Wrapping…'});
 await expect(page.getByRole('button',{name:'Collect snack'})).toBeDisabled();
 await page.clock.setFixedTime(new Date(at+PACK_SNACK_MS-1));
 await expect(page.getByRole('button',{name:'Collect snack'})).toBeDisabled();
 expect(await pantry(page)).toEqual(cooking);
 await page.clock.setFixedTime(new Date(at+PACK_SNACK_MS));
 await expect(page.getByRole('button',{name:'Collect snack'})).toBeEnabled();
 await expect(page.getByText('Ready to collect',{exact:true})).toBeVisible();
 await expect(page.locator('.orchard-confirmation')).toHaveText('');
 await page.getByRole('button',{name:'Close panel'}).click();
 await expect.poll(cart).toEqual({apples:0,step:'ready',text:'Parcel ready'});
 await page.screenshot({path:output+'/cart-ready.png'});
 await page.locator('#journal').click();
 await expect(page.getByText('Packed snack ready to collect.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Walk to the packing table'}).click();
 await expect(page.getByRole('dialog')).toHaveAccessibleName('Orchard packing table');

 await page.screenshot({path:output+'/desktop-ready.png'});
 await page.getByRole('button',{name:'Collect snack'}).click();
 await expect.poll(async()=>(await pantry(page)).snacks).toBe(1);
 await expect.poll(cart).toEqual({apples:0,step:'idle',text:'Packing table'});
 await page.getByRole('button',{name:'Close panel'}).click();

 await page.locator('#bag').click();
 await page.locator('[data-bag-pocket="garden"]').click();
 const pocket=page.locator('[data-bag-item="orchard-snack"]');
 await expect(pocket.getByRole('img')).toHaveAccessibleName('Packed orchard snacks: 1 kept');
 await pocket.scrollIntoViewIfNeeded();
 await page.screenshot({path:output+'/desktop-bag.png'});
 await page.getByRole('button',{name:'Close panel'}).click();
 await inspect(page);
 await page.getByRole('button',{name:'Taste a snack'}).click();
 await expect.poll(async()=>(await pantry(page)).tasted).toBe(1);
 await page.reload();
 await page.locator('#journal').click();
 await page.getByText('Skills & town progress',{exact:true}).click();
 await expect(page.getByText(/^Orchard tastings: 1/)).toBeVisible();
 expect(await page.evaluate(key=>localStorage.getItem(key),workshopKey)).toBe(original);
 expect((await pantry(page)).snacks).toBe(0);
 await expect.poll(flowering).toEqual(['low-branch','two-forks']);
 await page.clock.setFixedTime(new Date(at+APPLE_REGROW_MS));
 await expect.poll(flowering).toEqual([]);
 expect((await pantry(page)).apples).toBe(0);
 expect(api).toEqual([]);
 expect(errors).toEqual([]);
});

test('orchard touch fits narrow and short screens and an unconfirmed pick grants nothing', async ({browser}) => {
 mkdirSync(output,{recursive:true});
 for(const size of [{name:'phone',width:320,height:650,text:100},{name:'short',width:844,height:390,text:200}]){
  const context=await browser.newContext({viewport:{width:size.width,height:size.height},hasTouch:true,reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   await boot(page,true);
   await page.evaluate(percent=>document.documentElement.style.fontSize=percent+'%',size.text);
   if(size.name==='phone'){
    const point=await page.evaluate(()=>(window as any).__pilot.screenPoint(95.8,49.2));
    await page.locator('canvas').tap({position:point});
   }else await page.locator('#interact').tap();

   const pick=page.getByRole('button',{name:'Pick an apple'});
   await expect(pick).toBeEnabled();
   expect(await page.getByRole('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   const bounds=(await pick.boundingBox())!,stage=(await page.getByText('Ripe now').boundingBox())!;
   const dialog=(await page.getByRole('dialog').boundingBox())!,head=(await page.locator('.dialog-head').boundingBox())!;
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   expect(stage.y).toBeGreaterThanOrEqual(head.y+head.height-1);
   expect(bounds.y+bounds.height).toBeLessThanOrEqual(dialog.y+dialog.height);

   await page.screenshot({path:output+'/'+size.name+'-branch.png'});
   await pick.tap();
   await expect(page.getByText('Your action could not be saved. The previous pantry is kept.')).toBeVisible();
   expect(await pantry(page)).toBeNull();
   expect(await page.evaluate(key=>localStorage.getItem(key),workshopKey)).toBe(original);
   await expect(page.getByRole('dialog')).toHaveAccessibleName('Low branch');
   if(size.name==='phone'){
    await page.getByRole('button',{name:'Close panel'}).tap();
    await walk(page,'Orchard walk','commons-orchard');
    await page.screenshot({path:output+'/phone-at-table.png'});
    const table=await page.evaluate(()=>(window as any).__pilot.screenPoint(105.7,44));
    await page.locator('canvas').tap({position:table});
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Orchard packing table');
    expect(await pantry(page)).toBeNull();
   }
  }finally{await context.close();}
 }
});

test('orchard refuses an older branch view in a second tab', async ({context}) => {
 const first=await context.newPage();
 const second=await context.newPage();
 await boot(first);
 await boot(second);
 await second.bringToFront();
 await inspect(second);
 await expect(second.getByRole('button',{name:'Pick an apple'})).toBeEnabled();
 await first.bringToFront();
 await inspect(first);
 await first.getByRole('button',{name:'Pick an apple'}).click();
 await expect(first.getByRole('dialog')).not.toBeVisible();
 const saved=await pantry(first);
 expect(saved.apples).toBe(1);
 await second.bringToFront();
 await second.getByRole('button',{name:'Pick an apple'}).click();
 await expect(second.getByText('Another tab changed the pantry. Check these counts and choose again.')).toBeVisible();
 await expect(second.getByRole('button',{name:'Pick an apple'})).toBeDisabled();
 expect(await pantry(second)).toEqual(saved);
 expect(await second.evaluate(key=>localStorage.getItem(key),workshopKey)).toBe(original);
 await first.close();
 await second.close();
});

test('Jun gives a narrow-phone resident one useful orchard walk without changing their apples',async({browser})=>{
 const context=await browser.newContext({viewport:{width:320,height:650},hasTouch:true,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),api:string[]=[];
  page.on('request',request=>{
   const url=new URL(request.url());
   if(url.pathname.startsWith('/api/'))api.push(url.pathname);
  });
  const prior={version:1,observedAt:at,picked:1,packed:0,tasted:0,apples:1,snacks:0,
   parcel:null,ripeAt:{'low-branch':at+8*3_600_000,'two-forks':0,'over-the-path':0}};
  await page.clock.setFixedTime(new Date(at));
  await page.addInitScript(({feetKey,orchardKey,value})=>{
   localStorage.setItem(feetKey,JSON.stringify({version:1,room:'square',position:{x:32,y:24}}));
   localStorage.setItem(orchardKey,value);
  },{feetKey,orchardKey:BROWSER_ORCHARD_KEY,value:JSON.stringify(prior)});
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await expect(page.locator('#interact')).toHaveAccessibleName(/Jun/);
  await page.locator('#interact').tap();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Jun · Grounds caretaker');
  const card=page.locator('.jun-orchard');
  await expect(card.getByText('You have one apple. Forked branch has the next one.')).toBeVisible();
  const travel=card.getByRole('button',{name:'Walk to Forked branch',exact:true});
  const button=(await travel.boundingBox())!;
  const head=(await page.locator('.dialog-head').boundingBox())!;
  const dialog=(await page.getByRole('dialog').boundingBox())!;
  expect(button.height).toBeGreaterThanOrEqual(44);
  expect(button.y).toBeGreaterThanOrEqual(head.y+head.height);
  expect(button.y+button.height).toBeLessThanOrEqual(dialog.y+dialog.height);
  mkdirSync(output,{recursive:true});
  await page.screenshot({path:output+'/jun-phone.png'});
  await travel.tap();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Forked branch',{timeout:25000});
  await expect(page.getByRole('button',{name:'Pick an apple'})).toBeEnabled();
  expect(await pantry(page)).toEqual(prior);
  expect(api).toEqual([]);
 }finally{await context.close();}
});

test('a tucked harvest label still walks to the right tree before offering an apple',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:540,height:840},hasTouch:true});
 try{
  await page.addInitScript(()=>{
   if(localStorage.getItem('ih2:pilot-position:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({
    version:1,room:'square',position:{x:97.4,y:36.6}
   }));
  });
  await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  await expect(page.locator('#interact')).toHaveAccessibleName('Inspect Forked branch');
  await page.screenshot({path:info.outputPath('edge.png')});
  // Left half of the clamped sign, outside the other tree's world hit box.
  const point=await page.evaluate(()=>(window as any).__pilot.screenPoint(101.8,40.32));
  await page.locator('canvas').tap({position:point});
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Over-the-path branch',{timeout:10000});
  expect((await roomState(page)).nearby).toBe('orchard-branch-over-the-path');
  expect(await pantry(page)).toBeNull();
  await page.getByRole('button',{name:'Pick an apple'}).tap();
  await expect.poll(async()=>(await pantry(page))?.apples).toBe(1);
  await page.reload();
  await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  expect((await roomState(page)).nearby).toBe('orchard-branch-over-the-path');
  await page.screenshot({path:info.outputPath('picked.png')});
  expect((await pantry(page)).apples).toBe(1);
 }finally{await page.close();}
});

test('the paid wrapper leads a new weaver to Nell and a fine Windfall while the parcel stays sealed',async({browser,baseURL},info)=>{
 test.setTimeout(95000);
 const page=await browser.newPage({baseURL,viewport:{width:320,height:650},hasTouch:true});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await boot(page);
  for(const tree of ['Low branch','Forked branch']){
   if(tree==='Forked branch')await walk(page,tree,'orchard-branch-two-forks');
   await page.tap('#interact');await tap('Pick an apple');
   await expect(page.getByRole('dialog')).toBeHidden();
  }
  await walk(page,'Orchard walk','commons-orchard');await page.tap('#interact');
  await expect(page.getByRole('button',{name:/Walk to Nell/})).toHaveCount(0);
  await tap('Pack snack');
  const route='Walk to Nell · Learn the shuttle';
  await expect(page.getByRole('button',{name:route})).toBeVisible();
  const pending=await pantry(page);
  expect(pending).toMatchObject({apples:0,packed:0,snacks:0,parcel:{readyAt:at+PACK_SNACK_MS}});
  await expect.poll(()=>page.locator('.orchard-lesson img').evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.locator('.orchard').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.screenshot({path:info.outputPath('wrapper.png')});
  await page.reload();await expect(page.locator('#interact')).toBeEnabled();
  await page.tap('#interact');await tap(route);
  const frame=page.locator('.loom-frame');
  await expect(frame).toBeVisible({timeout:25000});
  const weave=async(bands:number[])=>{
   for(const [i,v] of bands.entries()){
    for(let k=0;k<Math.abs(v);k++)await frame.locator('.loom-band').nth(i).locator('button').nth(v>0?0:1).tap();
   }
   await expect(frame.getByRole('status')).toContainText('Fine weave');
  };
  await weave([1,-1,1]);
  await page.screenshot({path:info.outputPath('lesson.png')});
  await tap('Weave Windfall');await weave([-2,1,2,-1]);
  await tap('Fit in my workshop');await tap('Visit workshop');
  await expect.poll(async()=>(await roomState(page)).room,{timeout:30000}).toBe('workshop');
  await expect(page.locator('#feedback')).toContainText('Windfall · One apple a day.');
  expect((await roomState(page)).position).toEqual({x:9,y:11});
  await page.screenshot({path:info.outputPath('homecoming.png')});
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.fineRug)).toBe(true);
  expect(await pantry(page)).toEqual(pending);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop-rug:v1'))).toBe('orchard');
  expect(await page.evaluate(()=>(window as any).__pilot.workshop().stats.plantersCrafted)).toBe(0);
  await page.screenshot({path:info.outputPath('windfall.png')});
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const [width,height] of [[320,660],[667,375],[1280,800]]){
 test('Bramley · lose, retry, move and return three apples · '+width,async({browser},info)=>{
  const touch=width!==1280;
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,feetKey,at})=>{
   if(localStorage.getItem(key))return;
   localStorage.setItem(key,JSON.stringify({version:1,observedAt:at,picked:2,apples:2,snacks:0,tasted:0,packed:0,parcel:null,
    ripeAt:{'low-branch':at+50000,'two-forks':at+50000,'over-the-path':0}}));
   localStorage.setItem(feetKey,JSON.stringify({version:1,room:'square',position:{x:104,y:45}}));
  },{key:BROWSER_ORCHARD_KEY,feetKey,at});
  await boot(page);
  const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
  const rally=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.volley);
  await inspect(page);
  await page.getByRole('button',{name:'Pack snack',exact:true}).click();
  const play=page.getByRole('button',{name:/Challenge Bramley/});
  await expect(play).toBeVisible();
  await shot('offer');
  const packed=await pantry(page);
  await play.click();
  await expect.poll(rally).toBeTruthy();
  await expect.poll(rally,{timeout:10000}).toBeNull();
  expect(await pantry(page)).toEqual(packed);
  await inspect(page);
  await play.click();
  for(let i=0;i<3;i++){
   await page.waitForFunction(i=>{
    const r=(window as any).__pilot.metrics().visual.volley;
    return r?.phase==='lift'&&r.hits===i;
   },i,{timeout:5000});
   const {target}=await rally();
   if(touch){
    const pos=await page.evaluate(t=>{
     const c=document.querySelector('canvas')!.getBoundingClientRect(),p=(window as any).__pilot.screenPoint(t.x,t.y);
     return [c.left+p.x,c.top+p.y];
    },target);
    await page.touchscreen.tap(pos[0],pos[1]);
   }else{
    const key=target.x<104?'ArrowLeft':'ArrowRight';
    await page.keyboard.down(key);
    await page.waitForFunction(x=>Math.abs((window as any).__pilot.snapshot().position.x-x)<.15,target.x,{timeout:2000});
    await page.keyboard.up(key);
   }
   await page.waitForFunction(()=>document.querySelector('#interact')?.getAttribute('aria-label')==='Swing!',null,{timeout:3000});
   if(!i)await shot('aim');
   if(touch)await page.locator('#interact').tap();
   else await page.keyboard.press('Space');
   if(!i)await shot('hit');
   expect((await rally()).hits).toBe(i+1);
  }
  await expect.poll(async()=>(await pantry(page)).snacks).toBe(1);
  await shot('win');
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  expect(await pantry(page)).toEqual({...packed,parcel:null,snacks:1,packed:1});
  expect(errors).toEqual([]);
  await page.close();
 });
}
