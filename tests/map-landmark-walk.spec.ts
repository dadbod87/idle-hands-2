import {visiblePondSubject} from './helpers/pond-life.ts';
import {mkdirSync} from 'node:fs';
import {test,expect} from '@playwright/test';
import {applyWorkshop,createWorkshop,type WorkshopState} from '../src/game/live-workshop.ts';
import {CROP_DEFS} from '../src/game/garden.ts';

test('after placing a first planter, Journal offers a short Riverwalk outing without another job',async({browser})=>{
 test.setTimeout(60_000);
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage(),errors:string[]=[],requests:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))requests.push(request.url());});
  const hit=async(name:string)=>page.getByRole('button',{name,exact:true}).tap();
  const boots=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.goto('/');
  await boots();
  await hit('Journal');
  await expect(page.locator('[data-river-entry]')).toBeHidden();
  const start=Date.now()-60_000;
  let workshop=createWorkshop(start);
  for(const [index,command] of [
   {kind:'gather',resource:'scrap'},
   {kind:'gather',resource:'timber'},
   {kind:'gather',resource:'supplies'},
   {kind:'craft',recipe:'planter'},
   {kind:'claim'},
   {kind:'place',prop:'planter',slot:'north-west'},
  ].entries()){
   const result=applyWorkshop(workshop,{...command,id:'first-outing-'+index,expectedRevision:workshop.revision},start+index*6000);
   expect(result.ok,result.message).toBe(true);
   workshop=result.state;
  }
  // Explicit fixture for the previous morning only. The travel and cast below
  // use ordinary input and real time, with no starting position or river data.
  await page.addInitScript(save=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(save)),workshop);
  await page.reload();
  await boots();
  await hit('Journal');
  const river=page.locator('[data-river-entry]');
  await expect(river).toContainText('Borrow a rod and try a 12-second cast.');
  await expect(river).toHaveClass('journal-first-outing');
  const route=river.getByRole('button',{name:'Walk to the Riverwalk',exact:true});
  const out=process.env.QA_EVIDENCE_DIR??'test-results/browser/first-riverwalk';
  mkdirSync(out,{recursive:true});
  await route.evaluate(node=>node.scrollIntoView({block:'center'}));
  await expect(route).toBeInViewport({ratio:1});
  await page.screenshot({path:out+'/phone-outing.png'});
  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await river.evaluate(node=>node.scrollIntoView({block:'center'}));
  await expect(route).toBeInViewport({ratio:1});
  await expect.poll(async()=>{
   const heading=await river.getByRole('heading').boundingBox(),title=await page.locator('.dialog-head').boundingBox();
   return !!heading&&!!title&&heading.y>=title.y+title.height-1;
  }).toBe(true);
  await page.screenshot({path:out+'/short-outing.png'});
  await page.setViewportSize({width:320,height:640});
  await page.evaluate(()=>document.documentElement.style.fontSize='100%');
  await route.tap();
  await expect(page.getByRole('heading',{name:'Borrow a rod'})).toBeVisible({timeout:35_000});
  await hit('Cast at Reed bank');
  const reel=page.getByRole('button',{name:'Reel in and record',exact:true});
  await expect(reel).toBeDisabled();
  await expect(reel).toBeEnabled({timeout:15_000});
  await reel.tap();
  await expect(page.getByRole('list',{name:'Recorded river finds'})).toContainText('A ribbon of pondweed');
  await hit('Close panel');
  await hit('Journal');
  await expect(page.locator('.journal-first-outing')).toHaveCount(0);
  await expect(page.locator('[data-river-journal]')).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!) as WorkshopState)).toEqual(workshop);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('map destination highlights the landmark and waits for deliberate travel', async ({browser}) => {
 const out='test-results/browser/map-landmark-walk';
 mkdirSync(out,{recursive:true});
 for(const spec of [
  {name:'desktop',width:1440,height:900,text:100,touch:false,target:'commons-riverwalk',label:'Riverwalk'},
  {name:'phone',width:320,height:650,text:100,touch:true,target:'commons-green',label:'East Commons'},
  {name:'short',width:844,height:390,text:200,touch:true,target:'commons-orchard',label:'Orchard walk'},
 ]){
  const context=await browser.newContext({viewport:{width:spec.width,height:spec.height},
   hasTouch:spec.touch,reducedMotion:spec.touch?'reduce':'no-preference'});
  try{
   const page=await context.newPage(),api:string[]=[],errors:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('request',request=>{
    const path=new URL(request.url()).pathname;
    if(path.startsWith('/api/'))api.push(path);
   });
   await page.goto('/');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   await page.evaluate(text=>document.documentElement.style.fontSize=text+'%',spec.text);
   const feet=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
   const start=await feet();
   await page.locator('#places').click();
   const disclosure=page.locator('.places-map summary');
   if(spec.touch)await disclosure.tap();
   else await disclosure.press('Enter');
   const select=page.getByLabel('Map destination');
   const button=page.locator('.town-map-route button');
   await expect(select.locator('option')).toHaveCount(10);
   expect(await select.locator('option').evaluateAll(options=>options.map(option=>option.getAttribute('value')))).toEqual([
    '', 'commons-market','commons-riverwalk','commons-green','commons-orchard','commons-pond','commons-west','commons-meadow','pumpworks-door','mossbank-road',
   ]);
   await expect(button).toBeDisabled();
   await select.selectOption(spec.target);
   await expect(page.locator('.map-destination')).toHaveAttribute('data-landmark',spec.target);
   await expect(button).toBeEnabled();
   await expect(button).toHaveText('Walk to '+spec.label);
   expect((await feet()).position).toEqual(start.position);
   expect((await feet()).walking).toBe(false);
   await select.selectOption('');
   await expect(page.locator('.map-destination')).toHaveCount(0);
   await expect(button).toBeDisabled();
   const landmark=page.locator('.town-map-landmark[data-landmark="'+spec.target+'"]');
   if(spec.touch)await landmark.tap();
   else await landmark.click();
   await expect(select).toHaveValue(spec.target);
   expect((await feet()).position).toEqual(start.position);
   expect((await feet()).walking).toBe(false);
   const pin=page.locator('.map-destination');
   await expect(pin).toHaveText(spec.label);
   await pin.scrollIntoViewIfNeeded();
   await page.screenshot({path:out+'/'+spec.name+'-pin.png'});
   await button.scrollIntoViewIfNeeded();
   const bounds=(await button.boundingBox())!,dialog=(await page.getByRole('dialog').boundingBox())!;
   const head=(await page.locator('.dialog-head').boundingBox())!;
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   expect(bounds.y).toBeGreaterThanOrEqual(head.y+head.height-1);
   expect(bounds.y+bounds.height).toBeLessThanOrEqual(dialog.y+dialog.height);
   expect(await page.getByRole('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   await page.screenshot({path:out+'/'+spec.name+'-controls.png'});
   if(spec.touch)await button.tap();
   else await button.press('Enter');
   await expect(page.getByRole('dialog')).not.toBeVisible();
   await expect(page.locator('#feedback')).toHaveText('Walking to '+spec.label+'.');
   if(spec.name!=='short'){
    await expect.poll(async()=>(await feet()).nearby,{timeout:30000}).toBe(spec.target);
    await expect.poll(async()=>(await feet()).walking).toBe(false);
   }
   expect(api).toEqual([]);
   expect(errors).toEqual([]);
  }finally{await context.close();}
 }
});

test('favorite places stay personal and take the ordinary walk from Places',async({browser})=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage();
  const requests:string[]=[];
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))requests.push(r.url());});
  await page.addInitScript(()=>{
   if(!sessionStorage.getItem('favorite-start')){
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:69,y:19}}));
    // A stored favorite for a different shared resident must never appear in browser practice.
    localStorage.setItem('ih2:square-favorites:v1:aster',JSON.stringify(['commons-pond']));
    sessionStorage.setItem('favorite-start','1');
   }
  });
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await button('Places').tap();
  const favorites=page.getByRole('region',{name:'Favorite places',exact:true});
  await expect(favorites).toHaveCount(0);
  await page.getByText('Manage favorite places',{exact:true}).tap();
  const choose=page.getByLabel('Place to save');
  for(const id of ['commons-riverwalk','workshop','commons-orchard']){
   await choose.selectOption(id);
   await button('Save favorite').tap();
  }
  await expect(favorites).toBeVisible();
  await expect(choose).toBeDisabled();
  await expect(favorites.getByRole('button',{name:'Walk to Riverwalk',exact:true})).toBeVisible();
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await button('Places').tap();
  await expect(favorites.getByRole('button',{name:'Walk to Riverwalk',exact:true})).toBeVisible();
  await favorites.getByRole('button',{name:'Remove Orchard walk from favorites',exact:true}).tap();
  await expect(favorites.getByRole('button',{name:'Walk to Orchard walk',exact:true})).toHaveCount(0);
  const favorite=favorites.getByRole('button',{name:'Walk to Riverwalk',exact:true});
  await expect(favorite).toBeFocused();
  await page.screenshot({path:'test-results/browser/river-survey/phone-favorite-places.png'});
  await page.setViewportSize({width:1440,height:900});
  await expect(favorite).toBeVisible();
  await page.screenshot({path:'test-results/browser/river-survey/desktop-favorite-places.png'});
  await page.setViewportSize({width:320,height:640});
  await favorite.tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:20_000}).toBe('commons-riverwalk');
  await expect(button('Inspect Riverwalk')).toBeEnabled();
  await button('Inspect Riverwalk').tap();
  await expect(page.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:square-favorites:v1:aster')??'null'))).toEqual(['commons-pond']);
  expect(requests).toEqual([]);
 }finally{await context.close();}
});

test('Riverwalk practice lets a resident leave a line out and return to record the find',async({browser})=>{
 const out='test-results/browser/river-survey';mkdirSync(out,{recursive:true});
 for(const {name,width,height,touch} of [
  {name:'desktop',width:1440,height:900,touch:false},
  {name:'phone',width:320,height:640,touch:true},
  {name:'short',width:844,height:390,touch:true},
 ]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch});
  try{
   const page=await context.newPage(),errors:string[]=[],requests:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('request',req=>{if(new URL(req.url()).pathname.startsWith('/api/'))requests.push(req.url());});
   await page.addInitScript(()=>{
    const newAnimations:string[]=[];
    Object.assign(window,{__riverAnimations:newAnimations});
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(...args:Parameters<typeof animate>){
     if(this.classList.contains('river-survey-bobber'))newAnimations.push('bobber');
     if(this.hasAttribute('data-river-find'))newAnimations.push('find');
     return animate.apply(this,args);
    };
    if(sessionStorage.getItem('riverwalk-position'))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:70,y:17}}));
    sessionStorage.setItem('riverwalk-position','1');
   });
   const now=Date.now();
   await page.clock.setFixedTime(now);
   await page.goto('/');
   const nearby=()=>page.evaluate(()=>(window as any).__pilot?.snapshot().nearby);
   const state=()=>page.evaluate(()=>(window as any).__pilot.workshop());
   const animations=()=>page.evaluate(()=>(window as any).__riverAnimations as string[]);
   const sketch=page.locator('.river-survey-sketch');
   const float=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.commons.life?.riverFloat);
   const anchor={spot:'reeds',x:2310,y:371};
   const boot=async()=>{
    await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
    await expect.poll(nearby).toBe('commons-riverwalk');
   };
   const open=async()=>{
    const interact=page.locator('#interact');
    await expect(interact).toBeEnabled();
    if(touch)await interact.tap();else{await interact.focus();await page.keyboard.press('Enter');}
    await expect(page.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
   };
   await boot();
   const before=await state();
   // The resident is already at the river. Make the durable feet go stale so
   // only the confirmed cast can write the current position back.
   await page.evaluate(()=>localStorage.removeItem('ih2:pilot-position:v1'));
   await open();
   const cast=page.getByRole('button',{name:'Cast at Reed bank'});
   if(touch)await cast.tap();else await cast.press('Enter');
   const reel=page.getByRole('button',{name:'Reel in and record'});
   await expect(reel).toBeDisabled();
   await expect(sketch).toHaveAttribute('data-river','waiting');
   await expect(sketch).toHaveAttribute('data-spot','reeds');
   await expect.poll(animations).toEqual(name==='short'?[]:['bobber']);
   await expect(page.getByRole('status').filter({hasText:'Line out at Reed bank'})).toBeVisible();
   const standing=await page.evaluate(()=>({
    current:(window as any).__pilot.snapshot().position,
    saved:JSON.parse(localStorage.getItem('ih2:pilot-position:v1')??'null'),
   }));
   expect(standing.saved).toEqual({version:1,room:'square',position:standing.current});
   await page.screenshot({path:out+'/waiting-'+name+'.png'});
   await page.getByRole('button',{name:'Close panel'}).click();
   if(name!=='short'){
    await expect.poll(float).toMatchObject({...anchor,ready:false,motion:true});
    await page.screenshot({path:out+'/float-'+name+'.png'});
   }
   if(name==='desktop'){
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(float).toMatchObject({...anchor,motion:false,offset:0});
    await page.setViewportSize({width:844,height:390});
    await expect.poll(float).toBe(null);
    await page.setViewportSize({width,height});
    await expect.poll(float).toMatchObject({...anchor,motion:false,offset:0});
   }
   await page.locator('#bag').click();
   await expect(page.getByRole('dialog',{name:'Bag'}).getByRole('region',{name:'Your bag'})).toBeVisible();
   await page.getByRole('button',{name:'Close panel'}).click();
   await page.locator('#journal').click();
   const riverEntry=page.locator('[data-river-entry]');
   await expect(riverEntry).toContainText('Line out');
   await expect(riverEntry.getByRole('button',{name:'Walk to the Riverwalk'})).toBeVisible();

   await page.clock.setFixedTime(now+12000);
   await page.reload();await boot();
   if(name!=='short'){
    await expect.poll(float).toMatchObject({...anchor,ready:true});
    await page.screenshot({path:out+'/float-ready-'+name+'.png'});
   }
   await page.locator('canvas').focus();
   await page.keyboard.down('ArrowRight');
   try{await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().position.x)).toBeGreaterThan(71.65);}
   finally{await page.keyboard.up('ArrowRight');}
   if(name==='desktop')await expect.poll(float).toMatchObject({...anchor,ready:true,motion:false,offset:0});
   await page.locator('#journal').click();
   await expect(riverEntry).toContainText('Ready to reel in.');
   const returnToRiver=riverEntry.getByRole('button',{name:'Walk to the Riverwalk'});
   if(touch)await returnToRiver.tap();else await returnToRiver.press('Enter');
   await expect(page.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
   await expect(reel).toBeEnabled();
   await expect(sketch).toHaveAttribute('data-river','ready');
   expect(await animations()).toEqual([]);
   await page.screenshot({path:out+'/ready-panel-'+name+'.png'});
   if(touch)await reel.tap();else await reel.press('Enter');
   await expect.poll(animations).toEqual(name==='desktop'?[]:['find']);
   const log=page.getByRole('list',{name:'Recorded river finds'});
   await expect(log.getByRole('listitem')).toHaveCount(1);
   await expect(log).toContainText('A ribbon of pondweed');
   await expect(cast).toHaveCount(0);
   await expect(page.getByRole('dialog').locator('.river-survey')).toBeVisible();
   expect(await page.getByRole('dialog').evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
   await log.scrollIntoViewIfNeeded();
   await page.screenshot({path:out+'/recorded-'+name+'.png'});
   const leave=page.getByRole('button',{name:'Walk to the old square'});
   await leave.evaluate(button=>button.scrollIntoView({block:'center'}));
   await expect(leave).toBeInViewport({ratio:1});
   if(touch)await page.screenshot({path:out+'/leave-'+name+'.png'});
   await page.getByRole('button',{name:'Close panel'}).click();
   await expect.poll(float).toBe(null);
   await open();
   await expect(log.getByRole('listitem')).toHaveCount(1);
   expect(await state()).toEqual(before);
   if(name==='desktop'){
    const save=()=>page.evaluate(()=>localStorage.getItem('ih2:river-survey:v1'));
    const saved=await save();
    await page.evaluate(()=>{
     const set=Storage.prototype.setItem;
     Storage.prototype.setItem=function(key,value){
      if(key==='ih2:river-survey:v1')throw new DOMException('Synthetic storage failure','QuotaExceededError');
      return set.call(this,key,value);
     };
    });
    await page.getByRole('button',{name:'Cast at Bridge shadow'}).click();
    await expect(page.getByRole('status').filter({hasText:'notebook could not be saved'})).toBeVisible();
    expect(await save()).toBe(saved);
    await expect(log.getByRole('listitem')).toHaveCount(1);
   }
   expect(requests).toEqual([]);
   expect(errors).toEqual([]);
  }finally{await context.close();}
 }
});

test('illustrated Riverwalk records stay readable and do not enter the Bag', async ({browser}) => {
 const output='test-results/browser/river-survey';
 mkdirSync(output,{recursive:true});
 for (const size of [
  {name:'desktop',width:1440,height:900,text:100,touch:false},
  {name:'phone',width:320,height:640,text:100,touch:true},
  {name:'short',width:844,height:390,text:200,touch:true},
 ]) {
  const context=await browser.newContext({viewport:{width:size.width,height:size.height},hasTouch:size.touch});
  try {
   const page=await context.newPage(), art=new Set<string>(), errors:string[]=[],api:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('request',request=>{
    const path=new URL(request.url()).pathname;
    if(path.startsWith('/art/river/'))art.add(path.split('/').pop()!);
    if(path.startsWith('/api/'))api.push(path);
   });
   // Disclosed reachable spawn and fixed deadline clock only. Every find is
   // produced by deliberate real UI cast and reel actions in the new context.
   await page.addInitScript(()=>{
    if(!localStorage.getItem('ih2:pilot-position:v1')){
     localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:70,y:17}}));
    }
   });
   let now=Date.now();
   await page.clock.setFixedTime(now);
   await page.goto('/');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   await page.evaluate(scale=>document.documentElement.style.fontSize=scale+'%',size.text);
   const state=()=>page.evaluate(()=>(window as any).__pilot.workshop());
   const before=await state();
   const hit=(locator:ReturnType<typeof page.locator>)=>size.touch?locator.tap():locator.click();
   const log=page.getByRole('list',{name:'Recorded river finds'});
   await hit(page.locator('#interact'));
   const reel=page.getByRole('button',{name:'Reel in and record'});
   const findings=[
    ['Reed bank','A ribbon of pondweed','pondweed.svg'],
    ['Bridge shadow','An exceptionally wet boot','wet-boot.svg'],
    ['Shallow riffle','A young perch','perch.svg'],
   ];
   for(const [index,[spot,label,filename]] of findings.entries()){
    await hit(page.getByRole('button',{name:'Cast at '+spot,exact:true}));
    await expect(reel).toBeDisabled();
    expect(art.has(filename)).toBe(false);
    await page.clock.setFixedTime(now+=12000);
    await expect(reel).toBeEnabled();
    await hit(reel);
    const result=log.getByRole('listitem').nth(index);
    await expect(result).toContainText(label);
    await expect(result).toBeFocused();
    await expect(result).toBeInViewport({ratio:1});
    const bounds=(await result.boundingBox())!,header=(await page.locator('.dialog-head').boundingBox())!;
    expect(bounds.y).toBeGreaterThanOrEqual(header.y+header.height-1);
    await expect(result.locator('img')).toHaveAttribute('alt','');
    await expect.poll(()=>result.locator('img').evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
   }
   await expect(log.getByRole('listitem')).toHaveCount(3);
   expect([...art].sort()).toEqual(['perch.svg','pondweed.svg','wet-boot.svg']);
   expect(await log.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   await log.scrollIntoViewIfNeeded();
   await page.screenshot({path:output+'/all-findings-'+size.name+'.png'});
   if(size.name==='short'){
    const visibleBelowHeader=async (item:ReturnType<typeof page.locator>)=>{
     await item.evaluate(el=>{
      const dialog=el.closest('dialog')!, header=dialog.querySelector('.dialog-head')!;
      dialog.scrollTop+=el.getBoundingClientRect().top-header.getBoundingClientRect().bottom-8;
     });
     const bounds=(await item.boundingBox())!, header=(await page.locator('.dialog-head').boundingBox())!;
     expect(bounds.y).toBeGreaterThanOrEqual(header.y+header.height);
     expect(bounds.y+bounds.height).toBeLessThanOrEqual(size.height);
    };
    for(const item of await log.getByRole('listitem').all())await visibleBelowHeader(item);
    const exit=page.getByRole('button',{name:'Walk to the old square'});
    await visibleBelowHeader(exit);
    await page.screenshot({path:output+'/completed-exit-short.png'});
   }
   await page.reload();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   await hit(page.locator('#journal'));
   const folio=page.locator('[data-river-journal]');
   const caption=folio.locator('summary');
   await expect(caption).toHaveText('Riverwalk finds · 3 of 3');
   await hit(caption);
   const journalFinds=folio.getByRole('list',{name:'Riverwalk journal finds'});
   await expect(journalFinds.getByRole('listitem')).toHaveCount(3);
   for(const [,name] of findings)await expect(journalFinds).toContainText(name);
   expect(await journalFinds.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   await caption.scrollIntoViewIfNeeded();
   await page.screenshot({path:output+'/journal-findings-'+size.name+'.png'});
   await hit(page.getByRole('button',{name:'Close panel'}));
   if(size.name==='phone')await page.route('**/art/river/wet-boot.svg',route=>route.abort());

   await hit(page.locator('#interact'));
   await expect(log.getByRole('listitem')).toHaveCount(3);
   if(size.name==='phone'){
    const boot=log.getByRole('listitem').filter({hasText:'An exceptionally wet boot'});
    await expect(boot.locator('img')).toBeHidden();
    await expect(boot).toContainText('right is still under investigation');
   }
   expect(await state()).toEqual(before);
   expect(errors).toEqual([]);
   expect(api).toEqual([]);
  }finally{
   await context.close();
  }
 }
});

test('only an earned river print can decorate a private workshop, with durable removal',async({browser})=>{
 const output=process.env.QA_EVIDENCE_DIR??'test-results/browser/river-survey';
 mkdirSync(output,{recursive:true});
 const record=JSON.stringify({version:1,recorded:['reeds','bridge'],cast:null});
 for(const size of [
  {name:'desktop',width:1440,height:900,text:100,touch:false},
  {name:'phone',width:320,height:640,text:100,touch:true},
  {name:'short',width:844,height:390,text:200,touch:true},
 ]){
  const context=await browser.newContext({viewport:{width:size.width,height:size.height},hasTouch:size.touch});
  try{
   await context.addInitScript(({record,inWorkshop})=>{
    if(!localStorage.getItem('ih2:river-survey:v1'))localStorage.setItem('ih2:river-survey:v1',record);
    if(inWorkshop&&!localStorage.getItem('ih2:pilot-position:v1'))localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:11}}));
   },{record,inWorkshop:size.name!=='phone'});
   const page=await context.newPage(),errors:string[]=[],api:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
   const read=(key:string)=>page.evaluate(key=>localStorage.getItem(key),key);
   const art=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.workshopPrint);
   const hit=(control:ReturnType<typeof page.locator>)=> size.touch?control.tap():control.press('Enter');
   const button=(name:string)=>page.getByRole('button',{name,exact:true});
   const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   async function openFolio(){
    await hit(page.locator('#journal'));
    await hit(page.locator('[data-workshop-prints] summary'));
    await expect(page.getByRole('combobox',{name:'Choose a workshop print'})).toBeVisible();
   }
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await ready();
   await page.evaluate(scale=>document.documentElement.style.fontSize=scale+'%',size.text);
   const before=await read('ih2:workshop:v2');
   await openFolio();
   const choice=page.getByRole('combobox',{name:'Choose a workshop print'});
   await expect(choice.locator('option')).toHaveText(['A ribbon of pondweed','An exceptionally wet boot']);
   expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   await choice.selectOption('bridge');
   await expect(button('Take print down')).toBeDisabled();
   await hit(button('Display print'));
   await expect(page.getByText('On display · An exceptionally wet boot')).toBeVisible();
   await expect.poll(()=>read('ih2:river-print:v1')).toBe('bridge');
   await page.screenshot({path:output+'/river-print-panel-'+size.name+'.png'});
   if(size.name==='phone')await hit(button('See it in the workshop'));
   else await hit(button('Close panel'));
   await expect.poll(art,{timeout:30000}).toBe('bridge');
   const bounds=await page.locator('canvas').boundingBox();
   const print=await page.evaluate(()=>(window as any).__pilot.screenPoint(11.85,9.6));
   expect(print.x-45).toBeGreaterThan(0);
   expect(print.x+45).toBeLessThan(bounds!.width);
   expect(print.y-36).toBeGreaterThan(0);
   expect(print.y+48).toBeLessThan(bounds!.height);
   await page.screenshot({path:output+'/river-print-wall-'+size.name+'.png'});
   if(size.touch){
    await page.touchscreen.tap(bounds!.x+print.x,bounds!.y+print.y);
   }else{
    await hit(page.locator('#places'));
    await hit(page.locator('[data-destination=workshop-print]'));
    await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('workshop-print');
    await hit(page.locator('#interact'));
   }
   const inspected=page.getByRole('dialog',{name:'An exceptionally wet boot',exact:true});
   await expect(inspected).toBeVisible();
   await expect(inspected).toContainText('The right is still under investigation.');
   await expect(inspected.locator('.workshop-print-inspection p')).toBeInViewport({ratio:1});
   await expect(inspected.getByRole('button',{name:'Close panel'})).toBeInViewport();
   await page.screenshot({path:output+'/river-print-inspect-'+size.name+'.png'});
   await hit(button('Close panel'));
   await page.reload();
   await ready();
   await expect.poll(art).toBe('bridge');
   await openFolio();
   if(size.name==='phone'){
    await page.evaluate(()=>{
     const set=Storage.prototype.setItem;
     Storage.prototype.setItem=function(key,value){
      if(key==='ih2:river-print:v1')throw new DOMException('Test print write failure','QuotaExceededError');
      return set.call(this,key,value);
     };
    });
    await choice.selectOption('reeds');
    await hit(button('Display print'));
    await expect(page.getByText('The print change could not be saved.')).toBeVisible();
    await expect.poll(art).toBe('bridge');
    expect(await read('ih2:river-print:v1')).toBe('bridge');
   }
   await hit(button('Take print down'));
   await expect(page.getByText('Print taken down.')).toBeVisible();
   await expect.poll(art).toBeNull();
   await hit(button('Close panel'));
   await hit(page.locator('#places'));
   await expect(page.locator('[data-destination=workshop-print]')).toHaveCount(0);
   expect(await read('ih2:river-print:v1')).toBeNull();
   expect(await read('ih2:river-survey:v1')).toBe(record);
   expect(await read('ih2:workshop:v2')).toBe(before);
   expect(errors).toEqual([]);
   expect(api).toEqual([]);
  }finally{await context.close();}
 }
});

test('the first harvested marigold earns a print without spending the flower',async({browser})=>{
 const output=process.env.QA_EVIDENCE_DIR??'test-results/browser/marigold-print';
 mkdirSync(output,{recursive:true});
 const plantedAt=Date.now()-CROP_DEFS.marigold.durationMs-1000;
 const initial=createWorkshop(plantedAt);
 const bed=applyWorkshop(initial,{kind:'garden',gardenAction:{action:'plant',bed:0,crop:'marigold'},
  id:'print-grown-flower',expectedRevision:initial.revision},plantedAt);
 expect(bed.ok).toBe(true);
 for(const size of [{name:'desktop',width:1440,height:900,touch:false},{name:'phone',width:320,height:640,touch:true}]){
  const context=await browser.newContext({viewport:{width:size.width,height:size.height},hasTouch:size.touch});
  try{
   await context.addInitScript(workshop=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',workshop);
   },JSON.stringify(bed.state));
   const page=await context.newPage(),errors:string[]=[],api:string[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
   const read=(key:string)=>page.evaluate(key=>localStorage.getItem(key),key);
   const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   const art=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.workshopPrint);
   const hit=(control:ReturnType<typeof page.locator>)=>size.touch?control.tap():control.press('Enter');
   const button=(name:string)=>page.getByRole('button',{name,exact:true});
   const folio=page.locator('[data-workshop-prints]');
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await ready();
   await hit(page.locator('#journal'));
   await expect(folio).toBeHidden();
   await hit(button('Your allotment · crops, markers & quests'));
   await hit(button('Walk to the beds'));
   const harvest=button('Harvest · 1 produce + 1 seed');
   await expect(harvest).toBeEnabled({timeout:25000});
   await expect(button('Preview your marigold print')).toBeHidden();
   await hit(harvest);
   await expect(page.locator('.garden-status')).toContainText('A new flower print is in Journal');
   const held=await read('ih2:workshop:v2');
   expect(JSON.parse(held!).garden.produce.marigold).toBe(1);
   expect(await read('ih2:river-print:v1')).toBeNull();
   await hit(button('Preview your marigold print'));
   await expect(folio.getByRole('combobox')).toBeFocused();
   await expect(folio.getByRole('combobox')).toHaveValue('marigold');
   await expect(folio.locator('option')).toHaveText(['A marigold on leave']);
   await expect(folio.locator('.workshop-print-preview')).toHaveAttribute('src','/art/garden/pressed-marigold.svg');
   await hit(button('Display print'));
   await expect(folio.getByText('On display · A marigold on leave')).toBeVisible();
   await button('Display print').scrollIntoViewIfNeeded();
   await page.screenshot({path:output+'/marigold-print-panel-'+size.name+'.png'});
   await hit(button('See it in the workshop'));
   await expect.poll(art,{timeout:35000}).toBe('marigold');
   await page.screenshot({path:output+'/marigold-print-workshop-'+size.name+'.png'});
   await page.reload();
   await ready();
   await expect.poll(art).toBe('marigold');
   expect(await read('ih2:workshop:v2')).toBe(held);
   expect(await read('ih2:river-survey:v1')).toBeNull();
   expect(errors).toEqual([]);
   expect(api).toEqual([]);
  }finally{await context.close();}
 }
});

test('Founders’ Pond field walk preserves each observation and awards a chosen print',async({browser})=>{
 test.setTimeout(90_000);
 const output=process.env.QA_EVIDENCE_DIR??'test-results/browser/pond-watch';
 mkdirSync(output,{recursive:true});
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage(),errors:string[]=[],requests:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))requests.push(request.url());});
  // Only starting feet and a one-shot simulated storage refusal are fixtures.
  await page.addInitScript(()=>{
   if(!localStorage.getItem('ih2:pilot-position:v1'))localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:69,y:68}}));
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key==='ih2:pond-watch:v1'&&(window as any).failPondSave)throw new DOMException('Isolated test refusal','QuotaExceededError');
    return original.call(this,key,value);
   };
  });
  const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const read=(key:string)=>page.evaluate(key=>localStorage.getItem(key),key);
  const open=()=>page.locator('#interact').tap();
  const close=()=>button('Close panel').tap();
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await ready();
  await expect.poll(()=>read('ih2:workshop:v2')).not.toBeNull();
  const workshop=await read('ih2:workshop:v2');
  await open();
  await expect(page.getByRole('dialog',{name:'Founders’ pond'})).toBeVisible();
  await button('Walk to Reed hide').tap();
  await expect(button('Moorhen')).toBeVisible({timeout:10000});
  await expect(page.locator('.pond-watch-study img')).toBeInViewport({ratio:1});
  await page.screenshot({path:output+'/pond-reed-phone.png'});
  await button('Dragonfly').tap();
  await expect(page.locator('.pond-watch-status')).toContainText('Look at the clue again');
  expect(await read('ih2:pond-watch:v1')).toBeNull();
  await page.evaluate(()=>(window as any).failPondSave=true);
  await button('Moorhen').tap();
  await expect(page.locator('.pond-watch-status')).toContainText('could not be saved');
  expect(await read('ih2:pond-watch:v1')).toBeNull();
  await page.evaluate(()=>(window as any).failPondSave=false);
  await button('Moorhen').tap();
  await expect(page.locator('.pond-watch-progress')).toHaveText('1 of 3 observations saved');
  await expect(button('Preview your pond print')).toHaveCount(0);
  await close();
  await page.reload();
  await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('pond-reeds');
  await open();
  await expect(page.locator('.pond-watch-progress')).toHaveText('1 of 3 observations saved');
  await button('Walk to Water lookout').tap();
  await expect(button('Water strider')).toBeVisible({timeout:10000});
  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await button('Water strider').press('Enter');
  await expect(page.locator('.pond-watch-status')).toBeFocused();
  await expect(page.locator('.pond-watch-status')).toBeInViewport({ratio:1});
  await expect(button('Walk to Sunny bank')).toBeInViewport({ratio:1});
  await page.screenshot({path:output+'/pond-water-short.png'});
  await button('Walk to Sunny bank').press('Enter');
  await expect(button('Dragonfly')).toBeVisible({timeout:10000});
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate(()=>document.documentElement.style.fontSize='100%');
  await button('Dragonfly').press('Enter');
  await expect(page.locator('.pond-watch-progress')).toHaveText('3 of 3 observations saved');
  const pond=await read('ih2:pond-watch:v1');
  expect(JSON.parse(pond!).recorded).toEqual(['pond-reeds','pond-water','pond-bank']);
  await expect(button('Preview your pond print')).toBeVisible();
  await expect(page.locator('#feedback')).toHaveText('At Sunny bank.');
  await expect(page.locator('#stop-assisted-walk')).toBeHidden();
  await page.screenshot({path:output+'/pond-bank-desktop.png'});
  await button('Preview your pond print').press('Enter');
  await expect(page.getByRole('combobox',{name:'Choose a workshop print'})).toHaveValue('pond');
  expect(await read('ih2:river-print:v1')).toBeNull();
  await button('Display print').press('Enter');
  await button('See it in the workshop').press('Enter');
  const display=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.workshopPrint);
  await expect.poll(display,{timeout:35000}).toBe('pond');
  await page.reload();
  await ready();
  await expect.poll(display).toBe('pond');
  expect(await read('ih2:pond-watch:v1')).toBe(pond);
  expect(await read('ih2:workshop:v2')).toBe(workshop);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('A shared Riverwalk line survives reload and records privately on the phone',async({browser},info)=>{
 test.setTimeout(65_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,neighbor]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const own=(name:string)=>owner.getByRole('button',{name,exact:true});
 const errors:string[]=[];
 const confirmed=()=>owner.evaluate(()=>(window as any).__pilot.town());
 try{
  await Promise.all([owner,neighbor].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  }));
  await own('Purlbank').tap();
  await neighbor.getByRole('button',{name:'Bankside',exact:true}).click();
  await Promise.all([owner,neighbor].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  const before=(await confirmed()).workshop;
  await owner.locator('#interact').tap();
  await expect(owner.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
  await own('Cast at Reed bank').tap();
  const reel=own('Reel in and record');
  await expect(reel).toBeDisabled();
  const line=(await confirmed()).riverSurvey.cast;
  expect(line).toMatchObject({spot:'reeds'});
  await owner.screenshot({path:info.outputPath('phone-shared-river-cast.png')});
  await own('Close panel').tap();
  await own('Journal').tap();
  const entry=owner.locator('[data-river-entry]');
  await expect(entry).toContainText(/Line out|Ready to reel in/);
  await owner.reload();
  await expect.poll(async()=>(await confirmed())?.riverSurvey.cast).toEqual(line);
  await own('Journal').tap();
  await expect(entry).toContainText('Ready to reel in.',{timeout:15_000});
  await entry.getByRole('button',{name:'Walk to the Riverwalk'}).tap();
  await expect(reel).toBeEnabled();
  await reel.tap();
  const book=owner.getByRole('list',{name:'Recorded river finds'});
  await expect(book).toContainText('A ribbon of pondweed');
  await expect(book.getByRole('listitem')).toBeFocused();
  await owner.screenshot({path:info.outputPath('phone-shared-river-find.png')});
  const after=await confirmed();
  expect(after.workshop.inventory).toEqual(before.inventory);
  expect(after.workshop.job).toEqual(before.job);
  expect(after.riverSurvey).toEqual({version:1,cast:null,recorded:['reeds']});
  expect(await owner.evaluate(()=>localStorage.getItem('ih2:river-survey:v1'))).toBeNull();
  await neighbor.locator('#interact').click();
  await expect(neighbor.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
  await expect(neighbor.getByRole('button',{name:'Cast at Reed bank'})).toBeEnabled();
  await expect(neighbor.getByRole('list',{name:'Recorded river finds'}).getByRole('listitem')).toHaveCount(0);
  const neighborRecord=await neighbor.evaluate(()=>(window as any).__pilot.town().riverSurvey);
  expect(neighborRecord).toBeUndefined();
  await neighbor.screenshot({path:info.outputPath('desktop-shared-river-ready.png')});
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('The third shared Riverwalk find earns a private pin that can be worn in town',async({browser},info)=>{
 test.setTimeout(55_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,neighbor]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const own=(name:string)=>owner.getByRole('button',{name,exact:true});
 const peer=(name:string)=>neighbor.getByRole('button',{name,exact:true});
 const pinned=()=>neighbor.evaluate(()=>(window as any).__pilot.metrics().visual.wornWaterlinePins);
 const errors:string[]=[];
 try{
  await Promise.all([owner,neighbor].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
   await page.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  }));
  await own('Pebble').tap();await peer('Brookwatch').click();
  await Promise.all([owner,neighbor].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await owner.locator('#interact').tap();
  await own('Reel in and record').tap();
  const openPin=own('Open Gear · Waterline Pin');
  await expect(openPin).toBeFocused();
  await expect(openPin).toBeInViewport({ratio:1});
  await expect.poll(pinned).toMatchObject({peers:[]});
  await openPin.tap();
  const wear=own('Wear Riverwalk Waterline Pin');
  await expect(wear).toBeFocused();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect(owner.locator('[data-waterline-pin]')).toContainText('Completed all three Riverwalk survey finds');
  await wear.scrollIntoViewIfNeeded();
  await expect(wear).toBeInViewport();
  await owner.screenshot({path:info.outputPath('phone-waterline-pin.png')});
  await wear.tap();
  await expect(owner.locator('[data-bag-gear-slot=pin]')).toContainText('Riverwalk Waterline Pin');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=waterline-pin]')).toHaveAttribute('href','/art/river/waterline-pin.svg');
  await expect.poll(pinned).toMatchObject({peers:['river-pebble']});
  await peer('Places').click();
  await neighbor.locator('.nearby-outfits summary').click();
  await peer('See Pebble’s outfit').click();
  await expect(neighbor.locator('.resident-outfit')).toContainText('Riverwalk Waterline Pin');
  await expect(neighbor.locator('.resident-outfit [data-outfit-layer=waterline-pin]')).toBeVisible();
  await neighbor.screenshot({path:info.outputPath('desktop-waterline-pin.png')});
  await own('Close panel').tap();await owner.reload();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.town()?.riverSurvey.pinWorn)).toBe(true);
  await own('Bag').tap();
  await owner.locator('[data-bag-pocket=equipment]').tap();
  await own('Inspect Riverwalk Waterline Pin').tap();
  await own('Pack Riverwalk Waterline Pin').tap();
  await expect.poll(pinned).toMatchObject({peers:[]});
  await expect(neighbor.locator('.resident-outfit')).not.toContainText('Riverwalk Waterline Pin');
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('Shared Pond Watch earns a print and a craftable Committee Wind Chime',async({browser,request},info)=>{
 test.setTimeout(170_000);
 const game=process.env.IH2_RUNNER_GAME??'http://127.0.0.1:4231';
 const clock=process.env.IH2_RUNNER_CLOCK??'http://127.0.0.1:4232';
 if(!['http://127.0.0.1:4231|http://127.0.0.1:4232','http://127.0.0.1:4270|http://127.0.0.1:4272'].includes(game+'|'+clock))
  throw Error('Use the assigned disposable furnishing ports.');
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const page=await phone.newPage(),errors:string[]=[];
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const town=()=>page.evaluate(()=>(window as any).__pilot.town());
 try{
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Kettle').tap();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  const initial=(await town()).workshop;
  await page.locator('#interact').tap();
  await expect(page.getByRole('heading',{name:'Pond field walk'})).toBeVisible();
  await button('Walk to Reed hide').tap();
  await expect(page.getByRole('dialog',{name:'Reed hide'})).toBeVisible({timeout:20_000});
  await button('Dragonfly').tap();
  await expect(page.locator('.pond-watch-status')).toContainText('Look at the clue again');
  expect((await town()).pondWatch).toBeUndefined();
  await button('Moorhen').tap();
  await expect(page.locator('.pond-watch-progress')).toHaveText('1 of 3 observations saved');
  await button('Walk to Water lookout').tap();
  await expect(page.getByRole('dialog',{name:'Water lookout'})).toBeVisible({timeout:20_000});
  await button('Close panel').tap();
  await expect.poll(()=>visiblePondSubject(page,'strider')).toBe(true);
  await page.screenshot({path:info.outputPath('phone-pond-strider.png')});
  await page.locator('#interact').tap();
  await expect(page.getByRole('dialog',{name:'Water lookout'})).toBeVisible();
  await button('Water strider').tap();
  await expect(page.locator('.pond-watch-progress')).toHaveText('2 of 3 observations saved');
  await page.screenshot({path:info.outputPath('phone-pond-watch.png')});
  await button('Walk to Sunny bank').tap();
  await expect(page.getByRole('dialog',{name:'Sunny bank'})).toBeVisible({timeout:20_000});
  await button('Close panel').tap();
  await expect.poll(()=>visiblePondSubject(page,'dragonfly')).toBe(true);
  await page.screenshot({path:info.outputPath('phone-pond-dragonfly.png')});
  await page.locator('#interact').tap();
  await expect(page.getByRole('dialog',{name:'Sunny bank'})).toBeVisible();
  await button('Dragonfly').tap();
  await expect(page.locator('.pond-watch-progress')).toHaveText('3 of 3 observations saved');
  await expect(button('Walk to the chime recipe')).toBeVisible();
  await button('Preview your pond print').tap();
  await expect(page.getByRole('img',{name:'Pond field print showing a moorhen, water strider and dragonfly'})).toBeVisible();
  await expect(button('Find my home')).toBeVisible();
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:info.outputPath('desktop-pond-print.png')});
  await page.reload();
  await expect.poll(async()=>(await town())?.pondWatch.recorded).toEqual(['pond-reeds','pond-water','pond-bank']);
  await button('Journal').tap();
  await expect(page.locator('[data-pond-watch-journal]')).toContainText('3 of 3');
  expect((await town()).workshop.inventory).toEqual(initial.inventory);
  expect((await town()).workshop.job).toEqual(initial.job);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:pond-watch:v1'))).toBeNull();
  await page.setViewportSize({width:320,height:660});
  await button('Walk to the chime recipe').tap();
  await expect(page.getByRole('dialog',{name:'Your work bench'})).toBeVisible({timeout:45_000});
  const recipe=page.locator('[data-recipe-card=committee-wind-chime]');
  await expect(recipe).toContainText('2 scrap · 1 timber · 1 supplies');
  await expect(recipe).toContainText('1 real hour');
  await expect(recipe).toContainText('Set it outdoors in your yard.');
  await button('Make Committee Wind Chime').scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-pond-chime-recipe.png')});
  await button('Make Committee Wind Chime').tap();
  await expect.poll(async()=>(await town()).workshop.job?.recipe).toBe('committee-wind-chime');
  const started=(await town()).workshop;
  expect(started.job.readyAt-started.job.startedAt).toBe(3_600_000);
  expect(started.inventory).toEqual({scrap:initial.inventory.scrap-2,timber:initial.inventory.timber-1,supplies:initial.inventory.supplies-1});
  await expect(page.locator('[data-claim]')).toBeDisabled();
  expect((await request.post(clock+'/advance-six-hours')).ok()).toBe(true);
  await page.reload();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await page.locator('#interact').tap();
  await expect(page.locator('[data-claim]')).toBeEnabled();
  await page.locator('[data-claim]').tap();
  await expect.poll(async()=>(await town()).workshop.owned['committee-wind-chime']).toBe(1);
  await page.locator('[data-bench-bag]').tap();
  const item=page.locator('[data-bag-item=committee-wind-chime]');
  await expect(item).toContainText('Workshop bench after Pond Watch');
  const route=item.getByRole('button',{name:'Choose a yard spot for Committee Wind Chime',exact:true});
  await expect(route).toBeFocused();
  await page.screenshot({path:info.outputPath('phone-pond-chime-bag.png')});
  await route.tap();
  const spot=page.locator('[data-yard-slot=front-left][data-yard-prop=committee-wind-chime]');
  await expect(spot).toBeFocused({timeout:40_000});
  await spot.tap();
  await expect.poll(async()=>(await town()).plot.yard['front-left']).toBe('committee-wind-chime');
  await button('Walk to your home').tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:45_000}).toBe('home');
  await button('Places').tap();
  await page.locator('[data-destination=home-door]').tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('home-door');
  await page.locator('#interact').tap();
  await expect.poll(async()=>(await town())?.position?.room,{timeout:15000}).toBe('neighborhood');
  // The server can acknowledge the door before the street has rendered.
  // On reload even the pilot may still be mounting. Wait for the actual item.
  const chime=()=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.neighborhood?.yardItems?.some(
   (item:any)=>item.texture==='home-committee-wind-chime-world'));
  await expect.poll(chime).toBe(true);
  await page.screenshot({path:info.outputPath('phone-pond-chime-yard.png')});
  await page.setViewportSize({width:1440,height:900});
  await page.reload();
  await expect.poll(chime).toBe(true);
  await page.screenshot({path:info.outputPath('desktop-pond-chime-yard.png')});
  expect(errors).toEqual([]);
 }finally{await phone.close();}
});

test('Completed Riverwalk opens a River Reed Runner that can be crafted and placed',async({browser,request},info)=>{
 test.setTimeout(110_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const page=await phone.newPage();
 const game=process.env.IH2_RUNNER_GAME??'http://127.0.0.1:4231';
 const clock=process.env.IH2_RUNNER_CLOCK??'http://127.0.0.1:4232';
 if(!['http://127.0.0.1:4231|http://127.0.0.1:4232','http://127.0.0.1:4270|http://127.0.0.1:4272'].includes(game+'|'+clock))
  throw Error('Use the assigned disposable river furnishing ports.');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const town=()=>page.evaluate(()=>(window as any).__pilot.town());
 const placed=()=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.home?.furniture);
 const errors:string[]=[];
 try{
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Reed Weaver').tap();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await page.locator('#interact').tap();
  const pattern=button('Walk to make a River Reed Runner');
  await expect(pattern).toBeHidden();
  const original=(await town()).workshop;
  await button('Reel in and record').tap();
  await expect(pattern).toBeVisible();
  await expect(page.locator('.river-survey-status')).toContainText('River Reed Runner pattern earned');
  expect((await town()).workshop.inventory).toEqual(original.inventory);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await pattern.evaluate(action=>action.scrollIntoView({block:'center',inline:'nearest'}));
  await expect.poll(()=>page.locator('#panel').evaluate(panel=>panel.scrollWidth<=panel.clientWidth)).toBe(true);
  await expect(pattern).toBeInViewport({ratio:1});
  for(const title of [page.locator('#panel-title'),page.locator('[data-river-find=reeds] strong')]){
   await expect(title).toBeAttached();
   const fullWords=await title.evaluate(element=>{
    const node=element.firstChild!;
    return [...node.textContent!.matchAll(/\S+/g)].every(word=>{
     const range=document.createRange();
     range.setStart(node,word.index!);
     range.setEnd(node,word.index!+word[0].length);
     return range.getClientRects().length===1;
    });
   });
   expect(fullWords).toBe(true);
  }
  await page.screenshot({path:info.outputPath('phone-river-runner-pattern.png')});
  await pattern.tap();
  await expect(page.getByRole('dialog',{name:'Your work bench'})).toBeVisible({timeout:45_000});
  const recipe=page.locator('[data-recipe-card=river-reed-runner]');
  await expect(recipe).toContainText('1 timber · 1 supplies');
  await expect(recipe).toContainText('45m real time');
  expect((await town()).workshop.inventory).toEqual(original.inventory);
  await button('Make River Reed Runner').tap();
  await expect.poll(async()=>(await town())?.workshop.job?.recipe).toBe('river-reed-runner');
  const {workshop}=await town();
  expect(workshop.job.readyAt-workshop.job.startedAt).toBe(45*60_000);
  expect(workshop.inventory).toEqual({...original.inventory,timber:original.inventory.timber-1,supplies:original.inventory.supplies-1});
  await expect(page.locator('[data-claim]')).toBeDisabled();
  const outing=page.locator('[data-bench-outing]');
  await expect(outing.getByRole('heading',{name:'A short trip outside'})).toBeVisible();
  const outside=outing.getByRole('button',{name:/Walk to the .*tree/});
  await outside.evaluate(action=>action.scrollIntoView({block:'center',inline:'nearest'}));
  await expect(outside).toBeInViewport({ratio:1});
  const layout=await outside.evaluate(button=>{
   const words=document.createRange();
   words.selectNodeContents(button);
   const heading=button.closest('dialog')!.querySelector('.dialog-head')!;
   return {lines:words.getClientRects().length,header:heading.getBoundingClientRect().height};
  });
  expect(layout.lines).toBeLessThanOrEqual(3);
  expect(layout.header).toBeLessThan(100);
  await page.screenshot({path:info.outputPath('phone-river-runner-outing.png')});
  expect((await town()).workshop.job).toEqual(workshop.job);

  expect((await request.post(clock+'/advance-six-hours')).ok()).toBe(true);
  await page.reload();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await page.locator('#interact').tap();
  await expect(page.locator('[data-claim]')).toBeEnabled();
  await page.locator('[data-claim]').tap();
  await button('Open bag').tap();
  await expect(page.locator('[data-bag-item=river-reed-runner]')).toContainText('River Reed Runner');
  await button('Arrange furniture').tap();
  await page.getByLabel('Furniture to place').selectOption('river-reed-runner');
  await page.locator('[data-slot=north-west]').tap();
  await button('Place here').tap();
  await expect.poll(async()=>(await town())?.workshop.placements['north-west']).toBe('river-reed-runner');
  await button('Close panel').tap();
  await expect.poll(placed).toEqual(expect.arrayContaining([expect.objectContaining({texture:'home-river-reed-runner-world',alpha:1})]));
  await page.screenshot({path:info.outputPath('phone-river-runner-placed.png')});
  await page.setViewportSize({width:1440,height:900});
  await page.reload();
  await expect.poll(placed).toEqual(expect.arrayContaining([expect.objectContaining({texture:'home-river-reed-runner-world',alpha:1})]));
  await page.screenshot({path:info.outputPath('desktop-river-runner-placed.png')});
  expect((await town()).workshop.inventory).toEqual(workshop.inventory);
  expect(errors).toEqual([]);
 }finally{await phone.close();}
});

for(const [width,spot] of [[360,'riffle'],[390,'bridge'],[1280,'reeds']] as const){
 test('Tap the actual float · early, ready and reloaded · '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height:800},hasTouch:true,reducedMotion:width===390?'reduce':'no-preference'});
  const now=Date.now(),key='ih2:river-survey:v1';
  try{
   await p.clock.setFixedTime(now);
   await p.addInitScript(({now,spot,key})=>{
    if(localStorage.getItem(key))return;
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:70,y:17}}));
    localStorage.setItem(key,JSON.stringify({version:1,recorded:[],cast:{spot,readyAt:now+12000}}));
   },{now,spot,key});
   await p.goto('/');
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);
   const float=()=>p.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.commons?.life?.riverFloat);
   const tap=async()=>{
    const pos=await p.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x/32-.5,y/32-.5),await float());
    await p.locator('canvas').first().tap({position:pos});
   };
   await expect.poll(float).toMatchObject({spot,ready:false});
   await tap();
   await expect(p.getByRole('button',{name:'Reel in and record'})).toBeDisabled();
   await p.clock.setFixedTime(now+13000);
   await expect.poll(float).toMatchObject({ready:true});
   expect((await read()).recorded).toEqual([]);
   await p.getByRole('button',{name:'Close panel'}).tap();
   await p.screenshot({path:info.outputPath('bite.png')});
   await tap();
   await expect.poll(read).toEqual({version:1,cast:null,recorded:[spot]});
   await expect(p.locator('dialog[open] [data-river-find="'+spot+'"]')).toBeVisible();
   await p.reload();
   await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   expect(await float()).toBeNull();
   expect((await read()).recorded).toEqual([spot]);
   const tin=await p.evaluate(()=>(window as any).__pilot.screenPoint(2350/32-.5,444/32-.5));
   await p.locator('canvas').first().tap({position:tin});
   await expect(p.getByRole('heading',{name:'Borrow a rod'})).toBeVisible();
   expect((await read()).recorded).toEqual([spot]);
  }finally{await p.close();}
 });
}
