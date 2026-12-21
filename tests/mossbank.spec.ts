import {GRAFT_MS,VALLEY_GRAFT_KEY} from '../src/game/valley-graft.ts';
import {expect,test,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {MOSSBANK_VALLEY_FRONT,VALLEY_STOPS} from '../src/game/hidden-valley-room.ts';
import {MOSSBANK_KEY} from '../src/game/mossbank.ts';
import {VALLEY_PRINT_KEY} from '../src/game/valley-print.ts';
import {MOSSBANK_FRONT} from '../src/game/mossbank-room.ts';

const output=process.env.QA_EVIDENCE_DIR??'test-results/browser';
type MossbankVisual={worker:string|null;ripples:{x:number;y:number}[]};
function regionalVisual(page:Page){
 return page.evaluate(()=>(window as Window&{
  __pilot?:{metrics():{visual:{mossbank:MossbankVisual}}};
 }).__pilot?.metrics().visual.mossbank);
}
function nearby(page:Page){
 return page.evaluate(()=> (window as Window&{__pilot?:{snapshot():{nearby:string}}}).__pilot?.snapshot().nearby);
}

for(const shape of [{name:'desktop',width:1440,height:900,touch:false},{name:'phone',width:320,height:640,touch:true},{name:'short200',width:844,height:390,touch:true}]){
 test('Mossbank road and optional sawmill survey · '+shape.name,async({browser})=>{
  test.setTimeout(90000);
  mkdirSync(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch});
  const page=await context.newPage();
  const errors:string[]=[],api:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
  const press=async(name:string)=>{
   const button=page.getByRole('button',{name,exact:true});
   if(shape.touch)await button.tap();else await button.click();
  };
  const room=async(name:string)=>{
   await expect(page.locator('canvas')).toBeVisible();
   await expect(page.locator('#location')).toHaveAttribute('data-room',name,{timeout:45000});
  };
  const take=(name:string)=>page.screenshot({path:output+'/mossbank-'+shape.name+'-'+name+'.png'});
  const visual=()=>regionalVisual(page);

  try{
   // Start beside the road in a fresh browser save. No quest, bait, items or combat result is seeded.
   await page.addInitScript(front=>{
    if(!localStorage.getItem('ih2:pilot-position:v1')){
     localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:front.x-2.25,y:front.y+1.2}}));
    }
   },MOSSBANK_FRONT);
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await room('square');
   if(shape.name==='short200')await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   const original=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   await take('sign');
   if(shape.name==='desktop'){
    const canvas=page.locator('canvas');
    const position=await page.evaluate(p=>{
     const pilot=(window as Window&{__pilot?:{screenPoint(x:number,y:number):{x:number;y:number}}}).__pilot!;
     return pilot.screenPoint(p.x,p.y-.6);
    },MOSSBANK_FRONT);
    await canvas.click({position});
   }else{
    await press('Places');
    await page.getByRole('searchbox',{name:'Find a place'}).fill('mossbank');
    await page.getByRole('region',{name:'Matching places'}).locator('[data-destination=mossbank-road]').tap();
    await expect.poll(()=>nearby(page)).toBe('mossbank-road');
    await press('Enter Mossbank');
   }
   await room('mossbank');
   await expect.poll(async()=>(await visual())?.worker).toBe('mossbank-wren');
   await expect(page.locator('[data-room-frame]')).toHaveCount(0);
   await take('arrival');
   await press('Places');
   const openMap=page.getByText('Mossbank map',{exact:true});
   if(shape.touch)await openMap.tap();else await openMap.press('Enter');
   const map=page.getByRole('navigation',{name:'Mossbank map destinations'});
   await expect(map.getByRole('button')).toHaveCount(5);
   const playerPin=map.locator('.mossbank-map-player');
   await expect(playerPin).toBeVisible();
   const floor=map.locator('img');
   await expect(floor).toHaveAttribute('src','/art/mossbank/ground-water.svg');
   await expect.poll(()=>floor.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
   const view=(await map.boundingBox())!,art=(await floor.boundingBox())!;
   expect(Math.abs(view.width-art.width-4)).toBeLessThan(1);
   expect(Math.abs(view.height-art.height-4)).toBeLessThan(1);
   const road=(await map.locator('[data-map-destination=mossbank-return]').boundingBox())!;
   const player=(await playerPin.boundingBox())!;
   expect(player.y+player.height).toBeLessThan(road.y+road.height/3);
   await take('places-map');
   const millPin=map.getByRole('button',{name:'Walk to Wren · sawmill'});
   if(shape.touch)await millPin.tap();else await millPin.press('Enter');
   await expect(page.getByRole('dialog')).toBeHidden();
   await expect.poll(()=>nearby(page),{timeout:18000}).toBe('mossbank-mill');
   await expect.poll(async()=>(await visual())?.worker).toBe('mossbank-wren');
   await take('wren');
   if(shape.name==='desktop'){
    await expect.poll(async()=>(await visual())?.ripples.length).toBeGreaterThan(0);
    const before=(await visual())!.ripples;
    await expect.poll(async()=>(await visual())!.ripples).not.toEqual(before);
    expect((await visual())!.ripples.every(({x})=>x>810&&x<932)).toBe(true);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(async()=>(await visual())!.ripples).toEqual([]);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect.poll(async()=>(await visual())!.ripples.length).toBeGreaterThan(0);
    await take('river');
   }
   await press('Inspect Wren · sawmill');
   await press('Take the route card');
   await expect(page.locator('[data-mossbank]')).toContainText('Choose either stop first.');
   if(shape.name==='short200')await expect(page.getByRole('button',{name:'Walk to the flume landing',exact:true})).toBeInViewport({ratio:1});
   await take('card');

   const flumeFirst=shape.name==='phone';
   const visit=async(place:'flume'|'windrow')=>{
    await press(place==='flume'?'Walk to the flume landing':'Walk to the alder windrow');
    await expect(page.locator('#feedback')).toContainText(place==='flume'?'Flume recorded':'Windrow recorded',{timeout:22000});
    await expect(page.getByRole('dialog')).toBeHidden();
   };
   await visit(flumeFirst?'flume':'windrow');
   await take('field-note');
   if(shape.name==='desktop'){
    await page.reload();
    await room('mossbank');
   }
   await press('Journal');
   await expect(page.locator('[data-mossbank-journal]')).toContainText('Recorded · '+(flumeFirst?'Flume landing':'Alder windrow'));
   await visit(flumeFirst?'windrow':'flume');
   await press('Journal');
   await press('Walk to Wren');
   const claim=page.getByRole('button',{name:'Trade the survey for an alder swatch',exact:true});
   await expect(claim).toBeVisible({timeout:22000});
   await press('Trade the survey for an alder swatch');
   await expect(page.getByRole('img',{name:'A honey-brown alder sample with visible grain'})).toBeVisible();
   await take('swatch');
   await press('Close panel');
   await press('Journal');
   await expect(page.locator('[data-mossbank-journal]')).toContainText('Alder swatch');
   await page.locator('[data-mossbank-journal]').scrollIntoViewIfNeeded();
   await take('journal');
   expect(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth)).toBe(true);
   await press('Close panel');
   await press('Places');
   if(shape.touch)await page.locator('[data-destination=mossbank-return]').tap();
   else await page.locator('[data-destination=mossbank-return]').click();
   await expect.poll(()=>nearby(page),{timeout:22000}).toBe('mossbank-return');
   await press('Enter town square');
   await room('square');
   await expect.poll(()=>nearby(page)).toBe('mossbank-road');
   await expect.poll(visual).toEqual({worker:null,ripples:[]});
   if(shape.name==='desktop'){
    await press('Journal');
    await press('Preview the swatch in your workshop');
    await expect(page.getByRole('combobox',{name:'Choose a workshop print'})).toHaveValue('mossbank-swatch');
    expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBeNull();
    await press('Display print');
    await expect(page.getByText('Print displayed.',{exact:true})).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBe('mossbank-swatch');
    await press('See it in the workshop');
    await room('workshop');
    await press('Places');
    await page.locator('[data-destination=workshop-print]').click();
    await expect.poll(()=>nearby(page)).toBe('workshop-print');
    await press('Inspect Workshop print');
    await expect(page.locator('#panel-title')).toHaveText('Wren’s alder swatch');
    await take('workshop');
   }
   expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toEqual(original);
   expect(await page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'))).toBeNull();
   expect(api).toEqual([]);
   expect(errors).toEqual([]);
  }finally{await context.close();}
 });
}

test('Mossbank uses a painted frame while its first regional art is still loading',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 mkdirSync(output,{recursive:true});
 const {promise:waiting,resolve:begin}=Promise.withResolvers<void>();
 const {promise:released,resolve:release}=Promise.withResolvers<void>();
 await page.route('**/art/mossbank/ground-water.svg',async route=>{
  begin();
  await released;
  await route.continue();
 });
 try{
  await page.addInitScript(front=>{
   if(!localStorage.getItem('ih2:pilot-position:v1')){
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:front}));
   }
  },MOSSBANK_FRONT);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  const canvas=page.locator('#world canvas');
  await expect(canvas).toBeVisible();
  await page.getByRole('button',{name:'Enter Mossbank',exact:true}).click();
  await waiting;
  await expect.poll(()=>page.evaluate(()=>(window as Window&{
   __pilot?:{snapshot():{room:string}};
  }).__pilot?.snapshot().room)).toBe('mossbank');
  for(const size of [{width:1440,height:900},{width:844,height:390}]){
   await page.setViewportSize(size);
   const rendered=await page.locator('#world').screenshot({path:output+'/mossbank-held-'+size.width+'.png'});
   const colors=await page.evaluate(async encoded=>{
    const shot=await fetch('data:image/png;base64,'+encoded).then(response=>response.blob()).then(createImageBitmap);
    const view=new OffscreenCanvas(20,14).getContext('2d')!;
    view.drawImage(shot,0,0,20,14);
    shot.close();
    const data=view.getImageData(1,1,18,12).data;
    const colors=new Set<string>();
    for(let i=0;i<data.length;i+=4)colors.add([data[i]>>4,data[i+1]>>4,data[i+2]>>4].join(','));
    return colors.size;
   },rendered.toString('base64'));
   expect(colors,'frame retains visible terrain before the destination texture arrives').toBeGreaterThan(8);
  }
  release();
  await expect.poll(()=>page.evaluate(()=>(window as Window&{
   __pilot?:{metrics():{visual:{mossbank:MossbankVisual}}};
  }).__pilot?.metrics().visual.mossbank.worker)).toBe('mossbank-wren');
  await expect(page.locator('[data-room-frame]')).toHaveCount(0);
  await page.screenshot({path:output+'/mossbank-settled-after-hold.png'});
 }finally{release();}
});

for(const shape of [{name:'2k',width:2560,height:1440,touch:false},{name:'phone',width:320,height:640,touch:true}]){
 test('Hidden Valley orchard and terrace circuit · '+shape.name,async({browser})=>{
  test.setTimeout(100000);
  mkdirSync(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch});
  const page=await context.newPage();
  const errors:string[]=[],api:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
  const press=async(name:string)=>{
   const control=page.getByRole('button',{name,exact:true});
   if(shape.touch)await control.tap();else await control.click();
  };
  const route=async(name:string,id:string)=>{
   await press('Places');
   const menu=page.getByText('Hidden Valley map',{exact:true});
   if(shape.touch)await menu.tap();else await menu.press('Enter');
   const map=page.getByRole('navigation',{name:'Hidden Valley map destinations'});
   const control=map.getByRole('button',{name:'Walk to '+name,exact:true});
   const img=map.locator('img');
   await expect(img).toHaveAttribute('src','/art/hidden-valley/ground-water.svg');
   await expect.poll(()=>img.evaluate((photo:HTMLImageElement)=>photo.complete&&photo.naturalWidth>0)).toBe(true);
   await expect(control).toBeInViewport({ratio:1});
   if(shape.touch)await control.tap();else await control.press('Enter');
   await expect(page.getByRole('dialog')).toBeHidden();
   await expect.poll(()=>nearby(page),{timeout:35000}).toBe(id);
  };
  const capture=(name:string)=>page.screenshot({path:output+'/hidden-valley-'+shape.name+'-'+name+'.png'});
  const room=async(name:string)=>{
   await expect(page.locator('#location')).toHaveAttribute('data-room',name,{timeout:10000});
   await expect(page.locator('[data-room-frame]')).toHaveCount(0);
  };
  try{
   await page.addInitScript(position=>{
    if(!localStorage.getItem('ih2:pilot-position:v1')){
     localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'mossbank',position}));
    }
   },MOSSBANK_VALLEY_FRONT);
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await room('mossbank');
   await expect(page.getByRole('button',{name:'Enter Hidden Valley',exact:true})).toHaveCount(0);
   // Use a fictional resident that already finished the tested Wren route.
   await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({
    version:1,joined:true,windrow:true,flume:true,finished:true,
   })),MOSSBANK_KEY);
   await page.reload();
   await room('mossbank');
   await press('Enter Hidden Valley');
   await room('hidden-valley');
   await capture('arrival');
   const holdings=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   if(!shape.touch){
    const frame=await page.evaluate(()=>document.querySelector('canvas')!.getBoundingClientRect().width);
    expect(frame).toBeGreaterThan(2450);
   }
   await route('Terrace overlook','valley-overlook');
   await press('Inspect Terrace overlook');
   await expect(page.locator('#feedback')).toContainText('The path drops away');
   await expect(page.getByRole('dialog')).toBeHidden();
   await capture('overlook');
   await route('Cider court','valley-cider-court');
   expect(await page.evaluate(key=>localStorage.getItem(key),VALLEY_PRINT_KEY)).toBeNull();
   await capture('press');
   await press('Pull a cider print');
   await expect(page.locator('#feedback')).toContainText('Cider press print added to your Journal');
   await expect(page.getByRole('button',{name:'Pull a cider print',exact:true})).toHaveCount(0);
   await press('Inspect Cider court');
   await expect(page.locator('#feedback')).toContainText('An old cider press');
   expect(await page.evaluate(key=>localStorage.getItem(key),VALLEY_PRINT_KEY)).toBe('1');
   await press('Journal');
   const prints=page.locator('[data-workshop-prints]');
   const printTab=prints.getByText('Workshop prints',{exact:true});
   if(shape.touch)await printTab.tap();else await printTab.click();
   const choose=prints.getByLabel('Choose a workshop print');
   await choose.selectOption('cider-press-print');
   const art=prints.locator('img.workshop-print-preview');
   await expect(art).toHaveAttribute('src','/art/hidden-valley/cider-print.svg');
   await expect.poll(()=>art.evaluate((photo:HTMLImageElement)=>photo.complete&&photo.naturalWidth>0)).toBe(true);
   await press('Display print');
   await expect(prints).toContainText('On display · Hidden Valley cider press');
   await art.scrollIntoViewIfNeeded();
   await capture('print');
   await press('Close panel');
   await route('Terrace lane','valley-terrace-lane');
   if(!shape.touch){
    const ripples=async()=>(await regionalVisual(page))?.ripples??[];
    await expect.poll(async()=>(await ripples()).length).toBeGreaterThan(0);
    const moving=await ripples();
    expect(moving.every(({x})=>x>1230&&x<1365)).toBe(true);
    await expect.poll(ripples).not.toEqual(moving);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(ripples).toEqual([]);
    await capture('terrace-still');
    await page.emulateMedia({reducedMotion:'no-preference'});
   }
   await capture('terrace');
   await page.reload();
   await room('hidden-valley');
   expect(await nearby(page)).toBe('valley-terrace-lane');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBe('cider-press-print');
   await route('Grafting house','valley-grafting-house');
   const keeper=()=>page.evaluate(()=>(window as Window&{
    __pilot?:{metrics():{visual:{orchardKeeper:{x:number;y:number;frame:string}|null}}};
   }).__pilot?.metrics().visual.orchardKeeper);
   await page.emulateMedia({reducedMotion:'reduce'});
   await expect.poll(async()=>String((await keeper())?.frame)).toBe('0');
   const still=await keeper();
   await capture('grafts');
   await page.emulateMedia({reducedMotion:'no-preference'});
   // Mabel rests for 4100 ms of animation time. Under software rendering
   // the game caps each animation step. Check actual travel, including on
   // slow frames, without accepting a disappearing actor or a frame flicker.
   expect(still).toBeTruthy();
   await expect.poll(async()=>{
    const live=await keeper();
    return live&&still?Math.hypot(live.x-still.x,live.y-still.y):0;
   },{timeout:15000,intervals:[100,200,300]}).toBeGreaterThan(1);
   await route('Mossbank road','valley-mossbank-road');
   await press('Enter Mossbank');
   await room('mossbank');
   expect(await nearby(page)).toBe('mossbank-hidden-valley');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(holdings);
   expect(errors).toEqual([]);expect(api).toEqual([]);
  }finally{await context.close();}
 });
}

test('A graft previews three varieties and grows once at the exact deadline on an enlarged short screen',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true});
 const page=await context.newPage();
 try{
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  // After reload the pilot can exist a frame before the valley is drawn.
  // Undefined keeps polling. A rendered, empty graft bed is explicitly null.
  const tree=()=>page.evaluate(()=>(window as Window&{
   __pilot?:{metrics():{visual?:{valleyGraft:string|null}}};
  }).__pilot?.metrics().visual?.valleyGraft);
  await page.addInitScript(({key,point})=>{
   if(localStorage.getItem('ih2:pilot-position:v1')!==null)return;
   localStorage.setItem(key,JSON.stringify({version:1,joined:true,windrow:true,flume:true,finished:true}));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'hidden-valley',position:point}));
  },{key:MOSSBANK_KEY,point:VALLEY_STOPS[2].point});
  await page.emulateMedia({reducedMotion:'reduce'});
  const now=Date.UTC(2026,10,25,19);
  await page.clock.setFixedTime(now);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await expect(page.locator('#location')).toHaveAttribute('data-room','hidden-valley');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  const holdings=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
  await expect.poll(tree).toBeNull();
  await button('Inspect Grafting house').tap();
  const form=page.locator('.valley-graft');
  const dialog=page.getByRole('dialog');
  await expect(form.getByRole('radio')).toHaveCount(3);
  await expect(button('Set the graft')).toBeDisabled();
  expect(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
  await form.getByRole('radio',{name:'Candlewick'}).check();
  expect(await page.evaluate(key=>localStorage.getItem(key),VALLEY_GRAFT_KEY)).toBeNull();
  await button('Set the graft').tap();
  await expect(form).toContainText('Ready in 20:00');
  await expect(form.getByRole('radio')).toHaveCount(0);
  await button('Close panel').tap();
  await expect.poll(tree).toBe('valley-graft-sapling');
  await page.clock.setFixedTime(now+GRAFT_MS-1);
  await page.reload();
  await expect.poll(tree).toBe('valley-graft-sapling');
  await page.clock.setFixedTime(now+GRAFT_MS);
  await expect.poll(tree).toBe('valley-graft-candlewick');
  await button('Inspect Grafting house').tap();
  await expect(form).toContainText('Established.');
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'null'),VALLEY_GRAFT_KEY)).toMatchObject({
   variety:'candlewick',startedAt:now,readyAt:now+GRAFT_MS,
  });
  expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(holdings);
 }finally{await context.close();}
});
