import {homeItemArt} from '../src/art/joinery.ts';
import {addressForPlot,HOME_SITE_PREFIX} from '../src/game/neighborhood.ts';
import {revealPlace} from './helpers/places.ts';
import {HOME_GUESTBOOK_PROP,HOME_GUESTBOOK_STOP,HOME_NOTE_STAMPS} from '../src/game/home-guestbook.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {WINDOWSILL_STOP} from '../src/game/home-windowsill.ts';
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { emptyWorkroom } from '../src/game/live-home-layout.ts';
import { applyWorkshop, createWorkshop } from '../src/game/live-workshop.ts';
import { SURVEY_IDS, SURVEYS } from '../src/game/fieldwork.ts';
import { HOME_DISPLAY_FRAMES, HOME_KEEPSAKES, NATURALIST_KEEPSAKE, COLLECTOR_DIAL, type HomeKeepsake } from '../src/game/home-keepsake.ts';
import { TILE } from '../src/game/world.ts';
import { HOME_ART } from '../src/art/home.ts';

import { woodlandRepairs } from './helpers/woodland-keepsake.ts';

for(const [variant,name] of [
 ['naturalist','the owner previews privately and the guest sees only the confirmed keepsake'],
 ['woodland-certificate','the owner chooses an earned woodland certificate for current visitors'],
 ['collector-gauge','the earned Collector gauge survives display retry and stays visitor-scoped'],
] as const)test(name, async ({ browser,browserName }) => {
 const output = (process.env.QA_EVIDENCE_DIR??'test-results/browser/home-keepsake')+'/'+variant;
 const now = Date.now();
 const earnedGauge=variant==='collector-gauge';
 const previewLabel=earnedGauge?'Preview a keepsake':'Preview your certificate';
 const earnedWoodland=variant==='woodland-certificate'?woodlandRepairs(now,2):undefined;
 const shown=HOME_KEEPSAKES[variant];
 let ownerState = createWorkshop(now);
 for (const station of SURVEY_IDS) {
  const action = {
   kind:'survey', id:'fixture-'+station, expectedRevision:ownerState.revision, station, choice:SURVEYS[station].answer,
  };
  const result = applyWorkshop(ownerState,action,now);
  expect(result.ok,result.message).toBe(true);
  ownerState = result.state;
 }
 let keepsake: HomeKeepsake | null = null;
 const commands: Array<Record<string,unknown>> = [];
 let release!:()=>void;
 const held = new Promise<void>(resolve=>release=resolve);
 const desktop = await browser.newContext({viewport:{width:1440,height:900},hasTouch:earnedGauge});
 const phone = await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const owner = await desktop.newPage(), guest = await phone.newPage();
 const errors:string[]= [];
 const close = (page:Page) => page.getByRole('button',{name:'Close panel'}).click();
 const visual = (page:Page) => page.evaluate(()=>(window as any).__pilot?.metrics().visual.home.keepsakeVisible);

 async function fixture(page:Page, isOwner:boolean) {
  const identity = isOwner?{id:'keepsake-owner',name:'Rowan'}:{id:'keepsake-guest',name:'Lin'};
  const guestState = createWorkshop(now);
  const position = {room:'home',homePlotId:'1',position:{x:9,y:isOwner?7:11}};
  const snapshot = () => {
   const plot = {id:'1',ownerId:'keepsake-owner',ownerName:'Rowan',level:1,placements:ownerState.placements,
    workroomPlacements:emptyWorkroom(),...(keepsake==='naturalist'?{keepsake}:keepsake?{wallDisplay:keepsake}:{})};
   return {
    homeKeepsakes:true,...(earnedGauge?{homeKeepsakeChoices:true,collectorGaugeOwned:true}:{}),...(earnedWoodland?{homeKeepsakeChoices:true,...(isOwner?{outing:earnedWoodland}:{})}:{}),playerId:identity.id,name:identity.name,workshop:isOwner?ownerState:guestState,position,
    plot:isOwner?plot:null,plots:[plot],quest:{contentVersion:1,awarded:[]},
    bridge:{contributed:0,target:3,restored:false},seasonKey:'2026-11-13',scores:[],serverTime:Date.now(),
   };
  };
  let signedIn=false;
  await page.addInitScript(() => {
   Object.defineProperty(window, 'EventSource', {value:class extends EventTarget {
    readyState = 1;
    onopen?: (event:Event) => void;
    constructor(){
     super();
     Object.assign(window,{__homeKeepsakeRefresh:()=>this.dispatchEvent(new Event('invalidate'))});
     setTimeout(()=>this.onopen?.(new Event('open')),0);
    }
    close() { this.readyState = 2; }
   }});
  });

  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/town/**', async route => {
   const endpoint = new URL(route.request().url()).pathname.split('/').at(-1);
   if (endpoint==='fixtures') return route.fulfill({json:{fixtures:[identity]}});
   if (endpoint==='login') {
    signedIn=true;
    return route.fulfill({json:{snapshot:snapshot()}});
   }
   if (endpoint==='events') return route.fulfill({contentType:'text/event-stream',body:': private fixture\n\n'});
   if (endpoint==='snapshot') return signedIn?route.fulfill({json:{snapshot:snapshot()}}):route.fulfill({status:401});
   if (endpoint==='movement') return route.fulfill({json:{ok:true,position:route.request().postDataJSON()}});
   if (endpoint==='command') {
    const command=route.request().postDataJSON();
    expect(isOwner).toBe(true);
    expect(command).toMatchObject({kind:'display-home-keepsake',plotId:'1'});
    const replay=commands.find(previous=>previous.id===command.id);
    commands.push(command);
    if(replay){
     expect(command).toEqual(replay);
     return route.fulfill({json:{ok:true,replayed:true,message:'Certificate displayed for visitors.',snapshot:snapshot()}});
    }
    expect(command.expectedRevision).toBe(ownerState.revision);
    if(command.keepsake===variant)await held;
    keepsake=command.keepsake;
    ownerState={...ownerState,revision:ownerState.revision+1};
    if(keepsake)return route.abort('failed');
    return route.fulfill({json:{ok:true,message:'Frame taken down.',snapshot:snapshot()}});
   }
   return route.fulfill({status:404});
  });
  await page.goto('/?town=1');
  await page.getByRole('button',{name:identity.name,exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await expect(page.locator('#location')).toContainText('home');
 }

 async function arrange(page:Page) {
  await page.locator('#bag').click();
  await page.getByRole('button',{name:'Inspect or arrange a house'}).click();
 }
 const openFrame=async()=>{
  const control=owner.locator('.home-keepsake summary');
  await expect(control).toBeVisible();
  await control.click();
 };

 try {
  await fixture(owner,true);
  await fixture(guest,false);
  await expect.poll(()=>visual(owner)).toBe(false);
  await expect.poll(()=>visual(guest)).toBe(false);
  const openJournalPreview=async(touch=false)=>{
   await owner.locator('#journal').click();
   const reward=owner.locator('[data-journal-guidance] + [data-collector-keepsake]');
   await expect(reward).toBeVisible();
   const rarity=reward.locator('[data-quality=rare]');
   await expect(rarity).toContainText('Rare');
   await expect(rarity).toContainText('Collector’s chest');
   const preview=owner.getByRole('button',{name:'Preview '+shown.name+' on the wall'});
   if(touch)await preview.tap();
   else{await preview.focus();await owner.keyboard.press('Enter');}
  };
  if(earnedGauge){
   await openJournalPreview();
   const choice=owner.locator('select[data-town-focus=choose-keepsake]');
   const details=owner.getByText(shown.name+' · private preview.',{exact:true});
   await expect(details).toBeFocused();
   await expect(choice).toHaveValue(variant);
   await expect(owner.getByRole('img',{name:shown.name+' preview'})).toHaveAttribute('src',shown.art);
   await owner.getByRole('button',{name:'Cancel preview'}).click();
   await expect(owner.getByRole('button',{name:previewLabel})).toBeFocused();
   expect(commands).toEqual([]);
   await close(owner);
   await owner.setViewportSize({width:320,height:640});
   await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
   await openJournalPreview(true);
   await expect(details).toBeFocused();
   await expect(details).toBeInViewport();
   await expect(choice).toBeHidden();
   await expect(choice).toHaveValue(variant);
   expect(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   mkdirSync(output,{recursive:true});
   await owner.screenshot({path:output+'/journal-preview-phone.png'});
   await owner.keyboard.press(browserName==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab');
   const phoneConfirm=owner.getByRole('button',{name:'Display for visitors'});
   await expect(phoneConfirm).toBeFocused();
   await expect(phoneConfirm).toBeInViewport();
   await owner.screenshot({path:output+'/journal-confirm-phone.png'});
   expect(commands).toEqual([]);
   await owner.setViewportSize({width:1440,height:900});
   await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  }else{
   await arrange(owner);
   await openFrame();
   await owner.getByRole('button',{name:previewLabel}).click();
  }
  if(earnedGauge)await owner.getByText('Choose a different keepsake',{exact:true}).click();
  const picker=owner.getByRole('combobox',{name:earnedGauge?'Choose a keepsake':'Choose a certificate'});
  if(earnedWoodland||earnedGauge){
   if(earnedWoodland)await expect(picker).toBeFocused();
   await expect(picker.locator('option')).toHaveText(['Neighborhood Naturalist',shown.name]);
   if(earnedGauge){
    await picker.selectOption('naturalist');
    await expect(owner.getByText('Neighborhood Naturalist · private preview.',{exact:true})).toBeVisible();
    await expect(owner.locator('.home-keepsake [data-quality=common]')).toContainText('Neighborhood tree studies');
   }
   await picker.selectOption(variant);
   const tier=earnedGauge?'rare':'uncommon';
   const source=earnedGauge?'Collector’s chest':'Woodland repair quest';
   await expect(owner.locator('.home-keepsake [data-quality='+tier+']')).toContainText(source);
   await expect(owner.getByRole('img',{name:shown.name+' preview'})).toHaveAttribute('src',shown.art);
  }else{
   await expect(picker).toHaveCount(0);
   await expect(owner.getByRole('button',{name:'Display for visitors'})).toBeFocused();
  }
  expect(commands).toEqual([]);
  if(earnedGauge){
   await guest.locator('#journal').tap();
   await expect(guest.locator('[data-collector-keepsake]')).toContainText('inside your own home');
   await expect(guest.getByRole('button',{name:'Preview '+shown.name+' on the wall'})).toHaveCount(0);
   await close(guest);
  }
  await arrange(guest);
  await expect(guest.locator('[data-home-display=naturalist]')).toHaveCount(1);
  await expect(guest.locator('[data-home-display=naturalist]')).toBeHidden();
  await expect(guest.getByRole('button',{name:'Display for visitors'})).toHaveCount(0);
  mkdirSync(output,{recursive:true});
  await owner.screenshot({path:output+'/desktop-preview.png'});
  await owner.getByRole('button',{name:'Display for visitors'}).click();
  await expect.poll(async()=>({count:commands.length,status:await owner.locator('.town-status').textContent()})).toMatchObject({count:1});
  await expect.poll(()=>visual(owner)).toBe(false);
  release();
  const retry=owner.getByRole('button',{name:'Retry the same request'});
  await expect(retry).toBeVisible();
  await expect.poll(()=>visual(owner)).toBe(false);
  await retry.click();
  await expect(owner.getByRole('button',{name:'Take down frame'})).toBeVisible();
  expect(commands.slice(0,2)[0]).toEqual(commands.slice(0,2)[1]);
  expect(commands[0].keepsake).toBe(variant);
  await close(owner);
  await expect.poll(()=>visual(owner)).toBe(true);
  await owner.screenshot({path:output+'/desktop-hung.png'});
  if(earnedGauge){
   await openJournalPreview();
   await expect(owner.locator('.home-keepsake summary')).toBeFocused();
   await expect(owner.getByText('On display · '+shown.name)).toBeVisible();
   await expect(owner.getByRole('button',{name:'Display for visitors'})).toBeHidden();
   expect(commands).toHaveLength(2);
   await close(owner);
  }

  await guest.evaluate(()=>(window as any).__homeKeepsakeRefresh());
  await expect.poll(()=>visual(guest)).toBe(true);
  await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot.metrics().visual.home.keepsakeTexture)).toBe('home-'+variant);
  await expect(guest.locator('[data-home-display='+variant+']')).toBeVisible();
  await close(guest);
  await guest.screenshot({path:output+'/phone-room.png'});
  const frame=NATURALIST_KEEPSAKE.frame;
  const tap=await guest.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x:frame.x/TILE-.5,y:frame.y/TILE-.5});
  await guest.locator('canvas').tap({position:tap});
  await expect(guest.getByRole('heading',{name:shown.name,exact:true})).toBeVisible();
  await expect(guest.locator('[data-reading-keepsake] figcaption')).toContainText(shown.story);
  await guest.screenshot({path:output+'/phone-reading.png'});
  await close(guest);
  await guest.getByRole('button',{name:'Inspect '+shown.name,exact:true}).focus();
  await guest.keyboard.press('Enter');
  await expect(guest.locator('[data-reading-keepsake]')).toBeVisible();
  expect(commands).toHaveLength(2);
  await close(guest);
  await arrange(guest);
  await expect(guest.locator('[data-home-display='+variant+']')).toContainText(shown.name);
  await expect(guest.getByRole('button',{name:'Take down frame'})).toHaveCount(0);
  await guest.screenshot({path:output+'/phone-visitor.png'});

  await owner.setViewportSize({width:844,height:390});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await arrange(owner);
  const remove=owner.getByRole('button',{name:'Take down frame'});
  await remove.focus();
  await expect(remove).toBeInViewport();
  expect(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await owner.screenshot({path:output+'/short-owner.png'});
  await owner.keyboard.press('Enter');
  await expect.poll(()=>commands.length).toBe(3);
  await expect(owner.getByRole('button',{name:previewLabel})).toBeVisible();
  await close(owner);
  await expect.poll(()=>visual(owner)).toBe(false);
  await guest.evaluate(()=>(window as any).__homeKeepsakeRefresh());
  await expect(guest.locator('[data-keepsake-card]')).toBeHidden();
  await expect.poll(()=>visual(guest)).toBe(false);
  expect(ownerState.sketches).toEqual([...SURVEY_IDS]);
  expect(errors).toEqual([]);
 } finally {
  release();
  await desktop.close();
  await phone.close();
 }
});

test('the owner can show one earned plant to a current visitor and make it private again',async({browser})=>{
 const out=process.env.QA_EVIDENCE_DIR??'test-results/browser/windowsill';
 mkdirSync(out,{recursive:true});
 const ownerContext=await browser.newContext({viewport:{width:1440,height:900}});
 const guestContext=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const errors:string[]=[];
 const calls:unknown[]=[];
 const base=createWorkshop(Date.now());
 let revision=0,display=false;
 async function fixture(isOwner:boolean){
  const page=await (isOwner?ownerContext:guestContext).newPage();
  page.on('pageerror',error=>errors.push(error.message));
  const identity=isOwner?{id:'aster',name:'Aster'}:{id:'bea',name:'Bea'};
  let signedIn=false;
  let position={room:'home',homePlotId:'1',position:WINDOWSILL_STOP.point};
  const snapshot=()=>{
   const plot={id:'1',ownerId:'aster',ownerName:'Aster',level:1,placements:base.placements,
    workroomPlacements:emptyWorkroom(),...(display&&position.room==='home'?{windowsillPlant:'very-patient-sundew'}:{})};
   return {plantWindowsill:true,glasshousePlant:isOwner?'very-patient-sundew':undefined,
    playerId:identity.id,name:identity.name,
    workshop:{...base,revision:isOwner?revision:0},position,
    plot:isOwner?plot:null,plots:[plot],quest:{contentVersion:1,awarded:[]},
    bridge:{contributed:3,target:3,phase:'open',restored:true},seasonKey:'2026-11-24',scores:[],serverTime:Date.now(),
    serverInstance:'windowsill-fixture'};
  };
  await page.addInitScript(()=>{
   Object.defineProperty(window,'EventSource',{value:class extends EventTarget{
    onopen?:()=>void;
    constructor(){
     super();
     Object.assign(window,{__refreshSill:()=>this.dispatchEvent(new Event('invalidate'))});
     queueMicrotask(()=>this.onopen?.());
    }
    close(){}
   }});
  });
  await page.route('**/api/town/**',route=>{
   const endpoint=new URL(route.request().url()).pathname.split('/').at(-1);
   if(endpoint==='fixtures')return route.fulfill({json:{fixtures:[identity]}});
   if(endpoint==='login'){signedIn=true;return route.fulfill({json:{snapshot:snapshot()}});}
   if(endpoint==='snapshot')return signedIn?route.fulfill({json:{snapshot:snapshot()}}):route.fulfill({status:401});
   if(endpoint==='movement'){position=route.request().postDataJSON();return route.fulfill({json:{ok:true,position}});}
   if(endpoint==='command'){
    const command=route.request().postDataJSON();
    calls.push(command);
    expect(isOwner).toBe(true);
    expect(command).toMatchObject({kind:'glasshouse-display-plant',plotId:'1',expectedRevision:revision});
    display=command.display;
    revision++;
    return route.fulfill({json:{ok:true,message:display?'Plant on display for visitors.':'Plant back in your private collection.',snapshot:snapshot()}});
   }
   return route.fulfill({status:404});
  });
  await page.goto('/?town=1&sky-study=1&phase=day');
  const connected=page.waitForResponse(response=>response.ok()&&response.url().endsWith('/api/town/snapshot'));
  await page.getByRole('button',{name:identity.name,exact:true}).click();
  await (await connected).finished();
  await expect.poll(()=>page.evaluate(()=>{
   const pilot=(window as any).__pilot;
   return pilot?.metrics().ready&&pilot.snapshot().room==='home'&&!pilot.snapshot().locked;
  })).toBe(true);
  return page;
 }
 const visual=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.home.windowsillPlant);
 const refresh=(page:Page)=>page.evaluate(()=>(window as any).__refreshSill());
 const inspect=(page:Page)=>page.getByRole('button',{name:'Inspect Windowsill',exact:true});
 try{
  const [owner,guest]=await Promise.all([fixture(true),fixture(false)]);
  await expect(inspect(owner)).toBeEnabled();
  await expect(inspect(guest)).toHaveCount(0);
  await owner.locator('#bag').click();
  await expect(owner.locator('.bag-nursery-keepsake')).toContainText('Very patient sundew');
  const walk=owner.getByRole('button',{name:'Walk to your windowsill',exact:true});
  // Opening the Bag can briefly disable routes while movement is confirmed.
  await expect(walk).toBeEnabled();
  await walk.press('Enter');
  await expect(owner.getByRole('dialog')).toContainText('Private in your collection');
  await expect.poll(()=>visual(owner)).toBe(null);
  expect(calls).toHaveLength(0);
  await owner.screenshot({path:out+'/desktop-private.png'});
  await owner.getByRole('button',{name:'Display plant for visitors',exact:true}).press('Enter');
  await expect(owner.getByRole('dialog')).toContainText('On display for visitors');
  await expect.poll(()=>visual(owner)).toBe('very-patient-sundew');
  await owner.getByRole('button',{name:'Close panel'}).click();
  await owner.screenshot({path:out+'/desktop-shown.png'});
  await refresh(guest);
  await expect.poll(()=>visual(guest)).toBe('very-patient-sundew');
  await inspect(guest).tap();
  await expect(guest.getByRole('heading',{name:'Very patient sundew',exact:true})).toBeVisible();
  await expect(guest.getByRole('button',{name:'Return plant to my collection',exact:true})).toHaveCount(0);
  await guest.screenshot({path:out+'/phone-visitor.png'});
  await owner.setViewportSize({width:844,height:390});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await inspect(owner).click();
  const remove=owner.getByRole('button',{name:'Return plant to my collection',exact:true});
  await remove.scrollIntoViewIfNeeded();
  await expect(remove).toBeInViewport({ratio:1});
  await owner.screenshot({path:out+'/short-remove.png'});
  await remove.press('Enter');
  await expect(owner.getByRole('dialog')).toContainText('Private in your collection');
  await refresh(guest);
  await expect.poll(()=>visual(guest)).toBe(null);
  await expect(guest.getByRole('dialog')).toHaveCount(0);
  await expect(inspect(guest)).toHaveCount(0);
  expect(calls).toHaveLength(2);
  expect(errors).toEqual([]);
 }finally{
  await ownerContext.close();
  await guestContext.close();
 }
});

test('an expanded home can share two distinct keepsakes and move the original on either screen',async({browser})=>{
 const output=(process.env.QA_EVIDENCE_DIR??'test-results/browser/home-keepsake')+'/expanded-gallery';
 const game=process.env.IH2_GALLERY_TEST_GAME_URL??'http://127.0.0.1:4208';
 const wide=await browser.newContext({viewport:{width:1440,height:900}});
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const owner=await wide.newPage(),guest=await phone.newPage();
 const errors:string[]=[];
 const hanging=HOME_KEEPSAKES['notice-hanging'];
 const frameArt=new Set<string>(Object.values(HOME_KEEPSAKES).map(item=>item.art));
 const trackArt=(page:Page)=>{
  const requests:string[]=[];
  page.on('request',request=>{
   const {pathname}=new URL(request.url());
   if(frameArt.has(pathname))requests.push(pathname);
  });
  return requests;
 };
 const ownerArt=trackArt(owner),guestArt=trackArt(guest);
 let releaseHanging!:()=>void;
 const heldHanging=new Promise<void>(resolve=>releaseHanging=resolve);
 await guest.route('**'+hanging.art,async route=>{
  await heldHanging;
  await route.continue();
 });
 const close=(page:Page)=>page.getByRole('button',{name:'Close panel'}).click();
 const arrange=async(page:Page)=>{
  await page.locator('#bag').click();
  await page.getByRole('button',{name:'Inspect or arrange a house'}).click();
 };
 async function join(page:Page,name:string){
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(game+'/?town=1&sky-study=1&phase=day');
  await page.getByRole('button',{name,exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>{
   const pilot=(window as any).__pilot;
   return pilot?.metrics().ready&&pilot.snapshot().room==='home-expanded'&&!pilot.snapshot().locked;
  })).toBe(true);
 }
 const art=(page:Page)=>page.evaluate(()=>{
  const home=(window as any).__pilot?.metrics().visual.home;
  return [home?.keepsakeTexture??null,home?.workroomKeepsakeTexture??null];
 });
 try{
  mkdirSync(output,{recursive:true});
  await join(owner,'Frame');
  await join(guest,'Visitor');
  expect(ownerArt).toEqual([]);
  expect(guestArt).toEqual([]);
  await arrange(owner);
  await owner.locator('.home-keepsake summary').click();
  const location=owner.getByRole('combobox',{name:'Display location'});
  await expect(location.locator('option')).toHaveText(['Entry display · Empty','Workroom display · Empty']);
  await owner.getByRole('button',{name:'Preview a keepsake',exact:true}).click();
  await owner.getByRole('button',{name:'Display for visitors',exact:true}).click();
  await expect(location.locator('option').first()).toHaveText('Entry display · Neighborhood Naturalist');
  await location.selectOption('workroom');
  await owner.getByRole('button',{name:'Preview a keepsake',exact:true}).click();
  await owner.getByRole('combobox',{name:'Choose a keepsake',exact:true}).selectOption('notice-hanging');
  await expect(owner.locator('.home-keepsake [data-quality=rare]')).toContainText('Crafted at the sewing table');
  await expect(owner.locator('[data-display-slot=entry]')).toBeVisible();
  await owner.screenshot({path:output+'/desktop-preview.png'});
  await owner.getByRole('button',{name:'Display for visitors',exact:true}).click();
  await expect(location.locator('option').last()).toContainText(hanging.name);
  await close(owner);
  await expect.poll(()=>guestArt).toContain(hanging.art);
  await expect.poll(()=>art(guest)).toEqual(['home-naturalist',null]);
  expect([...new Set(guestArt)].sort()).toEqual([NATURALIST_KEEPSAKE.art,hanging.art].sort());
  const hangingArtReceived=guest.waitForResponse(response=>new URL(response.url()).pathname===hanging.art);
  releaseHanging();
  expect((await hangingArtReceived).ok()).toBe(true);
  await expect.poll(()=>art(guest)).toEqual(['home-naturalist','home-notice-hanging']);
  await owner.screenshot({path:output+'/desktop-displays.png'});
  const frame=HOME_DISPLAY_FRAMES.workroom;
  const hit=await guest.evaluate(point=>(window as any).__pilot.screenPoint(point.x,point.y),{x:frame.x/TILE-.5,y:frame.y/TILE-.5});
  await guest.locator('canvas').tap({position:hit,timeout:5000});
  await expect(guest.locator('[data-reading-display=workroom]')).toContainText(hanging.story);
  await guest.screenshot({path:output+'/phone-reading.png'});
  await close(guest);
  await arrange(guest);
  await expect(guest.locator('[data-keepsake-card=entry]')).toContainText('Neighborhood Naturalist');
  await expect(guest.locator('[data-keepsake-card=workroom]')).toContainText(hanging.name);
  await expect(guest.getByRole('combobox',{name:'Display location'})).toHaveCount(0);
  await guest.screenshot({path:output+'/phone-displays.png'});

  await owner.setViewportSize({width:844,height:390});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await arrange(owner);
  const details=owner.locator('.home-keepsake');
  if(await details.getAttribute('open')===null)await details.locator('summary').click();
  await location.selectOption('entry');
  await owner.getByRole('button',{name:'Preview a keepsake',exact:true}).click();
  const move=owner.getByRole('button',{name:'Move to entry display',exact:true});
  await move.focus();
  await expect(move).toBeInViewport();
  const explanation=owner.locator('.keepsake-confirm p');
  await expect(explanation).toContainText(hanging.name+' moves from the workroom display.');
  await expect(explanation).toContainText('Neighborhood Naturalist returns to your collection.');
  await expect(owner.locator('[data-existing-display]')).toBeHidden();
  await explanation.scrollIntoViewIfNeeded();
  await expect(move).toBeInViewport();
  expect(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await owner.screenshot({path:output+'/short-move.png'});
  // A fresh visitor gets only the already displayed art for this exact home.
  // Hold the hanging while the owner changes its slot, then let the original
  // request complete. The former wall must stay empty.
  const lateGuest=await phone.newPage();
  const lateRequests=trackArt(lateGuest);
  let releaseLate!:()=>void;
  const lateImage=new Promise<void>(resolve=>releaseLate=resolve);
  try{
   await lateGuest.route('**'+hanging.art,async route=>{
    await lateImage;
    await route.continue();
   });
   await lateGuest.goto(game+'/?town=1&sky-study=1&phase=day');
   await expect(lateGuest.locator('#location')).toContainText('home');
   await expect.poll(()=>lateRequests).toContain(hanging.art);
   await expect.poll(()=>art(lateGuest)).toEqual(['home-naturalist',null]);
   await move.press('Enter');
   await expect.poll(()=>art(guest)).toEqual(['home-notice-hanging',null]);
   await expect.poll(()=>art(lateGuest)).toEqual([null,null]);
   releaseLate();
   await expect.poll(()=>art(lateGuest)).toEqual(['home-notice-hanging',null]);
   expect([...new Set(lateRequests)].sort()).toEqual([NATURALIST_KEEPSAKE.art,hanging.art].sort());
  }finally{
   releaseLate();
   await lateGuest.close();
  }
  await expect(guest.locator('[data-keepsake-card=workroom]')).toBeHidden();
  await expect(guest.locator('[data-keepsake-card=entry]')).toContainText(hanging.name);
  expect(errors).toEqual([]);
  writeFileSync(output+'/art-requests.json',JSON.stringify({
   emptyOwner:0,emptyGuest:0,visitorRequests:guestArt,
   disclosure:'Native two-resident practice gallery. Fictional sign-ins and prior unlocked rewards. Browser delays the selected art response without replacing its bytes or the API.',
  },null,2));
 }finally{
  releaseHanging();
  await wide.close();
  await phone.close();
 }
});

test('an opted-in guestbook lets a phone visitor leave and withdraw a preset note',async({browser},info)=>{
 const game=process.env.IH2_GALLERY_TEST_GAME_URL??'http://127.0.0.1:4208';
 const wide=await browser.newContext({viewport:{width:1440,height:900}});
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const owner=await wide.newPage(),guest=await phone.newPage();
 const errors:string[]=[];
 const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const book=(page:Page)=>page.locator('.home-guestbook-link');
 const ownerNotes=owner.getByRole('list',{name:'Recent guestbook notes'});
 const guestNotes=guest.getByRole('list',{name:'Recent guestbook notes'});
 let resumeEntry!:()=>void,resumeRead!:()=>void,entryDone!:()=>void,readReady!:()=>void;
 const holdEntry=new Promise<void>(resolve=>resumeEntry=resolve);
 const holdRead=new Promise<void>(resolve=>resumeRead=resolve);
 const entryCommitted=new Promise<void>(resolve=>entryDone=resolve);
 const readIntercepted=new Promise<void>(resolve=>readReady=resolve);
 let releaseOffline!:()=>void,offlineReadReady!:()=>void,releaseRecovery!:()=>void,recoveryReady!:()=>void;
 const offlineGate=new Promise<void>(resolve=>releaseOffline=resolve);
 const offlineRead=new Promise<void>(resolve=>offlineReadReady=resolve);
 const recoveryGate=new Promise<void>(resolve=>releaseRecovery=resolve);
 const recoveryRead=new Promise<void>(resolve=>recoveryReady=resolve);
 async function join(page:Page,name:string){
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(game+'/?town=1&sky-study=1&phase=day');
  await action(page,name).click();
  await expect(page.locator('#location')).toHaveAttribute('data-room','home-expanded');
  await action(page,'Bag').click();
  await action(page,'Inspect or arrange a house').click();
 }
 try{
  await join(owner,'Frame');
  await join(guest,'Visitor');
  await expect(book(guest)).toBeHidden();
  for(const page of [owner,guest]){
   await action(page,'Close panel').click();
   await action(page,'Places').click();
   const stop=await revealPlace(page,'[data-destination=home-guestbook]');
   await stop.press('Enter');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe(HOME_GUESTBOOK_STOP.id);
  }
  await action(owner,'Open guestbook').press('Enter');
  const point=HOME_GUESTBOOK_PROP;
  const hit=await guest.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x,y),{x:point.x,y:point.y-.45});
  await guest.screenshot({path:info.outputPath('phone-guestbook-in-room.png')});
  await guest.locator('canvas').tap({position:hit,timeout:5000});
  await expect(guest.locator('.home-guestbook')).toContainText('The guestbook is closed.');
  await expect(action(guest,'Sign guestbook')).toHaveCount(0);
  await action(guest,'Close panel').tap();
  const toggle=action(owner,'Open guestbook to visitors');
  await expect(toggle).toBeVisible();
  await toggle.press('Enter');
  await expect(action(owner,'Close guestbook to visitors')).toBeFocused();
  await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook?.open)).toBe(true);
  await expect(guest.locator('dialog[open]')).toHaveCount(0);
  await guest.locator('canvas').tap({position:hit});
  const chooser=guest.getByRole('combobox',{name:'Choose a note'});
  const sign=action(guest,'Sign guestbook');
  await expect(sign).toBeDisabled();
  await chooser.selectOption('clipboard');
  await expect(guest.locator('.guestbook-draft')).toContainText(HOME_NOTE_STAMPS.clipboard);
  await expect(sign).toBeEnabled();
  await guest.screenshot({path:info.outputPath('phone-guestbook-sign.png')});
  await sign.tap();
  await expect(guestNotes).toContainText(HOME_NOTE_STAMPS.clipboard);
  await expect(ownerNotes).toContainText('Visitor');
  await expect(ownerNotes).toContainText(HOME_NOTE_STAMPS.clipboard);
  await owner.screenshot({path:info.outputPath('desktop-guestbook-note.png')});
  const editIds:string[]=[];
  await guest.route('**/api/town/command',async route=>{
   const data=route.request().postDataJSON();
   if(data.kind!=='home-guestbook'||data.action?.stamp!=='tea')return route.continue();
   editIds.push(data.id);
   if(editIds.length!==1)return route.continue();
   const actual=await route.fetch();
   expect((await actual.json()).ok).toBe(true);
   await route.abort();
  });
  await guest.getByRole('combobox',{name:'Change your note'}).selectOption('tea');
  await action(guest,'Save your new note').tap();
  const retry=action(guest,'Retry the same request');
  await expect(retry).toBeVisible();
  await expect(ownerNotes).toContainText(HOME_NOTE_STAMPS.tea);
  await expect(ownerNotes.locator('li')).toHaveCount(1);

  await owner.setViewportSize({width:844,height:390});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  const closeBook=action(owner,'Close guestbook to visitors');
  await closeBook.focus();
  await expect(closeBook).toBeInViewport({ratio:1});
  expect(await owner.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await owner.screenshot({path:info.outputPath('short-guestbook-owner.png')});
  await closeBook.press('Enter');
  await expect(toggle).toBeEnabled();

  await expect(guestNotes).toHaveCount(0);
  await expect(guest.locator('.home-guestbook')).toContainText('The guestbook is closed.');
  await expect(retry).toBeVisible();
  await expect(ownerNotes).toContainText(HOME_NOTE_STAMPS.tea);
  expect(editIds).toHaveLength(1);
  await retry.tap();
  await expect(action(guest,'Remove my note')).toBeEnabled();
  expect(editIds).toHaveLength(2);
  expect(new Set(editIds).size).toBe(1);
  await action(guest,'Remove my note').tap();
  await expect(ownerNotes.locator('li')).toHaveCount(0);
  await action(guest,'Back to house').tap();
  await expect(book(guest)).toBeHidden();

  await toggle.press('Enter');
  await expect(book(guest)).toBeVisible();
  await book(guest).tap();
  await chooser.selectOption('decor');
  await sign.tap();
  await expect(guestNotes).toContainText(HOME_NOTE_STAMPS.decor);
  const otherTab=await phone.newPage();
  await otherTab.goto(game+'/?town=1&sky-study=1&phase=day');
  await expect(otherTab.locator('#location')).toHaveAttribute('data-room','home-expanded');
  await action(otherTab,'Places').tap();
  await otherTab.locator('[data-destination=home-door]').tap();
  await expect.poll(()=>otherTab.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('home-door');
  // A scope event must remove the notes immediately. Hold the new
  // position until the other tab has shown its pending access state.
  let releaseExit!:()=>void;
  const exitGate=new Promise<void>(resolve=>releaseExit=resolve);
  const holdExit=async(route:import('@playwright/test').Route)=>{
   const response=await route.fetch();
   if((await response.json()).snapshot?.position?.room==='square')await exitGate;
   await route.fulfill({response});
  };
  await guest.route('**/api/town/snapshot',holdExit);
  try{
   await action(otherTab,'Enter town square').tap();
   await expect(otherTab.locator('#location')).toHaveAttribute('data-room','square',{timeout:20000});
   await expect(guestNotes).toHaveCount(0);
   await expect(guest.locator('.home-guestbook')).toContainText('Checking guestbook access');
  }finally{releaseExit();}
  await guest.unroute('**/api/town/snapshot',holdExit);
  await expect(guest.locator('.home-guestbook')).toContainText('Enter this home');
  const response=await guest.request.get(game+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA}});
  expect(response.ok()).toBe(true);
  expect((await response.json()).snapshot.homeGuestbook).toBeUndefined();

  const homeId=await owner.evaluate(()=>(window as any).__pilot.town()?.plot.id as string);
  let delayRead=false;
  await otherTab.route('**/api/town/snapshot',async route=>{
   if(!delayRead)return route.continue();
   readReady();
   await holdRead;
   await route.continue();
  });
  await otherTab.route('**/api/town/command',async route=>{
   const data=route.request().postDataJSON();
   if(data.kind!=='enter-home')return route.continue();
   const accepted=await route.fetch();
   expect((await accepted.json()).snapshot.homeGuestbook).toMatchObject({open:true,notes:[{stamp:'decor'}]});
   entryDone();
   await holdEntry;
   await route.fulfill({response:accepted});
  });
  await action(otherTab,'Places').tap();
  await (await revealPlace(otherTab,'[data-destination=residential-gate]')).tap();
  await expect(otherTab.locator('#location')).toHaveAttribute('data-room','neighborhood');
  await action(otherTab,'Places').tap();
  const site=HOME_SITE_PREFIX+addressForPlot(homeId).slot;
  await (await revealPlace(otherTab,'[data-destination="'+site+'"]')).tap();
  await entryCommitted;
  delayRead=true;
  await closeBook.press('Enter');
  await expect(toggle).toBeEnabled();
  await readIntercepted;
  resumeEntry();
  await expect(otherTab.locator('#location')).toHaveAttribute('data-room','home-expanded');
  expect(await otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook)).toBeUndefined();
  delayRead=false;
  resumeRead();
  await expect.poll(()=>otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook)).toMatchObject({open:false,notes:[]});

  await toggle.press('Enter');
  await expect.poll(()=>otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook?.open)).toBe(true);
  const events='**/api/town/events?*';
  await otherTab.route(events,route=>route.abort());
  // Install the gate before navigation. Room arrival may launch another
  // snapshot before Playwright sees the location change. Returning to the
  // tab shares that in-flight read, so a late gate can wait forever.
  let bootRead=true;
  let holdingOffline=true;
  await otherTab.route('**/api/town/snapshot',async route=>{
   if(bootRead){bootRead=false;return route.continue();}
   if(holdingOffline){
    holdingOffline=false;
    const openSnapshot=await route.fetch();
    expect((await openSnapshot.json()).snapshot.homeGuestbook.open).toBe(true);
    offlineReadReady();
    await offlineGate;
    await route.fulfill({response:openSnapshot});
   }else{
    recoveryReady();
    await recoveryGate;
    await route.continue();
   }
  });
  const rawSnapshot=otherTab.waitForResponse(result=>result.ok()&&result.url().endsWith('/api/town/snapshot'));
  await otherTab.reload();
  expect((await (await rawSnapshot).json()).snapshot.homeGuestbook).toMatchObject({open:true,notes:[{stamp:'decor'}]});
  await expect(otherTab.locator('#location')).toHaveAttribute('data-room','home-expanded');
  expect(await otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook)).toBeUndefined();
  const resume=()=>otherTab.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await resume();
  await offlineRead;
  await closeBook.press('Enter');
  await expect(toggle).toBeEnabled();
  await otherTab.unroute(events);
  await resume();
  await expect(otherTab.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town',{timeout:16000});
  releaseOffline();
  await recoveryRead;
  expect(await otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook)).toBeUndefined();
  releaseRecovery();
  await expect.poll(()=>otherTab.evaluate(()=>(window as any).__pilot.town()?.homeGuestbook),{timeout:16000}).toMatchObject({open:false,notes:[]});
  expect(errors).toEqual([]);
 }finally{
  resumeEntry();
  resumeRead();
  releaseOffline();
  releaseRecovery();
  await wide.close();
  await phone.close();
 }
});

test('The earned dial is private until the owner displays it for the visitor',async({browser},info)=>{
 const game=process.env.IH2_GALLERY_TEST_GAME_URL??'http://127.0.0.1:4208';
 const ownerContext=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const guestContext=await browser.newContext({viewport:{width:1440,height:900}});
 const owner=await ownerContext.newPage(),guest=await guestContext.newPage();
 const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const frame=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.home.keepsakeTexture);
 const errors:string[]=[];
 for(const page of [owner,guest])page.on('pageerror',error=>errors.push(error.message));
 const join=async(page:Page,name:string)=>{
  await page.goto(game+'/?town=1&sky-study=1&phase=day');
  await button(page,name).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready&&
    (window as any).__pilot.snapshot().room==='home-expanded')).toBe(true);
 };
 try{
  await Promise.all([join(owner,'Dial Keeper'),join(guest,'Dial Guest')]);
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await button(owner,'Journal').tap();
  const journal=owner.locator('[data-collector-dial]');
  await expect(journal).toContainText('Found in a Collector rematch.');
  await button(owner,'Preview Blue Enamel Dial on the wall').tap();
  await expect(owner.getByText('Blue Enamel Dial · private preview.',{exact:true})).toBeFocused();
  await expect.poll(()=>frame(guest)).toBeNull();
  await owner.screenshot({path:info.outputPath('phone-dial-private-preview.png')});
  await button(owner,'Display for visitors').tap();
  await expect.poll(()=>frame(guest)).toBe('home-collector-dial');
  await button(owner,'Close panel').tap();
  await guest.screenshot({path:info.outputPath('desktop-dial-on-wall.png')});
  const anchor=HOME_DISPLAY_FRAMES.entry;
  const position=await guest.evaluate(point=>(window as any).__pilot.screenPoint(point.x,point.y),
    {x:anchor.x/TILE-.5,y:anchor.y/TILE-.5});
  await guest.locator('canvas').click({position});
  const reader=guest.locator('[data-reading-keepsake=collector-dial]');
  await expect(reader).toContainText(COLLECTOR_DIAL.story);
  await expect(guest.getByRole('heading',{name:COLLECTOR_DIAL.name})).toBeVisible();
  await guest.screenshot({path:info.outputPath('desktop-dial-visitor.png')});
  await button(guest,'Close panel').click();
  await button(guest,'Journal').click();
  await expect(guest.locator('[data-collector-dial]')).toHaveCount(0);
  expect(errors).toEqual([]);
 }finally{await Promise.all([ownerContext.close(),guestContext.close()]);}
});

test('An earned Pond Watch print previews privately and updates an actual visiting resident',async({browser},info)=>{
 const game=(process.env.IH2_HOUSING_TEST_GAME_URL??'http://127.0.0.1:4231')+'/?town=1&sky-study=1&phase=day';
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,guest]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const own=(name:string)=>owner.getByRole('button',{name,exact:true});
 const frame=()=>guest.evaluate(()=>(window as any).__pilot?.metrics().visual.home.keepsakeTexture);
 try{
  await Promise.all([owner,guest].map(page=>page.goto(game)));
  await own('Bank Keeper').tap();
  await guest.getByRole('button',{name:'Bank Guest',exact:true}).click();
  await Promise.all([owner,guest].map(page=>expect(page.locator('#location')).toHaveAttribute('data-room','home-expanded')));
  await own('Journal').tap();
  await expect(owner.locator('[data-pond-watch-journal]')).toContainText('3 of 3');
  await own('Preview your pond print').tap();
  await expect(owner.getByText('The pond is in session · private preview.',{exact:true})).toBeFocused();
  const display=own('Display for visitors');
  await expect(display).toBeEnabled();
  expect(await frame()).toBeNull();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await display.scrollIntoViewIfNeeded();
  await expect(display).toBeInViewport();
  await owner.screenshot({path:info.outputPath('phone-pond-display-preview.png')});
  await display.tap();
  await expect.poll(frame).toBe('home-pond-print');
  const entry=HOME_DISPLAY_FRAMES.entry;
  const at=await guest.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x,y),{x:entry.x/TILE-.5,y:entry.y/TILE-.5});
  const canvas=(await guest.locator('canvas').boundingBox())!;
  // The texture key can exist even when a dimensionless SVG rasterizes black.
  await expect.poll(async()=>{
   const png=await guest.screenshot({clip:{x:Math.round(canvas.x+at.x-19),y:Math.round(canvas.y+at.y-13),width:38,height:26}});
   return guest.evaluate(async data=>{
    const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
    const sample=document.createElement('canvas');sample.width=image.width;sample.height=image.height;
    const context=sample.getContext('2d')!;context.drawImage(image,0,0);
    const pixels=context.getImageData(0,0,sample.width,sample.height).data;
    let pond=0;
    for(let i=0;i<pixels.length;i+=4){
     const [red,green,blue]=[pixels[i],pixels[i+1],pixels[i+2]];
     if(red>105&&red<178&&green>red+20&&blue>red+12)pond++;
    }
    return pond/(pixels.length/4);
   },png.toString('base64'));
  }).toBeGreaterThan(.1);
  await guest.screenshot({path:info.outputPath('desktop-pond-display.png')});
  await own('Take down frame').tap();
  await expect.poll(frame).toBeNull();
  await owner.reload();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.town()?.pondWatch?.recorded.length)).toBe(3);
  await own('Journal').tap();
  await expect(own('Preview your pond print')).toBeVisible();
  await guest.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(guest.locator('[data-pond-watch-journal]')).toHaveCount(0);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('home views load only placed furniture and discard a late result at its old nook',async({browser},info)=>{
 const game=process.env.IH2_GALLERY_TEST_GAME_URL??'http://127.0.0.1:4208';
 if(!['http://127.0.0.1:4208','http://127.0.0.1:4270'].includes(game))throw Error('Use a disposable home-art fixture.');
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const mobile=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const [owner,guest]=await Promise.all([desktop.newPage(),mobile.newPage()]);
 const errors:string[]=[];
 const lampPath='/art/joinery/home-lamp-world.svg';
 const furniture=new Set(
  Object.entries(HOME_ART.furniture).flatMap(([id,item])=>id==='letterbox'?
   ['leaf','sun','moth'].map(motif=>'/art/commission/letterbox-'+motif+'-closed.svg'):
   [id==='teapot'?'/art/cafe/teapot-world.svg':homeItemArt(item.world)]),
 );
 const traces=new Map<Page,string[]>([[owner,[]],[guest,[]]]);
 const ownerTextureRequests:string[]=[];
 const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const rendered=(page:Page)=>page.evaluate(()=>(window as any).__pilot.metrics().visual.home.furniture
  .map(({texture,x,y}:{texture:string;x:number;y:number})=>({texture,x,y})));
 const placements=()=>owner.evaluate(()=>(window as any).__pilot.town().plot);
 const sections=(page:Page)=>page.evaluate(()=>performance.getEntriesByType('resource').map(entry=>{
  const timing=entry as PerformanceResourceTiming;
  return {path:new URL(timing.name).pathname,decoded:timing.decodedBodySize,transfer:timing.transferSize};
 }));
 let release!:()=>void;
 const held=new Promise<void>(done=>release=done);
 for(const [page,requests] of traces){
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{
   const path=new URL(request.url()).pathname;
   if(!furniture.has(path))return;
   requests.push(path);
   if(page===owner&&request.resourceType()!=='image')ownerTextureRequests.push(path);
  });
 }
 await guest.route('**'+lampPath,async route=>{await held;await route.continue();});
 const join=async(page:Page,name:string)=>{
  await page.goto(game+'/?town=1&sky-study=1&phase=night&weather=clear');
  await button(page,name).click();
  await expect(page.locator('#location')).toHaveAttribute('data-room','home-expanded');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.home.room)).toBe('home-expanded');
 };
 try{
  await join(owner,'Frame');
  await join(guest,'Visitor');
  const empty=await Promise.all([sections(owner),sections(guest)]);
  const metrics=empty.map(resources=>resources.filter(resource=>furniture.has(resource.path)));
  writeFileSync(info.outputPath('empty-home-furniture-transfer.json'),JSON.stringify({engine:info.project.use.browserName,metrics},null,2)+'\n');
  expect(traces.get(owner)).toEqual([]);
  expect(traces.get(guest)).toEqual([]);

  await button(owner,'Bag').click();
  await button(owner,'Inspect or arrange a house').click();
  await owner.getByRole('combobox',{name:'Owned furniture for plot'}).selectOption('lamp');
  const nook=owner.getByRole('combobox',{name:'Plot furniture position'});
  await nook.selectOption('north-middle');
  await button(owner,'Place owned furniture here').click();
  await expect.poll(async()=>(await placements()).placements['north-middle']).toBe('lamp');
  await expect.poll(async()=>(await rendered(owner)).map(({texture})=>texture)).toEqual(['home-lamp-world']);
  const original=(await rendered(owner))[0]!;
  await expect.poll(()=>traces.get(guest)).toEqual([lampPath]);
  expect(await rendered(guest)).toEqual([]);
  await nook.selectOption('workroom-south');
  await button(owner,'Place owned furniture here').click();
  await expect.poll(async()=>(await placements()).workroomPlacements['workroom-south']).toBe('lamp');
  await expect.poll(async()=>(await placements()).placements['north-middle']).toBe(null);
  await expect.poll(async()=>(await rendered(owner))[0]?.x).not.toBe(original.x);
  const moved=await rendered(owner);
  release();
  await expect.poll(()=>rendered(guest)).toEqual(moved);
  expect(ownerTextureRequests).toEqual([lampPath]);
  expect(traces.get(guest)).toEqual([lampPath]);
  await button(owner,'Close panel').click();
  await owner.screenshot({path:info.outputPath('desktop-current-furniture.png')});
  await guest.screenshot({path:info.outputPath('phone-visitor-furniture.png')});
  expect(errors).toEqual([]);
 }finally{
  release();
  await Promise.all([desktop.close(),mobile.close()]);
 }
});

test('a returning connection retries only current home art and stops after one recovery',async({browser},info)=>{
 const game=process.env.IH2_GALLERY_TEST_GAME_URL??'http://127.0.0.1:4208';
 if(!['http://127.0.0.1:4208','http://127.0.0.1:4270'].includes(game))throw Error('Use a disposable home-art fixture.');
 const wide=await browser.newContext({viewport:{width:1440,height:900}});
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const [owner,guest]=await Promise.all([wide.newPage(),phone.newPage()]);
 const stoolArt='/art/joinery/home-stool-world.svg';
 const printArt=NATURALIST_KEEPSAKE.art;
 const seen={stool:0,print:0};
 const guestCommands:string[]=[];
 const errors:string[]=[];
 let recovered=false;
 for(const page of [owner,guest])page.on('pageerror',error=>errors.push(error.message));
 guest.on('request',request=>{
  if(new URL(request.url()).pathname==='/api/town/command')guestCommands.push(request.method());
 });
 await guest.route('**'+stoolArt,async route=>{
  seen.stool++;
  if(recovered)await route.continue();
  else await route.fulfill({status:503,body:'Disposable artwork outage.'});
 });
 await guest.route('**'+printArt,async route=>{
  seen.print++;
  await route.fulfill({status:503,body:'Disposable artwork outage.'});
 });
 const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const room=(page:Page)=>page.evaluate(()=>(window as any).__pilot.metrics().visual.home);
 const visitorStool=async()=>(await room(guest)).furniture.filter((item:{texture:string})=>item.texture==='home-stool-world');
 const ownerStool=async()=>(await room(owner)).furniture.find((item:{texture:string})=>item.texture==='home-stool-world');
 const ownerPlot=()=>owner.evaluate(()=>(window as any).__pilot.town().plot);
 const reconnect=()=>guest.evaluate(()=>window.dispatchEvent(new Event('online')));
 const join=async (page:Page,name:string)=>{
  await page.goto(game+'/?town=1&sky-study=1&phase=day');
  await button(page,name).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready&&(window as any).__pilot?.metrics().visual.home.room)).toBe('home-expanded');
 };
 try{
  await join(owner,'Frame');
  await join(guest,'Visitor');
  await button(owner,'Bag').click();
  await button(owner,'Inspect or arrange a house').click();
  await owner.getByRole('combobox',{name:'Owned furniture for plot'}).selectOption('stool');
  const nook=owner.getByRole('combobox',{name:'Plot furniture position'});
  await nook.selectOption('north-east');
  const stoolFailure=guest.waitForResponse(response=>new URL(response.url()).pathname===stoolArt);
  await button(owner,'Place owned furniture here').click();
  expect((await stoolFailure).status()).toBe(503);
  await expect.poll(()=>ownerStool()).toBeDefined();
  const first=await ownerStool();
  await nook.selectOption('workroom-north');
  await button(owner,'Place owned furniture here').click();
  await expect.poll(async()=>(await ownerStool())?.x).not.toBe(first.x);
  const current=await ownerStool();
  const layoutBefore=await ownerPlot();
  expect(await visitorStool()).toEqual([]);

  const gallery=owner.locator('.home-keepsake');
  if(await gallery.getAttribute('open')===null)await gallery.locator('summary').click();
  await owner.getByRole('combobox',{name:'Display location'}).selectOption('workroom');
  await button(owner,'Preview a keepsake').or(button(owner,'Preview your certificate')).click();
  const choice=owner.getByRole('combobox',{name:'Choose a keepsake'});
  if(await choice.isVisible())await choice.selectOption('naturalist');
  const printFailure=guest.waitForResponse(response=>new URL(response.url()).pathname===printArt);
  await button(owner,'Display for visitors').click();
  expect((await printFailure).status()).toBe(503);
  await expect.poll(async()=>(await room(owner)).workroomKeepsakeTexture).toBe('home-naturalist');
  const beforeRecovery=await ownerPlot();
  await button(owner,'Close panel').click();
  expect(seen).toEqual({stool:1,print:1});
  expect((await room(guest)).workroomKeepsakeTexture).toBeNull();

  recovered=true;
  const remainingFailure=guest.waitForResponse(response=>new URL(response.url()).pathname===printArt);
  await reconnect();
  expect((await remainingFailure).status()).toBe(503);
  await expect.poll(visitorStool).toEqual([current]);
  await reconnect();
  await reconnect();
  // Give a duplicate browser notification enough time to produce an observable request.
  await guest.waitForTimeout(300);
  expect(seen).toEqual({stool:2,print:2});
  expect((await room(guest)).workroomKeepsakeTexture).toBeNull();
  expect((await ownerPlot()).workroomPlacements).toEqual(layoutBefore.workroomPlacements);
  expect(await ownerPlot()).toEqual(beforeRecovery);
  expect(guestCommands).toEqual([]);
  expect(errors).toEqual([]);
  await owner.screenshot({path:info.outputPath('desktop-owner-confirmed-display.png')});
  await guest.screenshot({path:info.outputPath('phone-visitor-after-art-recovery.png')});
 }finally{await Promise.all([wide.close(),phone.close()]);}
});
