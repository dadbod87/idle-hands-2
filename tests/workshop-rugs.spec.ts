import {test,expect} from '@playwright/test';
import {createWorkshop} from '../src/game/workshop.ts';
import {RUG_KEY} from '../src/game/workshop-rugs.ts';

for(const [width,height] of [[320,640],[390,844],[360,760],[667,375],[1280,800]]){
 test('Workshop rugs · preview, apply, reload and restore at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:'reduce'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const save=createWorkshop(Date.now());
  const star=width===360;
  const full=width===390;
  const maker=width===320||width===1280;
  if(maker)save.owned.planter=save.stats.plantersCrafted=save.stats.crafted=1;
  try{
   await page.addInitScript(({save,maker,full,star})=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
    if(star){
     for(const key of ['letter','mica','bank-seal-star'])localStorage.setItem('ih2:solo:moonpool:v1:'+key,'1');
     localStorage.setItem('ih2:solo:moonpool:v1:bank-seal','stored');
    }
    if(!maker)localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:18,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
     fight:null,recovering:false,cleared:true,reported:true,rematch:false,...(full?{bow:'packed',staff:'packed',blade:'packed',drySocks:['rod','bow','staff','blade']}:{drySocks:['rod']}),
    }));
   },{save,maker,full,star});
   await page.goto('/');
   const panel=page.locator('.workshop-rugs');
   const selection=()=>page.evaluate(key=>localStorage.getItem(key),RUG_KEY);
   const open=async()=>{
    await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
    await page.locator('#journal').click();
    await panel.locator('summary').click();
    await expect(panel.getByRole('status')).toBeVisible();
   };
   const press=async(name:string)=>{
    const button=panel.getByRole('button',{name,exact:true});
    if(width<1000)await button.tap();else await button.click();
   };
   await open();
   await press((maker?'Under the bridge':'Marigold field')+' · Locked');
   await expect(panel.getByRole('button',{name:'Lay this rug'})).toBeDisabled();
   if(!full){
    await press('Royal laundry · Locked');
    await expect(panel.getByRole('button',{name:'Lay this rug'})).toBeDisabled();
   }
   if(!star)await press('Floor of appeals · Locked');
   const label=star?'Floor of appeals':full?'Royal laundry':maker?'Marigold field':'Under the bridge';
   await press(label);
   await panel.locator('img').evaluate((img:HTMLImageElement)=>img.decode());
   await panel.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('preview-'+width+'.png')});
   expect(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   expect(await selection()).toBeNull();
   await press('Try in my room');
   await expect(panel.locator('.room-plan-art')).toHaveAccessibleName(new RegExp(label));
   await panel.locator('.room-plan-art img').evaluateAll(items=>Promise.all(items.map(item=>(item as HTMLImageElement).decode())));
   await panel.locator('.room-plan-art').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('floor-'+width+'.png')});
   expect(await selection()).toBeNull();
   await press('Hide room preview');
   await press('Lay this rug');
   expect(await selection()).toBe(star?'appeal':full?'laundry':maker?'marigold':'sluice');
   await page.reload();
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
   await page.screenshot({path:info.outputPath('laid-'+width+'.png')});
   await open();
   await expect(panel.getByRole('status')).toContainText(label);
   await press('Hearth star');
   await press('Lay this rug');
   expect(await selection()).toBe('hearth');
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Compare workshop layouts before moving a second copy · '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  const save=createWorkshop(Date.now());
  save.owned.stool=2;
  save.placements['north-east']='stool';
  save.placements['north-west']='lamp';
  save.owned.lamp=1;
  try{
   await page.addInitScript(save=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
   },save);
   await page.goto('/');
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
   await page.locator('#bag').click();
   const press=async(name:string)=>{
    const control=page.getByRole('button',{name,exact:true});
    if(width<1000)await control.tap();else await control.click();
   };
   await press('Arrange furniture');
   await page.getByLabel('Furniture to place').selectOption('stool');
   await page.locator('[data-slot=south-west]').click();
   const plan=page.locator('.workshop-plan');
   await plan.locator('summary').click();
   const shown=plan.locator('[data-plan-slot]');
   await expect(shown).toHaveCount(3);
   await page.locator('.placement-origin select').selectOption('north-east');
   await expect(shown).toHaveCount(2);
   await expect(plan.locator('[data-plan-slot=south-west]')).toBeVisible();
   await press('Show current room');
   await expect(plan.locator('[data-plan-slot=north-east]')).toBeVisible();
   await expect(plan.locator('[data-plan-slot=south-west]')).toHaveCount(0);
   await press('Show proposed room');
   await plan.locator('img').evaluateAll(items=>Promise.all(items.map(item=>(item as HTMLImageElement).decode())));
   await plan.locator('.room-plan-art').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('compare-'+width+'.png')});
   const placed=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!).placements);
   expect(await placed()).toEqual(save.placements);
   expect(await plan.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   await press('Place here');
   await expect.poll(placed).toEqual({...save.placements,'north-east':null,'south-west':'stool'});
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Museum clues, a completed river collection and a separate display choice at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  try{
   await page.addInitScript(()=>localStorage.setItem('ih2:river-survey:v1',JSON.stringify({version:1,recorded:['reeds','bridge','riffle'],cast:null})));
   await page.goto('/');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   await page.locator('#journal').tap();
   await page.locator('[data-workshop-prints] summary').tap();
   const album=page.locator('.field-album');
   await album.getByRole('button',{name:/Museum of Questionable Finds · 3\/13/}).tap();
   await expect(album.locator('blockquote')).toHaveCount(1);
   await expect(album.locator('img')).toHaveCount(3);
   await album.getByRole('button',{name:'Clue 1 · Out of office'}).tap();
   await expect(album).toContainText('Plant and harvest a marigold');
   await album.getByRole('button',{name:'Read about An exceptionally wet boot'}).tap();
   await expect(album).toContainText('Left foot.');
   await album.locator('blockquote').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('album-'+width+'.png')});
   await album.getByRole('button',{name:'Preview on the stand'}).tap();
   await expect(page.locator('#river-print-choice')).toHaveValue('bridge');
   const panel=page.locator('[data-workshop-prints]');
   await panel.getByRole('button',{name:'Try in my room'}).tap();
   await expect(panel.locator('.plan-easel img')).toHaveAttribute('src','/art/river/wet-boot.svg');
   await panel.locator('.room-plan-art img').evaluateAll(items=>Promise.all(items.map(item=>(item as HTMLImageElement).decode())));
   await panel.locator('.room-plan-art').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('stand-'+width+'.png')});
   expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBeNull();
   await page.getByRole('button',{name:'Display print',exact:true}).tap();
   expect(await page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'))).toBe('bridge');
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Furniture plans · save, move, restore and check the room after reload at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  const save=createWorkshop(Date.now());
  save.owned.stool=1;
  save.placements['north-east']='stool';
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(save=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
   },save);
   await page.goto('/');
   const panel=page.locator('.room-plans');
   const open=async()=>{
    await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
    await page.locator('#journal').tap();
    await panel.locator(':scope > summary').tap();
   };
   const press=(name:string|RegExp)=>panel.getByRole('button',{name}).tap();
   await open();
   await panel.getByLabel('Plan name').fill('Window seat');
   await press('Save current room');
   await expect(panel.getByRole('status')).toContainText('Plan saved');
   await page.keyboard.press('Escape');
   await page.locator('#bag').tap();
   await page.getByRole('button',{name:'Arrange furniture',exact:true}).tap();
   await page.getByLabel('Furniture to place').selectOption('stool');
   await page.locator('[data-slot=south-west]').tap();
   await page.locator('[data-placement-confirm]').tap();
   await page.keyboard.press('Escape');
   await open();
   await expect(panel.getByRole('status')).toContainText('1 move left');
   await press('Replace with current room');
   await press('Cancel');
   await press('Show current room');
   await expect(panel.locator('[data-plan-slot=south-west]')).toHaveCount(1);
   await press('Show saved plan');
   await expect(panel.locator('[data-plan-slot=north-east]')).toHaveCount(1);
   await panel.getByRole('status').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('plans-'+width+'.png')});
   await press(/^Move /);
   await expect(panel.getByRole('status')).toContainText('Everything in place');
   await page.reload();
   await open();
   await expect(panel.getByLabel('Plan name')).toHaveValue('Window seat');
   await expect(panel.getByRole('status')).toContainText('Everything in place');
   await press('Show current room');
   await expect(panel.locator('[data-plan-slot=north-east]')).toHaveCount(1);
   await expect(panel.locator('[data-plan-slot]')).toHaveCount(1);
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}

import {tastingFixture} from './helpers/playable-cafe.ts';
for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Mouse hearing · return for a ruling, wear a title and reconsider at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  const {state}=tastingFixture(Date.now(),1);
  state.stats.planterPlacedAfterCraft=true;
  state.owned.planter=state.stats.plantersCrafted=state.stats.crafted=1;
  state.placements['north-west']='planter';
  try{
   await page.addInitScript(save=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
   },state);
   await page.goto('/');
   const hearing=page.locator('.mouse-hearing');
   const mouse=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.planterTenant);
   const open=async()=>{
    await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
    await page.locator('#journal').tap();
    await hearing.locator('summary').tap();
   };
   const press=(name:string)=>hearing.getByRole('button',{name,exact:true}).tap();
   await open();
   await press('Ask for rent');
   await press('Put it in writing');
   await page.reload();
   await open();
   await expect.poll(mouse).toBeNull();
   await press('Demand a ruling');
   await expect(hearing.locator('h3')).toHaveText('Tenant of the Year');
   await expect(hearing).toContainText('sublets');
   expect(await hearing.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   await page.screenshot({path:info.outputPath('hearing-'+width+'.png')});
   const office=page.locator('.title-office');
   await office.locator('summary').tap();
   await office.locator('select').selectOption('hearing-111');
   await office.getByRole('button',{name:'Wear this title'}).tap();
   await expect(office.locator('summary')).toContainText('Tenant of the Year');
   await page.getByRole('button',{name:'Close panel'}).tap();
   await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:8,y:10}})));
   await page.reload();
   await expect.poll(async()=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.planterTenant?.record)).toBe('111');
   await page.waitForTimeout(450);
   const spot=await mouse();
   const at=await page.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x/32-.5,y/32-.5),spot);
   await page.locator('canvas').first().tap({position:at});
   await expect(page.locator('#feedback')).toContainText('sublets');
   await page.screenshot({path:info.outputPath('tenant.png')});
   await open();
   await press('Reconsider the last ruling');
   await expect.poll(mouse).toBeNull();
   await press('Settle over lunch');
   await expect.poll(async()=>(await mouse())?.record).toBe('110');
   await expect(hearing.locator('h3')).toHaveText('Toll Collector');
   await expect(office.locator('summary')).not.toContainText('Tenant of the Year');
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Plan a visit · follow the first invitation from a blank plan at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  try{
   await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}})));
   await page.goto('/');
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
   await page.locator('#journal').tap();
   const panel=page.locator('.room-plans');
   await panel.locator(':scope > summary').tap();
   const visit=panel.getByRole('button',{name:/Plan a visit · Pip · 5 moves/});
   const room=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   const before=await room();
   await visit.tap();
   await expect(panel.getByLabel('Furniture plan',{exact:true})).toHaveValue('3');
   expect(await room()).toBe(before);
   for(let i=0;i<5;i++)await panel.getByRole('button',{name:/^Move /}).tap();
   await panel.getByRole('button',{name:'Invite Pip'}).tap();
   await expect(panel.locator('.guestbook')).toContainText('Finished a book');
   await expect(panel.getByRole('button',{name:/Plan a visit · The tenant/})).toBeVisible();
   await panel.locator('.guestbook').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('first-guest.png')});
  }finally{await page.close();}
 });
}

import {furnishAllDesigns} from './helpers/furnish.ts';
import {roomDesigns,arrangeRoom} from '../src/game/room-plans.ts';

test('Biscuit witnesses · host both guests and reopen a ruling on a phone',async({browser},info)=>{
 const save=furnishAllDesigns();
 save.placements={...roomDesigns[0].layout};
 const moves=arrangeRoom(save,roomDesigns[1].layout).moves;
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 try{
  await page.addInitScript(save=>{
   if(localStorage.getItem('ih2:workshop:v2'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
  },save);
  const panel=page.locator('.room-plans');
  const mystery=panel.locator('.biscuit-inquest');
  const notes=mystery.locator('.case-notes');
  const open=async()=>{
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
   await page.locator('#journal').tap();
   await panel.locator(':scope > summary').tap();
  };
  const tap=(name:RegExp)=>panel.getByRole('button',{name}).tap();
  await page.goto('/');
  await open();
  await tap(/^Plan a visit · Pip · Room ready/);
  await tap(/^Invite Pip$/);
  await expect(mystery).toContainText('Witnesses · 1/2');
  await mystery.locator(':scope > summary').tap();
  await tap(/^Find The tenant/);
  for(const move of moves)await tap(/^Move /);
  await tap(/^Invite The tenant$/);
  await expect(mystery).toContainText('Ready to rule');
  await tap(/^Eight$/);
  await expect(mystery).toContainText('One witness saw');
  await expect(notes).toBeHidden();
  await tap(/^Nine$/);
  await page.reload();
  await open();
  await mystery.locator(':scope > summary').tap();
  await notes.locator('summary').tap();
  await expect(notes.locator('strong')).toHaveText(['Nine']);
  await expect(notes.locator('p')).toHaveCount(2);
  await expect(notes).toContainText('still hungry at eleven');
  await notes.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('filed-witnesses.png')});
 }finally{await page.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Table talk · meet a second guest and hear the pair after reload at '+width,async({page},info)=>{
  await page.setViewportSize({width,height});
  const save=furnishAllDesigns();
  save.placements={...roomDesigns[0].layout};
  await page.addInitScript(save=>{
   if(localStorage.getItem('ih2:workshop:v2'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
  },save);
  const panel=page.locator('.room-plans'),talk=panel.locator('.table-talk');
  const act=(name:RegExp)=>panel.getByRole('button',{name}).click();
  const open=async()=>{
   await page.locator('#journal').click();
   await panel.locator(':scope > summary').click();
  };
  await page.goto('/');
  await open();
  await expect(talk).toBeHidden();
  await act(/^Plan a visit · Pip/);
  await act(/^Invite Pip$/);
  await talk.locator('summary').click();
  await expect(talk.getByRole('status')).toBeEmpty();
  await act(/^Plan a visit with The tenant$/);
  await expect(panel.getByLabel('Furniture plan',{exact:true})).toBeFocused();
  for(const move of arrangeRoom(save,roomDesigns[1].layout).moves)await act(/^Move /);
  await act(/^Invite The tenant$/);
  await page.reload();
  await open();
  await talk.locator('summary').click();
  const room=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
  const before=await room();
  await talk.getByLabel('First chair').selectOption('1');
  await expect(talk.getByLabel('Second chair')).toHaveValue('0');
  await talk.getByRole('button',{name:'Listen in'}).press('Enter');
  await expect(talk.getByRole('status')).toContainText('children’s portion');
  expect(await talk.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
  await expect(talk.getByRole('status').locator('p')).toHaveCount(2);
  await expect(talk.getByRole('status')).toBeInViewport({ratio:.99});
  await expect(talk.locator('.guest-seal')).toHaveCount(2);
  await talk.locator('.guest-seal').evaluateAll(images=>Promise.all(images.map(i=>(i as HTMLImageElement).decode())));
  const aboveFold=()=>talk.getByRole('button').evaluate(el=>
   el.getBoundingClientRect().top>=el.closest('dialog')!.querySelector('.dialog-head')!.getBoundingClientRect().bottom);
  await expect(talk.getByRole('button',{name:'Stay for seconds'})).toBeInViewport({ratio:.99});
  expect(await aboveFold()).toBe(true);
  await page.screenshot({path:info.outputPath('supper-'+width+'.png')});
  await talk.getByRole('button',{name:'Stay for seconds'}).press('Enter');
  await expect(talk.getByRole('status')).toContainText('signed it in crumbs');
  await expect(talk.getByRole('status')).toBeInViewport({ratio:.99});
  await expect(talk.getByRole('button',{name:'Listen again'})).toBeInViewport({ratio:.99});
  expect(await aboveFold()).toBe(true);
  await talk.getByRole('button',{name:'Listen again'}).press('Enter');
  await expect(talk.getByRole('status')).toContainText('children’s portion');
  await talk.getByLabel('Second chair').selectOption('5');
  await expect(talk.getByRole('status')).toBeEmpty();
  await expect(talk.getByRole('button',{name:'Plan a visit with The Bailiff'})).toBeVisible();
  expect(await room()).toBe(before);
 });
}

import {visitKey} from '../src/game/open-house.ts';
import {biscuitKey} from '../src/game/biscuit-inquest.ts';
import {revealPlace} from './helpers/places.ts';
for(const [id,name,width,height,record,line] of [
 ['courier','Pip',320,640,'','menu fell open'],
 ['caretaker','Jun',667,375,'1','flour went in'],
 ['clerk','Marlow',1280,800,'102','six very small forms'],
] as const){
 test('Town guests · '+name+' remembers supper and returns to the current biscuit question',async({page},info)=>{
  await page.setViewportSize({width,height});
  const state=furnishAllDesigns();
  const keys=roomDesigns.map((_,i)=>visitKey('local',i)).slice(0,record?6:1);
  await page.addInitScript(({state,keys,key,record})=>{
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
   for(const k of keys)localStorage.setItem(k,'signed');
   if(record)localStorage.setItem(key,record);
  },{state,keys,key:biscuitKey('local'),record});
  await page.goto('/');
  await page.locator('#places').click();
  await (await revealPlace(page,'[data-destination="'+id+'"]')).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe(id);
  await page.locator('#interact').press('Enter');
  const memory=page.locator('.guest-recollection');
  const saved=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem('ih2:workshop:v2')],biscuitKey('local'));
  const before=await saved();
  await memory.locator('summary').click();
  await expect(memory).toContainText(line);
  await expect(memory).toContainText(!record?'the tenant':record==='1'?'Both witnesses':'Case closed');
  await expect(memory.getByRole('button')).toBeInViewport({ratio:.99});
  expect((await memory.locator('summary').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('guest-'+width+'.png')});
  await memory.getByRole('button').press('Enter');
  const file=page.locator('.room-plans .biscuit-inquest');
  await expect(file.locator('h4')).toBeFocused();
  await expect(file.locator('h4')).toBeInViewport();
  if(!record)await expect(file.getByRole('button',{name:/Find The tenant/})).toBeVisible();
  else if(record==='1')await expect(file).toContainText('Where did the flour trail end?');
  else await expect(file.locator('.case-notes li')).toHaveCount(3);
  const picture=file.locator('.biscuit-ending');
  if(record==='102'){
   await expect(picture).toBeVisible();
   await picture.evaluate((el:HTMLImageElement)=>el.decode());
   await picture.screenshot({path:info.outputPath('nest.png')});
  }else await expect(picture).toBeHidden();
  expect(await saved()).toEqual(before);
  await page.screenshot({path:info.outputPath('case-'+width+'.png')});
 });
}

test('Biscuit finale · a mistaken verdict keeps the lid shut until the last ruling on a phone',async({page},info)=>{
 await page.setViewportSize({width:320,height:640});
 const key=biscuitKey('local');
 await page.addInitScript(({state,keys,key})=>{
  if(localStorage.getItem(key))return;
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
  for(const k of keys)localStorage.setItem(k,'signed');
  localStorage.setItem(key,'10');
 },{state:furnishAllDesigns(),keys:roomDesigns.map((_,i)=>visitKey('local',i)),key});
 const file=page.locator('.room-plans .biscuit-inquest');
 const open=async()=>{
  await page.locator('#journal').click();
  await page.locator('.room-plans > summary').click();
  await file.locator(':scope > summary').click();
 };
 await page.goto('/');
 await open();
 const picture=file.locator('.biscuit-ending');
 await file.getByRole('button',{name:'Pip',exact:true}).click();
 await expect(picture).not.toHaveAttribute('src',/.+/);
 await expect(file).toContainText('Check the size');
 await file.getByRole('button',{name:'The tenant',exact:true}).click();
 await expect(file.locator('h4')).toBeFocused();
 await expect(picture).toBeInViewport({ratio:.99});
 const header=await page.locator('#panel .dialog-head').boundingBox();
 expect((await picture.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
 await page.screenshot({path:info.outputPath('verdict-320.png')});
 await page.reload();
 await open();
 await expect(picture).toBeVisible();
 await expect(file).toContainText('Licensed Biscuit Inspector');
});

test('A maker can reframe an Inkwood print, keep it after reload and restore walnut without spending',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 const save=createWorkshop(Date.now());
 save.skills.making=30;
 const visual=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual);
 const inspect=async()=>{
  await page.locator('#interact').tap();
  await page.locator('.print-frames summary').tap();
 };
 try{
  await page.addInitScript(save=>{
   if(sessionStorage.getItem('frame-test'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:11.85,y:11.55}}));
   for(const name of ['pass','trailhead','lookout','delivered','receipt','plate','print'])localStorage.setItem('ih2:solo:unclaimed:v1:'+name,'1');
   localStorage.setItem('ih2:river-print:v1','night-shift');
   sessionStorage.setItem('frame-test','1');
  },save);
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await expect.poll(async()=>(await visual())?.workshopPrint).toBe('night-shift');
  for(const id of ['midnight','guild','walnut']){
   await inspect();
   await expect(page.locator('[data-frame=briar]')).toBeDisabled();
   await page.locator('[data-frame='+id+']').tap({timeout:4000});
   await expect.poll(async()=>(await visual())?.printTrim).toBe(id);
   await page.getByRole('button',{name:'Close panel'}).tap();
   await page.reload();
   await expect.poll(async()=>(await visual())?.workshopPrint).toBe('night-shift');
   await expect.poll(async()=>(await visual())?.printTrim).toBe(id);
   await page.screenshot({path:info.outputPath(id+'.png')});
  }
  expect(await page.evaluate(()=>(window as any).__pilot.workshop().inventory)).toEqual(save.inventory);
 }finally{await page.close();}
});
