import AxeBuilder from '@axe-core/playwright';
import {bagPocket,inspectBagItem} from './bag-ui.ts';
import {applyPumpworks,freshPumpworks} from '../src/game/pumpworks.ts';
import{test,expect,type Page}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';import{createWorkshop,applyWorkshop,isCurrentWorkshop,type WorkshopCommand}from'../src/game/live-workshop.ts';
const out='test-results/browser',stack=(p:Page,id:string)=>p.locator('[data-bag-item="'+id+'"]'),count=(p:Page,id:string)=>stack(p,id).locator('.bag-stack-count');
async function ready(p:Page){await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);}
function queuedSecond(){const start=Date.now()-8*3600000-5000;let s=createWorkshop(start);for(const resource of ['scrap','timber','supplies'])s=applyWorkshop(s,{kind:'gather',resource,id:'bag-'+resource,expectedRevision:s.revision},start).state;for(const [kind,id,at]of [['craft','first',start],['claim','first-claim',start+5000],['craft','second',start+5000]] as const){const result=applyWorkshop(s,{kind,id,...(kind==='craft'?{recipe:'planter'}:{}),expectedRevision:s.revision},at);expect(result.ok).toBe(true);s=result.state;}expect(isCurrentWorkshop(s)).toBe(true);return s;}
test('bag: native claimed craft stacks, placed copies leave the bag, returned copies and reload conserve ownership',async({page})=>{
 mkdirSync(out,{recursive:true});const s=queuedSecond();await page.addInitScript(save=>{if(!sessionStorage.getItem('bag-fixture')){localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));sessionStorage.setItem('bag-fixture','1');}},s);await page.goto('/');await ready(page);await page.locator('#bag').click();await expect(count(page,'planter')).toHaveText('1');await page.getByRole('button',{name:'Open journal',exact:true}).click();await page.locator('[data-activity-open=bench]').click();await page.getByRole('button',{name:'Collect finished work',exact:true}).click();await page.getByRole('button',{name:'Close panel'}).click();await page.locator('#bag').click();await expect(count(page,'planter')).toHaveText('2');await expect(count(page,'planter')).toHaveAttribute('aria-label','Optimistic planter: 2 available to place');await expect(page.locator('.bag-count-key')).toHaveText('Unplaced copies');await page.screenshot({path:out+'/bag-desktop-stacked.png'});
 await bagPocket(page,'materials').click();
 await page.getByText('Find in all pockets',{exact:true}).click();
 const finder=page.getByRole('searchbox',{name:'Search bag'});
 await page.getByLabel('Show bag items').selectOption('Furniture');
 await expect(page.getByRole('button',{name:'Optimistic planter · Furniture · 2'})).toBeVisible();
 await finder.fill('planter furniture');
 await finder.press('ArrowDown');
 await expect(page.getByRole('button',{name:'Optimistic planter · Furniture · 2'})).toBeFocused();
 await page.keyboard.press('ArrowUp');
 await expect(finder).toBeFocused();
 await page.getByRole('button',{name:'Optimistic planter · Furniture · 2'}).click();
 await expect(stack(page,'planter')).toHaveAttribute('data-bag-item-inspected','');
 await expect(count(page,'planter')).toHaveText('2');
 const choose=page.getByRole('button',{name:'Choose a spot for Optimistic planter',exact:true});
 const originalViewport=page.viewportSize()!;
 for(const [layout,viewport,text]of [['desktop',originalViewport,'100%'],['short',{width:844,height:390},'200%']] as const){
  await page.setViewportSize(viewport);
  await page.evaluate(size=>document.documentElement.style.fontSize=size,text);
  await choose.focus();
  await page.keyboard.press('Enter');
  const firstSpot=page.locator('[data-slot=north-west]');
  await expect(firstSpot).toBeFocused();
  await expect(page.getByRole('button',{name:'Place here',exact:true})).toBeDisabled();
  const spot=(await firstSpot.boundingBox())!,header=(await page.locator('.dialog-head').boundingBox())!;
  expect(spot.y).toBeGreaterThanOrEqual(header.y+header.height);
  expect(spot.y+spot.height).toBeLessThanOrEqual(viewport.height);
  await page.screenshot({path:out+'/bag-choose-spot-'+layout+'.png'});
 }
 await page.setViewportSize(originalViewport);
 await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 await page.getByRole('button',{name:'Arrange furniture',exact:true}).click();await page.getByRole('combobox',{name:'Furniture to place'}).selectOption('planter');await page.locator('[data-slot=north-east]').click();await page.getByRole('button',{name:'Place here',exact:true}).click();await expect(count(page,'planter')).toHaveText('1');await expect(count(page,'planter')).toHaveAttribute('aria-label','Optimistic planter: 1 available to place');await expect(stack(page,'planter')).toContainText('2 owned');await expect(stack(page,'planter')).toContainText('1 placed');await page.locator('[data-slot=north-east]').click();await page.getByRole('button',{name:'Return this furniture to bag',exact:true}).click();await expect(count(page,'planter')).toHaveText('2');await page.reload();await ready(page);await page.locator('#bag').click();await expect(count(page,'planter')).toHaveText('2');expect(await page.evaluate(()=>(window as any).__pilot.workshop().owned.planter)).toBe(2);writeFileSync(out+'/bag-stack-proof.json',JSON.stringify({fixture:'Valid second eight-hour craft built from original pure gather/craft/claim commands; elapsed deadline/workshop spawn declared. Native UI claim and placement/removal/reload; no new grants, interception or rule change.',owned:2,available:2,claimedExplicitly:true},null,2)+'\n');
});
test('bag: a full workshop offers a safe path to make room for an owned item', async ({browser,browserName})=>{
 mkdirSync(out,{recursive:true});
 let state=queuedSecond();
 const act=(action:WorkshopCommand)=>{
  const result=applyWorkshop(state,action,Date.now());
  expect(result.ok,result.message).toBe(true);
  state=result.state;
 };
 act({kind:'claim',id:'full-workshop-claim',expectedRevision:state.revision});
 for(const [slot,prop] of [
  ['north-west','stool'],['north-middle','rug'],['north-east','planter'],
  ['south-west','lamp'],['south-middle','crate'],['south-east','shelf'],
 ] as const){
  act({kind:'place',id:'full-workshop-'+slot,expectedRevision:state.revision,slot,prop});
 }
 expect(isCurrentWorkshop(state)).toBe(true);
 for(const shape of [
  {name:'phone',width:320,height:640,text:'100%',touch:true},
  {name:'short',width:844,height:390,text:'200%',touch:false},
 ]){
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror', error=>errors.push(error.message));
  try{
   await page.addInitScript(save=>{
    if(sessionStorage.getItem('full-workshop-fixture'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
    sessionStorage.setItem('full-workshop-fixture','1');
   },state);
   await page.goto('/');
   await ready(page);
   await page.evaluate(size=>document.documentElement.style.fontSize=size,shape.text);
   await page.locator('#bag').click();
   await inspectBagItem(page,'Optimistic planter',shape.touch);
   const choose=page.getByRole('button',{name:'Choose a spot for Optimistic planter',exact:true});
   if(shape.touch)await choose.tap();
   else{await choose.focus();await page.keyboard.press('Enter');}
   const hint=page.locator('[data-placement-hint]');
   const slot=page.locator('[data-slot=north-west]');
   const place=page.getByRole('button',{name:'Place here',exact:true});
   const remove=page.getByRole('button',{name:'Return this furniture to bag',exact:true});
   await expect(hint).toHaveText('Workshop full. Pick a nook.');
   await expect(hint).toBeFocused();
   await expect(hint).toBeInViewport({ratio:1});
   await expect(slot).toBeInViewport({ratio:.95});
   await expect(place).toBeDisabled();
   await expect(remove).toBeHidden();
   await page.screenshot({path:out+'/bag-full-workshop-'+shape.name+'.png'});
   if(shape.touch)await slot.tap();
   else{await page.keyboard.press(browserName==='webkit'?'Alt+Tab':'Tab');await expect(slot).toBeFocused();await page.keyboard.press('Enter');}
   await expect(slot).toHaveText('Near the bench: Committee stool · selected');
   await expect(hint).toContainText('to free the nook');
   await expect(place).toBeDisabled();
   const layout=()=>page.evaluate(()=>(window as any).__pilot.workshop().placements);
   expect(await layout()).toEqual(state.placements);
   await remove.click();
   await expect(slot).toHaveText('Near the bench: empty');
   await expect(slot).toBeFocused();
   await expect(count(page,'stool')).toHaveText('1');
   await slot.click();
   await expect(place).toBeEnabled();
   await place.click();
   await expect(slot).toHaveText('Near the bench: Optimistic planter');
   await expect(count(page,'planter')).toHaveText('0');
   await page.reload();
   await ready(page);
   expect(await layout()).toEqual({...state.placements,'north-west':'planter'});
   expect(await page.evaluate(()=>(window as any).__pilot.workshop().owned)).toEqual(state.owned);
   expect(errors).toEqual([]);
  }finally{await context.close();}
 }
});
for(const layout of [
 {name:'desktop',width:1440,height:900,touch:false},
 {name:'phone',width:320,height:640,touch:true},
]){
 test('bag remembers a chosen pocket and keeps temporary Gear access separate · '+layout.name,async({browser})=>{
  const context=await browser.newContext({viewport:{width:layout.width,height:layout.height},hasTouch:layout.touch});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  async function use(target:ReturnType<Page['locator']>){
   if(layout.touch)await target.tap();
   else await target.press('Enter');
  }
  const bag=page.locator('#bag'),close=page.getByRole('button',{name:'Close panel',exact:true});
  const materials=bagPocket(page,'materials');
  const view=page.locator('.canvas-bag');
  try{
   await page.goto('/');
   await ready(page);
   await use(bag);
   await expect(view).toHaveAttribute('data-bag-pocket-view','furniture');
   await use(materials);
   await expect(materials).toHaveAttribute('aria-pressed','true');
   await use(close);
   await page.locator('#world canvas').focus();
   await page.keyboard.press('c');
   await expect(bagPocket(page,'equipment')).toHaveAttribute('aria-pressed','true');
   await use(close);
   await use(bag);
   await expect(materials).toHaveAttribute('aria-pressed','true');
   await page.reload();
   await ready(page);
   await use(bag);
   await expect(view).toHaveAttribute('data-bag-pocket-view','materials');
   await expect(view.locator('.bag-note')).toContainText('Gather Scrap, Timber and Supplies');
   await expect(count(page,'scrap')).toHaveText('0');
   mkdirSync(out,{recursive:true});
   await page.screenshot({path:out+'/bag-preferred-pocket-'+layout.name+'.png'});
   await use(close);
   await page.evaluate(()=>localStorage.setItem('ih2:bag-pocket:v1:local','unavailable'));
   await use(bag);
   await expect(view).toHaveAttribute('data-bag-pocket-view','furniture');
   expect(errors).toEqual([]);
  }finally{await context.close();}
 });
}
test('bag: shared snapshots keep slot nodes, free pockets issue no command and identity changes clear old counts',async({page})=>{
 const commands:string[]=[],errors:string[]=[];page.on('request',r=>{if(r.url().endsWith('/api/town/command'))commands.push(r.postData()??'');});page.on('pageerror',e=>errors.push(e.message));await page.goto('/?town=1');await page.getByRole('button',{name:'Mira',exact:true}).click();await ready(page);await page.locator('#bag').click();await expect(page.locator('#panel-body')).toHaveAttribute('aria-busy','false');await expect(count(page,'planter')).toHaveText('0');await page.evaluate(()=>(window as any).__bagSlot=document.querySelector('[data-bag-item=planter]'));await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await expect(page.locator('#panel-body')).toHaveAttribute('aria-busy','false');expect(await page.evaluate(()=>(window as any).__bagSlot===document.querySelector('[data-bag-item=planter]'))).toBe(true);
 for(const [person,kits]of [['Aster','48'],['Sol','0']] as const){await page.getByRole('button',{name:'Close panel'}).click();await page.locator('#resident').click();await page.getByRole('button',{name:person,exact:true}).click();await page.locator('#bag').click();await expect(page.locator('#panel-body')).toHaveAttribute('aria-busy','false');await expect(bagPocket(page,'furniture')).toHaveAttribute('aria-pressed','true');await bagPocket(page,'materials').click();await expect(count(page,'bridge-kit')).toHaveText(kits);await expect(count(page,'bridge-kit')).toHaveAttribute('aria-label','Bridge repair kits: '+kits+' carried');await expect(page.locator('.bag-count-key')).toHaveText('Carried materials');}
 await page.getByRole('button',{name:'Close panel'}).click();
 await page.locator('#resident').click();
 await page.getByRole('button',{name:'Aster',exact:true}).click();
 await page.locator('#bag').click();
 await expect(page.locator('#panel-body')).toHaveAttribute('aria-busy','false');
 await expect(bagPocket(page,'materials')).toHaveAttribute('aria-pressed','true');
 await expect(count(page,'bridge-kit')).toHaveText('48');
 await page.screenshot({path:out+'/bag-shared-materials.png'});expect(commands).toEqual([]);expect(errors).toEqual([]);writeFileSync(out+'/bag-shared-proof.json',JSON.stringify({fixture:'Disposable ih2_browser: ordinary-zero Mira/Sol; Aster existing48kits/2planters test baseline, not ordinary entitlement. No interception/protected writes.',commands,errors,stableSlot:true},null,2)+'\n');
});
test('bag: pocket, keyboard shortcuts and original icons stay readable on narrow/short doubled-text views with art fallback',async({page,browserName})=>{
 const nextTab=browserName==='webkit'?'Alt+Tab':'Tab';
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/art/joinery/home-stool-icon.svg',r=>r.abort());await page.goto('/');await ready(page);await page.locator('#bag').click();const layouts=[];
 for(const shape of [{name:'phone320',w:320,h:568,text:100},{name:'phone360',w:360,h:640,text:100},{name:'short200',w:844,h:390,text:200},{name:'phone200',w:320,h:640,text:200}]){await page.setViewportSize({width:shape.w,height:shape.h});await page.evaluate(n=>document.documentElement.style.fontSize=n+'%',shape.text);const gap=await page.locator('.canvas-bag').evaluate(root=>{const pockets=root.querySelector('.bag-pockets')!.getBoundingClientRect(),controls=root.querySelector('.bag-shortcuts')!.getBoundingClientRect();return controls.top-pockets.bottom;});expect(gap).toBeGreaterThanOrEqual(4);for(const group of ['furniture','materials','garden','equipment']){const b=page.locator('[data-bag-pocket='+group+']');await b.focus();await page.keyboard.press('Enter');await expect(b).toHaveAttribute('aria-pressed','true');await expect(page.locator('.bag-count-key')).toHaveText(group==='furniture'?'Unplaced copies':group==='materials'?'Carried materials':group==='garden'?'Kept items':'Drag to equip. Tap for actions.');if(group==='equipment'){await expect(count(page,'saw')).toHaveAttribute('aria-label','Bound hand saw: 0 kept');await expect(page.getByRole('button',{name:'Visit Nella’s workshop',exact:true})).toBeVisible();}expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);expect(await b.evaluate(el=>{const label=[...el.children].find(child=>getComputedStyle(child).display!=='none')!;const node=label.firstChild!;let offset=0;for(const part of label.textContent!.split(/(\s+)/)){if(part.trim()){const range=document.createRange();range.setStart(node,offset);range.setEnd(node,offset+part.length);if(range.getClientRects().length>1)return false;}offset+=part.length;}return true;})).toBe(true);expect(await page.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);for(const card of await page.locator('.bag-slots:not([hidden]) .bag-slot').all())expect(await card.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);}
 await page.locator('[data-bag-pocket=furniture]').focus();await page.keyboard.press('Enter');await expect(stack(page,'stool').locator('.bag-art-fallback')).toBeVisible();await page.screenshot({path:out+'/bag-'+shape.name+'.png'});await page.getByRole('button',{name:'Open journal',exact:true}).focus();await page.keyboard.press('Enter');await page.getByRole('button',{name:'Close panel'}).focus();await page.keyboard.press(nextTab);await expect(page.getByRole('button',{name:'Find a page',exact:true})).toBeFocused();await page.keyboard.press(nextTab);await page.keyboard.press(nextTab);await expect(page.getByRole('button',{name:'Story · The dry address',exact:true})).toBeFocused();await page.keyboard.press(nextTab);
 await expect(page.getByRole('button',{name:'Find Scrap',exact:true})).toBeFocused();
 await page.keyboard.press(nextTab);
 await expect(page.locator('[data-activity=bench] .activity-status')).toBeFocused();const h=(await page.locator('.dialog-head').boundingBox())!,b=(await page.locator('[data-activity=bench] .activity-status').boundingBox())!;expect(b.y).toBeGreaterThanOrEqual(h.y+h.height);await page.getByRole('button',{name:'Open bag',exact:true}).click();layouts.push(shape);}
 expect(errors).toEqual([]);writeFileSync(out+'/bag-responsive-proof.json',JSON.stringify({fixture:'Fresh ungranted local defaults; deliberately intercepted stool artwork failure only. Native keyboard/viewport/text emulation, not a physical phone.',layouts,errors},null,2)+'\n');
});
test('bag: declared shared home allocation snapshots subtract placed copies without rebuilding held slots',async({page})=>{
 await page.clock.install();
 let state=createWorkshop(Date.now());const commands:string[]=[];state.placements['north-east']='stool';expect(isCurrentWorkshop(state)).toBe(true);let logged=false,atHome=true;
 const plot=()=>({id:'42',ownerId:'bag-owner',ownerName:'Bag tester',level:1,placements:{'north-west':null,'north-middle':'rug','north-east':null,'south-west':null,'south-middle':null,'south-east':null},workroomPlacements:{'workroom-north':null,'workroom-south':null},pennantOwned:false,letterboxMotif:'sun'});
 const snapshot=()=>({playerId:'bag-owner',name:'Bag tester',workshop:state,position:{room:'workshop',position:{x:5,y:5}},quest:{contentVersion:1,awarded:[]},bridge:{contributed:3,target:3,restored:true,phase:'open'},plot:atHome?plot():null,plots:atHome?[plot()]:[],seasonKey:'2026-11-06',scores:[],serverTime:Date.now(),serverInstance:'bag-home-fixture'});
 await page.addInitScript(()=>{class Events extends EventTarget{onopen:((e:Event)=>void)|null=null;constructor(){super();queueMicrotask(()=>this.onopen?.(new Event('open')));}close(){}};(window as any).EventSource=Events;});
 await page.route('**/api/town/**',route=>{const path=new URL(route.request().url()).pathname.split('/').at(-1);if(path==='fixtures')return route.fulfill({json:{fixtures:[{id:'bag-owner',name:'Bag tester'}]}});if(path==='login'){logged=true;return route.fulfill({json:{snapshot:snapshot()}});}if(path==='snapshot')return logged?route.fulfill({json:{snapshot:snapshot()}}):route.fulfill({status:401,json:{message:'Choose a fixture.'}});if(path==='movement')return route.fulfill({json:{ok:true,position:snapshot().position}});if(path==='command')commands.push(route.request().postData()??'');return route.fulfill({status:400,json:{message:'No fixture commands permitted.'}});});
 await page.goto('/?town=1');await page.getByRole('button',{name:'Bag tester',exact:true}).click();await ready(page);await page.locator('#bag').click();await expect(page.locator('#panel-body')).toHaveAttribute('aria-busy','false');await expect(count(page,'stool')).toHaveText('0');await expect(count(page,'rug')).toHaveText('0');await expect(stack(page,'rug')).toContainText('1 placed');await expect(stack(page,'rug')).toContainText('1 owned');await expect(count(page,'rug')).toHaveAttribute('aria-label','Welcome-ish rug: 0 available to place');await expect(count(page,'stool')).toHaveAttribute('aria-label','Committee stool: 0 available to place');await expect(page.locator('.bag-count-key')).toHaveText('Unplaced copies');await page.locator('.bag-count-key').scrollIntoViewIfNeeded();expect((await page.locator('.bag-count-key').boundingBox())!.y).toBeLessThan((await stack(page,'stool').boundingBox())!.y);
 const arrangement=page.locator('.bag-arrangement');
 await arrangement.locator('summary').click();
 await expect(arrangement.locator('[data-slot=north-east]')).toHaveText('Near the window: Committee stool');
 await arrangement.locator('#placement').evaluate(placement=>{
  const labels=[...placement.querySelectorAll('[data-owned], [data-slot]')];
  const sample={labels:labels.length,writes:0,ticks:0};
  const timer=window.setInterval(()=>sample.ticks++,1000);
  const observer=new MutationObserver(records=>{sample.writes+=records.length;});
  for(const label of labels)observer.observe(label,{childList:true,characterData:true,subtree:true});
  (window as any).__readPlacementIdle=()=>{clearInterval(timer);observer.disconnect();return sample;};
 });
 await page.clock.runFor(3200);
 const arranged=await page.evaluate(()=> (window as any).__readPlacementIdle());
 expect(arranged.labels).toBe(7);
 expect(arranged.ticks).toBeGreaterThanOrEqual(3);
 expect(arranged.writes).toBe(0);
 await arrangement.getByRole('combobox',{name:'Furniture to place'}).selectOption('stool');
 await arrangement.locator('[data-slot=south-west]').click();
 const place=arrangement.getByRole('button',{name:'Place here',exact:true});
 await expect(place).toBeEnabled();
 await expect(arrangement.locator('[data-slot=north-east]')).toHaveAttribute('data-moving-from','');
 await expect(arrangement.locator('[data-slot=south-west] img.proposal')).toHaveCount(1);
 await expect(arrangement.locator('.placement-origin')).toContainText('Moving from Near the window');
 const moved=applyWorkshop(state,{kind:'place',id:'bag-fixture-move',expectedRevision:state.revision,prop:'stool',fromSlot:'north-east',slot:'south-west'},Date.now());
 expect(moved.ok,moved.message).toBe(true);
 state=moved.state;
 await page.evaluate(()=>(window as any).__bagHeld=document.querySelector('[data-bag-item=rug]'));
 atHome=false;
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await expect(count(page,'rug')).toHaveText('1');
 await expect(arrangement.locator('[data-slot=north-east]')).toHaveText('Near the window: empty');
 await expect(arrangement.locator('[data-slot=south-west]')).toHaveText('Left nook: Committee stool · selected');
 await expect(arrangement.locator('.placement-origin')).toBeHidden();
 await expect(arrangement.locator('[data-moving-from]')).toHaveCount(0);
 await expect(arrangement.locator('[data-slot=south-west] img.placed')).toHaveCount(1);
 await expect(place).toBeDisabled();
 await expect(arrangement.getByRole('button',{name:'Return this furniture to bag',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>(window as any).__bagHeld===document.querySelector('[data-bag-item=rug]'))).toBe(true);await expect(count(page,'stool')).toHaveText('0');expect(commands).toEqual([]);writeFileSync(out+'/bag-home-allocation-proof.json',JSON.stringify({fixture:'Explicitly intercepted shared snapshot/EventSource with donated stool in workshop and rug in fictional home. New snapshot returns the rug and moves the workshop stool through the pure placement rules. The browser sends no command.',stableSlot:true,arranged,commands},null,2)+'\n');
});
test('bag: failed local persistence is disclosed without calling held contents saved',async({page})=>{
 mkdirSync(out,{recursive:true});
 await page.clock.install();
 await page.addInitScript(()=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){
   if(key==='ih2:workshop:v2')throw new DOMException('Deliberate bag persistence fixture','QuotaExceededError');
   return original.call(this,key,value);
  };
 });
 await page.goto('/');
 await ready(page);
 await page.locator('#bag').click();
 await expect(page.locator('.bag-status')).toContainText('Unsaved contents');
 await expect(count(page,'stool')).toHaveText('1');
 expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(null);
 await page.locator('.canvas-bag').evaluate(bag=>{
  const counter={ticks:0,writes:0,slotCount:bag.querySelectorAll('.bag-slot').length};
  const timer=window.setInterval(()=>counter.ticks++,1000);
  const observer=new MutationObserver(entries=>{counter.writes+=entries.length;});
  observer.observe(bag,{subtree:true,attributes:true,attributeFilter:['aria-label','data-empty']});
  (window as any).__readBagIdleWrites=()=>{clearInterval(timer);observer.disconnect();return counter;};
 });
 await page.clock.runFor(3200);
 const evidence=await page.evaluate(()=>(window as any).__readBagIdleWrites());
 expect(evidence.ticks).toBeGreaterThanOrEqual(3);
 expect(evidence.slotCount).toBeGreaterThan(10);
 expect(evidence.writes).toBe(0);
 await expect(count(page,'stool')).toHaveAttribute('aria-label','Committee stool: 1 available to place');
 writeFileSync(out+'/bag-idle-mutations.json',JSON.stringify(evidence,null,2)+'\n');
});

test('bag: move stacks by drag, tap and keyboard, with counts and workshop state unchanged',async({browser})=>{
 for(const [name,width,height] of [['desktop',1440,900],['phone',320,640]] as const){
  const touch=name==='phone';
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch});
  try{
   const page=await context.newPage();
   const original=queuedSecond();
   await page.addInitScript(state=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
   },original);
   await page.goto('/');
   await ready(page);
   await page.locator('#bag').click();
   const playerState=()=>page.evaluate(()=>{
    const {inventory,owned,placements,job,revision}=(window as any).__pilot.workshop();
    return {inventory,owned,placements,job,revision,saved:localStorage.getItem('ih2:workshop:v2')};
   });
   const unchanged=await playerState();
   const edit=page.getByRole('button',{name:'Move stacks',exact:true});
   await edit.click();
   const order=()=>page.locator('[aria-label="Furniture"] > [data-bag-item]').evaluateAll(cards=>cards.map(card=>card.getAttribute('data-bag-item')));
   const before=await order();
   const source=page.getByRole('button',{name:'Move Optimistic planter',exact:true});
   const target=stack(page,'stool');
   if(touch){
    await source.tap();
    await target.getByRole('button',{name:/Swap with/}).tap();
   }else await source.dragTo(target);
   const after=await order();
   expect(after[before.indexOf('stool')]).toBe('planter');
   expect(after[before.indexOf('planter')]).toBe('stool');
   await expect(count(page,'planter')).toHaveText('1');
   await expect(source).toBeFocused();
   expect(await playerState()).toEqual(unchanged);
   const done=page.getByRole('button',{name:'Done moving',exact:true});
   await expect(done).toBeInViewport({ratio:1});
   await page.screenshot({path:out+'/bag-moving-'+name+'.png'});
   if(touch)await done.tap();else await done.click();
   await expect(edit).toBeFocused();
   await expect(source).toBeHidden();
   await page.reload();
   await ready(page);
   await page.locator('#bag').click();
   expect(await order()).toEqual(after);
   await edit.click();
   await source.press('Enter');
   await target.getByRole('button',{name:/Swap with/}).press('Enter');
   expect(await order()).toEqual(before);
   await source.press('Enter');
   await bagPocket(page,'materials').click();
   await expect(page.getByRole('button',{name:'Move Scrap',exact:true})).toBeVisible();
   expect(await playerState()).toEqual(unchanged);
  }finally{await context.close();}
 }
});

test('Bag Equipment keeps an earned saw through equip, pine work, put away and reload',async({browser})=>{
 mkdirSync(out,{recursive:true});
 for(const [name,width,height] of [['desktop',1440,900],['phone',320,640]] as const){
  const touch=name==='phone';
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch});
  try{
   const page=await context.newPage();
   const start=createWorkshop(Date.now()),learned=applyWorkshop(start,{id:'equipment-lesson',kind:'carpentry',expectedRevision:0,carpentryAction:{action:'learn-saw'}},start.observedAt);
   expect(learned.ok).toBe(true);
   await page.addInitScript(({workshop,room,position})=>{
    if(sessionStorage.getItem('equipment-fixture'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(workshop));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room,position}));
    sessionStorage.setItem('equipment-fixture','1');
   },{workshop:learned.state,room:touch?'square':'workshop',position:touch?{x:6,y:26}:{x:12,y:6.5}});
   await page.goto('/?sky-study=1&phase=day');
   await ready(page);
   const state=()=>page.evaluate(()=>(window as any).__pilot.workshop());
   const feet=()=>page.evaluate(()=>(window as any).__pilot.snapshot().position);
   const startFeet=await feet();
   const pocket=bagPocket(page,'equipment');
   if(touch){
    await page.locator('#interact').tap();
    await page.getByRole('button',{name:'Open Bag · Equipment',exact:true}).tap();
    await expect(pocket).toBeFocused();
   }else{
    await page.locator('#bag').click();
    await pocket.press('Enter');
   }
   await expect(pocket).toHaveAttribute('aria-pressed','true');
   await expect(count(page,'saw')).toHaveText('1');
   await expect(stack(page,'saw')).toContainText('Put away');
   const equip=page.getByRole('button',{name:'Equip saw',exact:true});
   if(touch)await equip.tap();else await equip.press('Enter');
   await expect(stack(page,'saw').locator('.bag-slot-detail')).toHaveText('Equipped');
   await expect(page.locator('.bag-equip-notice')).toBeEmpty();
   expect(await feet()).toEqual(startFeet);
   const equipped=await state();
   expect(equipped.inventory).toEqual(start.inventory);
   expect(equipped.owned).toEqual(start.owned);
   expect(equipped.carpentry.pine).toMatchObject({available:6,carried:0,gathered:0,spent:0});
   expect(equipped.revision).toBe(learned.state.revision+1);
   await page.screenshot({path:out+'/bag-equipment-'+name+'.png'});
   if(touch){
    await page.getByRole('button',{name:'Back to pine work',exact:true}).tap();
    await expect(page.locator('#panel-title')).toHaveText('Crooked pine deadfall');
    await page.getByRole('button',{name:'Preview preparing fallen pine',exact:true}).tap();
    const gather=page.locator('[data-carpentry-action=confirm]');
    await expect(gather).toBeEnabled();
    await gather.tap();
    await expect.poll(async()=>(await state()).carpentry.pine.carried).toBe(6);
   }
   await page.reload();
   await ready(page);
   await page.locator('#bag').click();
   await pocket.click();
   await expect(stack(page,'saw').locator('.bag-slot-detail')).toHaveText('Equipped');
   await page.getByRole('button',{name:'Put away',exact:true}).click();
   await expect(count(page,'saw')).toHaveText('1');
   await expect(stack(page,'saw').locator('.bag-slot-detail')).toHaveText('Put away');
   await page.reload();
   await ready(page);
   expect((await state()).carpentry.saw).toEqual({owned:true,equipped:false});
   if(!touch){
    await page.locator('#interact').click();
    await expect(page.locator('#panel-title')).toHaveText('Pine finishing rack');
    await page.getByRole('button',{name:'Open Bag · Equipment',exact:true}).click();
    await expect(pocket).toHaveAttribute('aria-pressed','true');
    await page.getByRole('button',{name:'Back to pine work',exact:true}).click();
    await expect(page.locator('#panel-title')).toHaveText('Pine finishing rack');
    await page.getByRole('button',{name:'Close panel',exact:true}).click();
   }
   await page.locator('#bag').click();
   await pocket.click();
   await expect(page.locator('.bag-worn-layout + .bag-paper-tools + .bag-gear-packed + .bag-wardrobe-shortcut')).toContainText('Original look');
   await expect(page.locator('[data-bag-gear-slot=tool] .bag-gear-empty')).toHaveText('Empty');
   const inventoryBefore=(await state()).inventory;
   await page.getByRole('button',{name:'Edit headwear',exact:true}).click();
   await page.getByLabel('Name on your badge').fill('Avery');
   await page.getByLabel('Headwear',{exact:true}).selectOption('clerk');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await expect(page.locator('.resident-profile-status')).toHaveText('Resident saved in this browser.');
   await page.getByRole('button',{name:'Close panel',exact:true}).click();
   await page.locator('#bag').click();
   await pocket.click();
   await expect(page.locator('.bag-appearance')).toContainText('Clerk cap');
   expect((await state()).inventory).toEqual(inventoryBefore);
   if(touch){
    await page.getByRole('button',{name:'Edit headwear',exact:true}).scrollIntoViewIfNeeded();
    await page.screenshot({path:out+'/bag-headwear-phone.png'});
   }
  }finally{await context.close();}
 }
});

test('shared earned headwear switches a single slot and renders on a visible neighbor',async({browser,browserName})=>{
 mkdirSync(out,{recursive:true});
 for(const [shape,width,height] of [['desktop',1440,900],['phone',320,640],['short',844,390]] as const){
  const context=await browser.newContext({viewport:{width,height},hasTouch:shape!=='desktop'});
  try{
   const page=await context.newPage(),errors:string[]=[];
   const position={room:'square',position:{x:24,y:25}};
   let workshop=createWorkshop(Date.now()),logged=false,owned=false,clerkOwned=false,worn:null|'inkwood'|'clerk'=null;
   const snapshot=()=>({playerId:'aster',name:'Aster',workshop,position,headwear:{owned,clerkOwned,worn},quest:{contentVersion:1,awarded:[]},bridge:{contributed:3,target:3,restored:true,phase:'open'},trail:{stamps:owned?['trailhead','old-sign','lookout']:[],pennantOwned:owned},plot:null,plots:[],seasonKey:'2026-11-20',scores:[],serverTime:Date.now(),serverInstance:'headwear-visual-fixture'});
   let rejectChange=false,release!:()=>void;
   const delayed=new Promise<void>(resolve=>{release=resolve;});
   const commands:{kind:string;item:string|null}[]=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{
    class Events extends EventTarget{
     onopen:(()=>void)|null=null;
     constructor(){super();(window as any).__headwearStream=this;queueMicrotask(()=>this.onopen?.());}
     close(){}
    }
    (window as any).EventSource=Events;
   });
   await page.route('**/api/town/**',async route=>{
    const path=new URL(route.request().url()).pathname.split('/').at(-1);
    if(path==='fixtures')return route.fulfill({json:{fixtures:[{id:'aster',name:'Aster'}]}});
    if(path==='login'){logged=true;return route.fulfill({json:{snapshot:snapshot()}});}
    if(path==='snapshot')return logged?route.fulfill({json:{snapshot:snapshot()}}):route.fulfill({status:401,json:{message:'Choose a fixture.'}});
    if(path==='movement')return route.fulfill({json:{ok:true,position}});
    if(path==='command'){
     const command=route.request().postDataJSON();
     commands.push(command);
     if(command.kind==='wear-headwear'&&(command.item===null||(command.item==='inkwood'?owned:clerkOwned))){
      if(rejectChange){
       await delayed;
       return route.fulfill({json:{ok:false,message:'Outfit changed elsewhere. Check your gear.',snapshot:snapshot()}});
      }
      worn=command.item;
      workshop={...workshop,revision:workshop.revision+1};
      return route.fulfill({json:{ok:true,message:'Headwear saved.',snapshot:snapshot()}});
     }
    }
    return route.fulfill({status:400,json:{message:'Unknown fixture command.'}});
   });
   await page.goto('/?town=1&sky-study=1&phase=day');
   await page.getByRole('button',{name:'Aster',exact:true}).click();
   await ready(page);
   const bag=page.locator('#bag'),equipment=bagPocket(page,'equipment');
   const card=page.locator('[data-earned-headwear=inkwood]');
   const cap=page.locator('[data-earned-headwear=clerk]');
   const wear=page.getByRole('button',{name:'Wear Inkwood hood',exact:true});
   const putAway=page.getByRole('button',{name:'Put hood away',exact:true});
   await bag.click();await equipment.click();
   await expect(card).toContainText('Record all three Inkwood discoveries');
   await expect(wear).toBeHidden();
   await expect(cap).toContainText('Record your first completed easel');
   await expect(cap.getByRole('button',{name:'Wear Clerk cap',exact:true})).toBeHidden();
   expect(commands).toEqual([]);
   await inspectBagItem(page,'Inkwood hood');
   await page.getByRole('button',{name:'Open trail journal',exact:true}).click();
   const rewardLink=page.getByRole('button',{name:'Open Bag · Inkwood hood',exact:true});
   await expect(rewardLink).toBeHidden();
   owned=true;
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await rewardLink.click();
   await expect(equipment).toHaveAttribute('aria-pressed','true');
   await expect(wear).toBeEnabled();
   await expect(card.getByRole('heading',{name:'Inkwood hood'})).toBeFocused();
   await expect(wear).toBeInViewport();
   if(shape==='desktop'){await page.keyboard.press(browserName==='webkit'?'Alt+Tab':'Tab');await expect(wear).toBeFocused();await page.keyboard.press('Enter');}else await wear.tap();
   await expect(card).toContainText('Wearing · visible to nearby residents');
   expect(commands).toHaveLength(1);
   expect(commands[0]).toMatchObject({kind:'wear-headwear',item:'inkwood'});
   await bagPocket(page,'materials').click();
   await page.getByText('Find in all pockets',{exact:true}).click();
   await page.getByLabel('Show bag items').selectOption('Worn');
   await expect(page.getByRole('button',{name:'Inkwood hood · Equipment · Worn',exact:true})).toBeVisible();
   await page.getByRole('searchbox',{name:'Search bag'}).fill('worn headwear');
   await page.getByRole('button',{name:'Inkwood hood · Equipment · Worn',exact:true}).click();
   await expect(equipment).toHaveAttribute('aria-pressed','true');
   await expect(putAway).toBeVisible();
   expect(commands).toHaveLength(1);
   await putAway.scrollIntoViewIfNeeded();
   await page.screenshot({path:out+'/inkwood-equipment-'+shape+'.png'});
   await page.getByRole('button',{name:'Close panel',exact:true}).click();
   const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
   await expect.poll(async()=>(await visual()).headwear?.texture).toBe('headwear-inkwood');
   const presence=(headwear?:'inkwood'|'clerk',x=22)=>page.evaluate(({headwear,x})=>{
    const data=[{id:'bea',name:'Bea',room:'square',position:{x,y:25.5},...(headwear?{headwear}:{})}];
    (window as any).__headwearStream.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify(data)}));
   },{headwear,x});
   await presence('inkwood');
   await expect.poll(async()=>(await visual()).peerHeadwear).toEqual([{id:'bea',texture:'headwear-inkwood'}]);
   await page.screenshot({path:out+'/inkwood-neighbor-'+shape+'.png'});
   if(shape==='desktop'){
    const cadence=()=>page.evaluate(()=>(window as any).__pilot.metrics().presentation.idleFrameLimit);
    await expect.poll(cadence).toBe(10);
    await presence('inkwood',22.9);
    await page.waitForFunction(()=>{
     const {visual,presentation}=(window as any).__pilot.metrics();
     const peer=visual.peerMotion[0];
     return presentation.idleFrameLimit===0&&peer?.walking&&peer.position.x>=22&&peer.position.x<22.9&&peer.frame===peer.hat&&peer.facing==='east';
    });
    await expect.poll(async()=>(await visual()).peerMotion[0]).toMatchObject({position:{x:22.9,y:25.5},facing:'east',frame:14,hat:14,walking:false});
    await expect.poll(cadence).toBe(10);
    await page.screenshot({path:out+'/inkwood-neighbor-side.png'});
   }else if(shape==='phone'){
    await page.emulateMedia({reducedMotion:'reduce'});
    await presence('inkwood',22.9);
    await expect.poll(async()=>(await visual()).peerMotion[0]).toMatchObject({position:{x:22.9,y:25.5},facing:'east',frame:14,hat:14,walking:false});
    await page.screenshot({path:out+'/inkwood-neighbor-phone-side.png'});
   }

   await presence();
   await expect.poll(async()=>(await visual()).peerHeadwear).toEqual([]);
   await bag.click();await equipment.click();await inspectBagItem(page,'Inkwood hood');await putAway.click();
   await expect(card).toContainText('Earned · put away');
   await page.getByRole('button',{name:'Close panel',exact:true}).click();
   await expect.poll(async()=>(await visual()).headwear).toBeNull();
   expect(commands).toHaveLength(2);
   clerkOwned=true;
   await bag.click();await equipment.click();
   await inspectBagItem(page,'Clerk cap');
   await cap.getByRole('button',{name:'Wear Clerk cap',exact:true}).click();
   await expect(cap).toContainText('Wearing · visible to nearby residents');
   await expect(card).toContainText('Earned · put away');
   await cap.getByRole('button',{name:'Put cap away',exact:true}).scrollIntoViewIfNeeded();
   await page.screenshot({path:out+'/clerk-cap-'+shape+'.png'});
   await page.getByRole('button',{name:'Close panel',exact:true}).click();
   await expect.poll(async()=>(await visual()).headwear?.texture).toBe('headwear-clerk');
   await presence('clerk');
   await expect.poll(async()=>(await visual()).peerHeadwear).toEqual([{id:'bea',texture:'headwear-clerk'}]);
   await bag.click();await equipment.click();
   await inspectBagItem(page,'Inkwood hood');
   await wear.click();
   await expect(cap).toContainText('Earned · put away');
   await expect(card).toContainText('Wearing · visible to nearby residents');
   await page.getByRole('button',{name:'Close panel',exact:true}).click();
   await expect.poll(async()=>(await visual()).headwear?.texture).toBe('headwear-inkwood');
   expect(commands.slice(2).map(command=>command.item)).toEqual(['clerk','inkwood']);
   if(shape==='desktop'){
    const emitResidents=(farX:number)=>page.evaluate(x=>{
     const peers=[{id:'bea',name:'Bea',room:'square',position:{x:22,y:25.5},headwear:'clerk'},
      {id:'casey',name:'Casey',room:'square',position:{x,y:25.5},headwear:'inkwood'},
      ...Array.from({length:24},(_,index)=>({id:'far-'+index,name:'Neighbor '+index,room:'square',position:{x:93+index%5,y:35+Math.floor(index/5)}}))];
     (window as any).__headwearStream.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify(peers)}));
    },farX);
    await emitResidents(110);
    await expect.poll(async()=>(await visual()).peerMotion.map((peer:{id:string})=>peer.id)).toEqual(['bea']);
    await emitResidents(27);
    await expect.poll(async()=>(await visual()).peerHeadwear).toEqual([{id:'bea',texture:'headwear-clerk'},{id:'casey',texture:'headwear-inkwood'}]);
    await page.screenshot({path:out+'/nearby-residents-desktop.png'});
    await emitResidents(110);
    await expect.poll(async()=>(await visual()).peerMotion.map((peer:{id:string})=>peer.id)).toEqual(['bea']);
   }

   if(shape==='phone'){
    rejectChange=true;
    await bag.tap();await equipment.tap();
    await inspectBagItem(page,'Clerk cap',true);
    const change=cap.getByRole('button',{name:'Wear Clerk cap',exact:true});
    const portrait=page.locator('.bag-return [data-outfit-layer=headwear]');
    await expect(portrait).toHaveAttribute('href',/inkwood/);
    await change.focus();await page.keyboard.press('Enter');
    try{
     await expect(change).toBeDisabled();
     await expect(cap.locator('h4')).toBeFocused();
     await expect(cap).toContainText('Saving headwear');
     await expect(portrait).toHaveAttribute('href',/inkwood/);
     await page.keyboard.press('Enter');
     await expect.poll(()=>commands.length).toBe(5);
    }finally{release();}
    await expect(cap).toContainText('Outfit changed elsewhere');
    await expect(change).toBeEnabled();
    await expect(portrait).toHaveAttribute('href',/inkwood/);
    expect((await visual()).headwear?.texture).toBe('headwear-inkwood');
    await page.getByRole('button',{name:'Back to Clerk cap'}).tap();
    await expect(page.getByRole('button',{name:'Inspect Clerk cap'})).toBeFocused();
    expect(commands).toHaveLength(5);
   }
   expect(errors).toEqual([]);
  }finally{await context.close();}
 }
});

test('bag artwork: direct mouse and touch drag, safe cancel, inspection and persistent pockets',async({browser,browserName},info)=>{
 for(const [device,width,height] of [['desktop',1440,900],['phone',320,640]] as const){
  const touch=device==='phone';
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch});
  try{
   const page=await context.newPage();
   await page.addInitScript(state=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
   },queuedSecond());
   await page.goto('/');
   await ready(page);
   await page.locator('#bag').click();
   const source=page.getByRole('button',{name:'Inspect Optimistic planter',exact:true});
   const target=page.getByRole('button',{name:'Inspect Committee stool',exact:true});
   const order=()=>page.locator('[aria-label=Furniture] > [data-bag-item]').evaluateAll(cards=>cards.map(card=>card.getAttribute('data-bag-item')));
   const before=await order();
   const saved=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   const peek=page.getByRole('tooltip');
   if(touch)await source.tap();
   else{
    const previous=await source.boundingBox();
    await source.hover();
    await expect(peek).toHaveText(/Optimistic planter.*1 ready to place/);
    expect(await source.boundingBox()).toEqual(previous);
    const bubble=(await peek.boundingBox())!,bag=(await page.locator('.canvas-bag').boundingBox())!;
    expect(bubble.x).toBeGreaterThanOrEqual(bag.x);
    expect(bubble.x+bubble.width).toBeLessThanOrEqual(bag.x+bag.width);
    expect(bubble.y+bubble.height).toBeLessThanOrEqual(previous!.y-2);
    await page.screenshot({path:info.outputPath('desktop-item-preview.png')});
    await peek.hover();
    await expect.poll(()=>peek.evaluate(element=>element.matches(':hover'))).toBe(true);
    await page.waitForTimeout(220);
    await expect(peek).toHaveText(/Optimistic planter.*1 ready to place/);
    await page.mouse.move(1,1);
    await expect(peek).toBeHidden();
    await source.hover();
    await expect(peek).toBeVisible();
    // A resize hides the old bubble. Movement within the same tile can reopen it.
    await page.locator('.canvas-bag').evaluate(()=>window.dispatchEvent(new Event('resize')));
    await expect(peek).toBeHidden();
    await source.hover({position:{x:12,y:12}});
    await expect(peek).toHaveText(/Optimistic planter.*1 ready to place/);
    await page.mouse.move(1,1);
    await expect(peek).toBeHidden();
    await page.keyboard.press(browserName==='webkit'?'Alt+Tab':'Tab');
    await source.focus();
    await expect(peek).toHaveText(/Optimistic planter.*1 ready to place/);
    await page.keyboard.press('Escape');
    await expect(peek).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
    await source.press('Enter');
   }
   await expect(peek).toBeHidden();
   await expect(source).toHaveAttribute('aria-expanded','true');
   await expect(stack(page,'planter').locator('.bag-slot-detail')).toContainText('1 owned');
   if(!touch){
    const accessibility=await new AxeBuilder({page}).include('.canvas-bag').analyze();
    expect(accessibility.violations).toEqual([]);
   }
   if(touch)await source.tap();else await source.press('Enter');
   await expect(source).toHaveAttribute('aria-expanded','false');
   await target.scrollIntoViewIfNeeded();
   await source.scrollIntoViewIfNeeded();
   await expect(target).toBeInViewport({ratio:0.6});
   const from=await source.boundingBox();
   const to=await target.boundingBox();
   expect(from).not.toBeNull();
   expect(to).not.toBeNull();
   const x=from!.x+from!.width/2,y=from!.y+from!.height/2;
   const toX=to!.x+to!.width/2,toY=to!.y+to!.height/2;
   if(!touch){
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(toX,toY,{steps:6});
    await expect(stack(page,'stool')).toHaveAttribute('data-bag-drop-over','');
    await expect(page.locator('.bag-drag-cue')).toHaveText('Drop to swap');
    await page.screenshot({path:info.outputPath('desktop-item-in-hand.png')});
    await page.mouse.move(1,1,{steps:6});
    await page.mouse.up();
    expect(await order()).toEqual(before);
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(toX,toY,{steps:6});
    await expect(page.locator('.bag-drag-ghost')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.bag-drag-ghost')).toHaveCount(0);
    await expect(page.getByRole('dialog',{name:'Bag',exact:true})).toBeVisible();
    await expect(stack(page,'stool')).not.toHaveAttribute('data-bag-drop-over','');
    await page.mouse.up();
    expect(await order()).toEqual(before);
    await expect(source).toHaveAttribute('aria-expanded','false');
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(toX,toY,{steps:6});
    await page.mouse.up();
   }else if(browserName==='chromium'){
    const cdp=await context.newCDPSession(page);
    const point=(x:number,y:number)=>({x,y,radiusX:4,radiusY:4,force:.5,id:1});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(x,y)]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(toX,toY)]});
    await expect(stack(page,'stool')).toHaveAttribute('data-bag-drop-over','');
    await expect(page.locator('.bag-drag-cue')).toHaveText('Drop to swap');
    await page.screenshot({path:info.outputPath('phone-item-in-hand.png')});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await expect(page.locator('.bag-drag-ghost')).toHaveCount(0);
    await expect(page.getByRole('dialog',{name:'Bag',exact:true})).toBeVisible();
    await expect(stack(page,'stool')).not.toHaveAttribute('data-bag-drop-over','');
    expect(await order()).toEqual(before);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(x,y)]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(toX,toY)]});
    await expect(stack(page,'stool')).toHaveAttribute('data-bag-drop-over','');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{
    // WebKit still verifies the phone tap inspection path above and its native mouse path on desktop.
    continue;
   }
   const after=await order();
   expect(after[before.indexOf('stool')]).toBe('planter');
   expect(after[before.indexOf('planter')]).toBe('stool');
   await expect(source).toHaveAttribute('aria-expanded','false');
   await expect(page.locator('.bag-drag-notice')).toHaveText('Optimistic planter moved.');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(saved);
   await page.reload();
   await ready(page);
   await page.locator('#bag').click();
   expect(await order()).toEqual(after);
   await page.screenshot({path:info.outputPath(device+'-pocket-arranged.png')});
   if(touch&&browserName==='chromium'){
    await page.setViewportSize({width,height:355});
    const lower=stack(page,'teapot');
    await expect(lower).not.toBeInViewport({ratio:.65});
    await source.scrollIntoViewIfNeeded();
    const start=(await source.boundingBox())!;
    const dialog=page.getByRole('dialog');
    const inset=(await dialog.boundingBox())!;
    const client=await context.newCDPSession(page);
    const finger=(x:number,y:number)=>({x,y,radiusX:4,radiusY:4,force:.5,id:1});
    const sx=start.x+start.width/2,sy=start.y+start.height/2;
    const scroll=()=>dialog.evaluate(panel=>panel.scrollTop);
    const initial=await scroll();
    // A quick vertical swipe starting on the tile scrolls instead of grabbing it.
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger(sx,sy)]});
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger(sx,sy-78)]});
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect.poll(scroll).toBeGreaterThan(initial+35);
    await expect(page.locator('.bag-drag-ghost')).toHaveCount(0);
    await expect(source).toHaveAttribute('aria-expanded','false');
    expect(await order()).toEqual(after);

    await dialog.evaluate((panel,initial)=>{panel.scrollTop=initial;},initial);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger(sx,sy)]});
    await page.waitForTimeout(260);
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger(sx,inset.y+inset.height-9)]});
    await expect.poll(scroll).toBeGreaterThan(initial+100);
    await expect(lower).toBeInViewport({ratio:.65});
    const end=(await lower.boundingBox())!;
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[finger(end.x+end.width/2,end.y+end.height/2)]});
    await expect(lower).toHaveAttribute('data-bag-drop-over','');
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const scrolled=await order();
    expect(scrolled[after.indexOf('teapot')]).toBe('planter');
    expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(saved);
   }
  }finally{await context.close();}
 }
});

test('bag artwork: a swap cue stays in view at doubled text size',async({browser,browserName},info)=>{
 const nativeTouch=browserName==='chromium';
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:nativeTouch});
 try{
  const page=await context.newPage();
  await page.addInitScript(state=>{
   if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
  },queuedSecond());
  await page.goto('/');
  await ready(page);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await page.locator('#bag').click();
  const source=page.getByRole('button',{name:'Inspect Optimistic planter',exact:true});
  const target=page.getByRole('button',{name:'Inspect Committee stool',exact:true});
  await target.scrollIntoViewIfNeeded();
  const from=(await source.boundingBox())!,to=(await target.boundingBox())!;
  const touch=nativeTouch?await context.newCDPSession(page):null;
  const x=from.x+from.width/2,y=from.y+from.height/2;
  const targetX=to.x+to.width/2,targetY=to.y+to.height/2;
  if(touch){
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   // At enlarged text the two tiles can be in different rows. Hold to grab before moving vertically.
   await page.waitForTimeout(260);
   await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:targetX,y:targetY}]});
  }else{
   await page.mouse.move(x,y);
   await page.mouse.down();
   await page.mouse.move(targetX,targetY,{steps:4});
  }
  const cue=page.locator('.bag-drag-cue');
  await expect(cue).toHaveText('Drop to swap');
  expect(await cue.evaluate(label=>{
   const box=label.getBoundingClientRect();
   return box.left>=4&&box.right<=innerWidth-4&&box.top>=4&&box.bottom<=innerHeight-4;
  })).toBe(true);
  await page.screenshot({path:info.outputPath('phone-drag-cue-enlarged.png')});
  if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  else await page.mouse.up();
  await expect(page.locator('.bag-drag-notice')).toHaveText('Optimistic planter moved.');
 }finally{await context.close();}
});

test('bag loadout: move the real hand saw between the bag and Tool slot',async({browser,browserName},info)=>{
 for(const [device,width,height] of [['desktop',1440,900],['phone',320,640]] as const){
  const touch=device==='phone';
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch});
  try{
   const page=await context.newPage();
   const baseline=createWorkshop(Date.now());
   const learned=applyWorkshop(baseline,{id:'bag-tray-lesson',kind:'carpentry',expectedRevision:0,carpentryAction:{action:'learn-saw'}},baseline.observedAt);
   expect(learned.ok).toBe(true);
   await page.addInitScript(state=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(state));
   },learned.state);
   await page.goto('/');
   await ready(page);
   await page.locator('#bag').click();
   await bagPocket(page,'equipment').click();

   const packed=page.getByRole('group',{name:'Packed items'});
   const rack=page.locator('[data-bag-gear-slot=tool]');
   const tile=page.getByRole('button',{name:'Inspect Bound hand saw',exact:true});
   const read=()=>page.evaluate(()=> (window as any).__pilot.workshop());
   const readFeet=()=>page.evaluate(()=> (window as any).__pilot.snapshot().position);
   const feet=await readFeet();
   const cdp=touch&&browserName==='chromium'?await context.newCDPSession(page):null;
   async function moveItem(target:typeof tile,drop:typeof tile,screenshot:string){
    await target.scrollIntoViewIfNeeded();
    await drop.scrollIntoViewIfNeeded();
    await expect(target).toBeInViewport({ratio:.8});
    await expect(drop).toBeInViewport({ratio:.8});
    const box=(await target.boundingBox())!,goal=(await drop.boundingBox())!;
    const x=box.x+box.width/2,y=box.y+box.height/2,toX=goal.x+goal.width/2,toY=goal.y+Math.min(20,goal.height/2);
    if(cdp){
     const point=(x:number,y:number)=>({x,y,radiusX:4,radiusY:4,force:.5,id:1});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(x,y)]});
     await page.waitForTimeout(260);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(toX,toY)]});
     await expect(drop).toHaveAttribute('data-bag-drop-over','');
     await expect(page.locator('.bag-drag-cue')).toHaveText(screenshot.includes('on-tool')?'Drop to equip':'Drop to pack');
     await page.screenshot({path:info.outputPath(screenshot)});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
     await page.mouse.move(x,y);
     await page.mouse.down();
     await page.mouse.move(toX,toY,{steps:6});
     await expect(drop).toHaveAttribute('data-bag-drop-over','');
     await expect(page.locator('.bag-drag-cue')).toHaveText(screenshot.includes('on-tool')?'Drop to equip':'Drop to pack');
     await page.screenshot({path:info.outputPath(screenshot)});
     await page.mouse.up();
    }
   }

   await expect(packed.getByRole('button',{name:'Inspect Bound hand saw'})).toBeVisible();
   if(touch&&!cdp)await page.getByRole('button',{name:'Equip saw',exact:true}).tap();
   else await moveItem(tile,rack,device+'-drop-saw-on-tool.png');
   await expect(rack.getByRole('button',{name:'Inspect Bound hand saw'})).toBeVisible();
   await expect.poll(async()=>(await read()).carpentry.saw.equipped).toBe(true);
   if(!touch){
    const audit=await new AxeBuilder({page}).include('.bag-gear-tray').analyze();
    expect(audit.violations).toEqual([]);
   }
   await page.screenshot({path:info.outputPath(device+'-saw-equipped.png')});
   if(touch&&!cdp)await page.getByRole('button',{name:'Put away',exact:true}).tap();
   else await moveItem(tile,packed,device+'-drop-saw-in-bag.png');
   await expect(packed.getByRole('button',{name:'Inspect Bound hand saw'})).toBeVisible();
   await expect.poll(async()=>(await read()).carpentry.saw.equipped).toBe(false);
   expect(await readFeet()).toEqual(feet);
   const after=await read();
   expect(after.inventory).toEqual(baseline.inventory);
   expect(after.owned).toEqual(baseline.owned);
   expect(after.placements).toEqual(baseline.placements);
   expect(after.revision).toBe(learned.state.revision+2);
   await page.reload();
   await ready(page);
   expect((await read()).carpentry.saw.equipped).toBe(false);
  }finally{
   await context.close();
  }
 }
});

test('bag packed gear: keyboard and direct drag rearrangement persist without changing a loadout',async({page,browserName},info)=>{
 const now=Date.now();
 let field=freshPumpworks();
 for(const action of ['issue','borrow-bow','borrow-staff','equip'] as const){
  const result=applyPumpworks(field,action,'locker',now);
  expect(result.ok).toBe(true);
  if(result.ok)field=result.state;
 }
 await page.addInitScript(state=>{
  if(!localStorage.getItem('ih2:pumpworks:v1'))localStorage.setItem('ih2:pumpworks:v1',JSON.stringify(state));
  if(!localStorage.getItem('ih2:pilot-position:v1')){
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'pumpworks',position:{x:5.05,y:9.45}}));
  }
 },field);
 await page.goto('/');
 await ready(page);
 await page.locator('#bag').click();
 await bagPocket(page,'equipment').click();
 const packed=page.getByRole('group',{name:'Packed items'});
 const worn=page.getByRole('group',{name:'Equipped items'});
 const source=packed.getByRole('button',{name:'Inspect Field bow',exact:true});
 const target=packed.getByRole('button',{name:'Inspect Breeze staff',exact:true});
 const order=()=>packed.locator('.bag-gear-tile').evaluateAll(tiles=>tiles.map(tile=>tile.getAttribute('aria-label')));
 const before=await order();
 const fieldSave=await page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
 await expect(worn.getByRole('button',{name:'Inspect Sounding rod',exact:true})).toBeVisible();
 await page.setViewportSize({width:320,height:640});
 await target.press('Enter');
 const staff=page.locator('[aria-label="Breeze staff combat stats"]');
 await expect(staff).toBeVisible();
 await expect(staff).toContainText('Ward');
 await expect(staff).toContainText('1 Mana · 2.2 s · blocks up to 1 damage from the next hit');
 await page.screenshot({path:info.outputPath('phone-bag-breeze-staff.png')});
 await target.press('Enter');
 await expect(staff).toBeHidden();
 await page.setViewportSize({width:844,height:390});
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 await source.press('Enter');
 const heading=page.getByRole('heading',{name:'Field bow',exact:true});
 await expect(heading).toBeFocused();
 await expect.poll(()=>heading.evaluate(title=>{
  const header=title.closest('dialog')!.querySelector('.dialog-head')!.getBoundingClientRect();
  const line=title.getBoundingClientRect();
  return line.top>=header.bottom&&line.bottom<=innerHeight;
 })).toBe(true);
 const equip=page.getByRole('button',{name:'Equip field bow',exact:true});
 await expect(equip).toBeInViewport({ratio:1});
 expect(await equip.evaluate(action=>{
  const header=action.closest('dialog')!.querySelector('.dialog-head')!.getBoundingClientRect();
  return action.getBoundingClientRect().top>=header.bottom;
 })).toBe(true);
 await page.screenshot({path:info.outputPath('short-bag-field-bow-heading.png')});
 await page.keyboard.press(browserName==='webkit'?'Alt+Tab':'Tab');
 await expect(equip).toBeFocused();
 await expect(equip).toBeInViewport({ratio:1});
 await source.press('Enter');
 await expect(heading).toBeHidden();
 await page.setViewportSize({width:1280,height:720});
 await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
 await packed.getByRole('button',{name:'Reorder gear',exact:true}).press('Enter');
 await source.press('Enter');
 await expect(source).toHaveAttribute('data-bag-gear-picked','');
 await target.press('Enter');
 await expect(source).toBeFocused();
 await expect(source).not.toHaveAttribute('data-bag-gear-picked','');
 const after=await order();
 expect(after[before.indexOf('Inspect Breeze staff')]).toBe('Inspect Field bow');
 expect(after[before.indexOf('Inspect Field bow')]).toBe('Inspect Breeze staff');
 await packed.getByRole('button',{name:'Done moving gear',exact:true}).press('Enter');
 expect(await page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'))).toBe(fieldSave);
 await page.screenshot({path:info.outputPath('packed-gear-reordered.png')});
 await page.reload();
 await ready(page);
 await page.locator('#bag').click();
 await bagPocket(page,'equipment').click();
 expect(await order()).toEqual(after);
 await expect(worn.getByRole('button',{name:'Inspect Sounding rod',exact:true})).toBeVisible();
 await source.scrollIntoViewIfNeeded();
 await target.scrollIntoViewIfNeeded();
 const from=(await source.boundingBox())!,to=(await target.boundingBox())!;
 await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
 await page.mouse.down();
 await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:6});
 await expect(target).toHaveAttribute('data-bag-drop-over','');
 await page.mouse.up();
 expect(await order()).toEqual(before);
 expect(await page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'))).toBe(fieldSave);
});

test('paper doll gear previews facts on hover, focus or tap without changing equipment',async({browser},info)=>{
 const now=Date.now();
 let saved=freshPumpworks();
 for(const kind of ['issue','borrow-bow','equip'] as const){
  const result=applyPumpworks(saved,kind,'locker',now);
  expect(result.ok).toBe(true);
  if(result.ok)saved=result.state;
 }
 for(const shape of [
  {name:'desktop',width:1440,height:900,touch:false},
  {name:'phone',width:320,height:640,touch:true},
 ]){
  const context=await browser.newContext({viewport:shape,hasTouch:shape.touch});
  try{
   const page=await context.newPage();
   await page.addInitScript(state=>{
    localStorage.setItem('ih2:pumpworks:v1',JSON.stringify(state));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({
     version:1,room:'pumpworks',position:{x:5.05,y:9.45},
    }));
   },saved);
   await page.goto('/');
   await ready(page);
   const storage=()=>page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   const before=await storage();
   if(shape.touch){
    await page.locator('#bag').tap();
    await bagPocket(page,'equipment').tap();
   }else{
    await page.locator('canvas').focus();
    await page.keyboard.press('c');
    await expect(bagPocket(page,'equipment')).toHaveAttribute('aria-pressed','true');
   }
   const bow=page.getByRole('button',{name:'Inspect Field bow',exact:true});
   const tooltip=page.getByRole('tooltip');
   const gear=page.locator('[data-pump-bag=bow]');
   if(shape.touch){
    await bow.tap();
    await expect(bow).toHaveAttribute('aria-expanded','true');
    await expect(tooltip).toBeHidden();
    await expect(gear.locator('[data-quality=common]')).toContainText('Survey locker');
    await expect(gear.locator('.weapon-facts dt')).toHaveText(['Damage','Counter damage Lower','Reach Farther','Attack recovery Slower']);
    await expect(gear.locator('.weapon-compare')).toHaveText('Sounding rod → Field bow');
    await expect(gear.locator('.weapon-facts dd')).toHaveText(['1','4 → 3','1.8 tiles → 3.6 tiles','0.46 s → 0.82 s']);
    await expect(gear.locator('.pump-weapon-skill')).toContainText('4 more marks to rank 1');
    await expect(gear.getByRole('button',{name:'Equip field bow',exact:true})).toBeVisible();
    await gear.locator('.weapon-facts').scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath('phone-bow-inspect.png')});
   }else{
    await page.getByRole('button',{name:'Close panel',exact:true}).focus();
    await bow.hover();
    await expect(tooltip).toContainText('Equipped: Sounding rod');
    await expect(tooltip.locator('[data-quality=common]')).toContainText('Common');
    await expect(tooltip.locator('[data-quality=common]')).toContainText('Survey locker');
    await expect(tooltip.locator('dt')).toHaveText(['Damage','Counter damage Lower','Reach Farther','Attack recovery Slower']);
    await expect(tooltip.locator('dd').nth(2)).toContainText('→');
    await expect(tooltip.locator('[data-tone=cost]')).toHaveText(['Lower','Slower']);
    await expect(bow).toHaveAttribute('aria-describedby',/bag-item-preview/);
    await expect(page.locator('[data-bag-gear-slot=weapon]')).toHaveAttribute('data-bag-preview-target','');
    await expect(bow).toHaveAttribute('aria-expanded','false');
    await page.screenshot({path:info.outputPath('desktop-bow-preview.png')});
    await page.keyboard.press('Escape');
    const bounds=(await bow.boundingBox())!;
    await page.mouse.move(bounds.x+6,bounds.y+6);
    await page.waitForTimeout(250);
    await expect(tooltip).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.move(5,5);
    await expect(tooltip).toBeHidden();
    await page.keyboard.press('Tab');
    await bow.focus();
    await expect(tooltip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(bow).toBeFocused();
   }
   expect(await storage()).toBe(before);
   const back=page.getByRole('button',{name:'Back to Field bow',exact:true});
   if(!shape.touch)await page.keyboard.press('Enter');
   await expect(back).toBeInViewport();
   await expect(gear.locator('.weapon-facts [data-tone=gain]')).toHaveText('Farther');
   await expect(gear.locator('.weapon-facts [data-tone=cost]')).toHaveText(['Lower','Slower']);
   await expect(gear.locator('.weapon-facts [data-change=Slower]')).toBeVisible();
   const held=back.locator('[data-outfit-layer=weapon]');
   await expect(held).toHaveAttribute('href',/sounding-rod/);
   if(shape.touch)await back.tap();
   else{await back.focus();await page.keyboard.press('Enter');}
   await expect(bow).toBeFocused();
   await expect(bow).toBeInViewport();
   await expect(bow).toHaveAttribute('aria-expanded','false');
   await expect(tooltip).toBeHidden();
   expect(await storage()).toBe(before);
   await inspectBagItem(page,'Field bow',shape.touch);
   const equip=gear.getByRole('button',{name:'Equip field bow',exact:true});
   if(shape.touch)await equip.tap();
   else{await equip.focus();await page.keyboard.press('Enter');}
   await expect(held).toHaveAttribute('href',/field-bow/);
   await expect(gear.locator('[data-change]')).toHaveCount(0);
   await expect(page.locator('.bag-paper-doll [data-outfit-layer=weapon]')).toHaveAttribute('href',/field-bow/);
   await expect(page.locator('[data-bag-gear-slot=weapon] button')).toHaveAccessibleName('Inspect Field bow');
   await page.screenshot({path:info.outputPath(shape.name+'-bow-confirmed.png')});
   if(shape.touch){
    await page.addStyleTag({content:'html {font-size:200%!important}'});
    await expect(back).toBeInViewport();
    await back.tap();
   }else await back.click();
   await expect(bow).toBeFocused();
   await expect(bow).toBeInViewport();
   expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   const equippedSave=await storage();
   const portrait=page.getByRole('button',{name:'Enlarge equipped portrait'});
   if(shape.touch)await portrait.tap();else await portrait.press('Enter');
   const wornBow=page.getByRole('group',{name:'Currently worn items'}).getByRole('button',{name:/Field bow/i});
   await expect(wornBow).toBeVisible();
   expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   if(shape.touch)await wornBow.tap();else await wornBow.press('Enter');
   await expect(bow).toHaveAttribute('aria-expanded','true');
   expect(await storage()).toBe(equippedSave);
   await bagPocket(page,'materials').click();
   await expect(page.locator('.bag-return')).toHaveCount(0);
  }finally{await context.close();}
 }
});

test('bag: crafted furniture names its source in desktop previews and narrow touch details',async({browser},info)=>{
 const {tastingFixture}=await import('./helpers/playable-cafe.ts');
 const {CABINET_RECIPE}=await import('../src/game/bench-furnishings.ts');
 const start=Date.now()-CABINET_RECIPE.durationMs-10_000;
 let save=tastingFixture(start,3).state;
 save.inventory={scrap:5,timber:5,supplies:5};
 const prepare=(command:object,id:string,at:number)=>{
  const result=applyWorkshop(save,{...command,id,expectedRevision:save.revision},at);
  expect(result.ok,result.message).toBe(true);
  save=result.state;
 };
 prepare({kind:'craft',recipe:'planter'},'origin-planter',start+10);
 prepare({kind:'claim'},'origin-planter-claim',start+5010);
 prepare({kind:'place',prop:'planter',slot:'north-west'},'origin-planter-place',start+5020);
 prepare({kind:'craft',recipe:'apothecary-cabinet'},'origin-cabinet',start+5030);
 prepare({kind:'claim'},'origin-cabinet-claim',start+5030+CABINET_RECIPE.durationMs);
 expect(isCurrentWorkshop(save)).toBe(true);
 for(const touch of [false,true]){
  const context=await browser.newContext({viewport:touch?{width:320,height:640}:{width:1200,height:800},hasTouch:touch});
  const page=await context.newPage();
  try{
   await page.addInitScript(value=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(value)),save);
   await page.goto('/');
   await ready(page);
   if(touch)await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   const readSave=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   const before=await readSave();
   await page.locator('#bag').click();
   const tile=page.getByRole('button',{name:'Inspect Apothecary Cabinet',exact:true});
   const card=stack(page,'apothecary-cabinet');
   const current=card.locator('.item-origin');
   await expect(current).toBeHidden();
   if(touch){
    await tile.tap();
    await expect(tile).toHaveAttribute('aria-expanded','true');
    await expect(current).toContainText('Workshop bench after the Brave teapot');
    await expect(current.locator('.item-quality')).toHaveText('Uncommon');
    await expect(current).toHaveAttribute('data-quality','uncommon');
    const layout=await current.evaluate(element=>{
     const label=element.getBoundingClientRect();
     const item=element.closest('.bag-slot')!.getBoundingClientRect();
     return label.width>item.width*.8 && label.left>=item.left && label.right<=item.right;
    });
    expect(layout).toBe(true);
    expect(await card.getByRole('heading',{name:'Apothecary Cabinet'}).evaluate(heading=>{
     const range=document.createRange();
     range.setStart(heading.firstChild!,0);
     range.setEnd(heading.firstChild!,'Apothecary'.length);
     return range.getClientRects().length;
    })).toBe(1);
    await page.screenshot({path:info.outputPath('phone-cabinet-source.png')});
    await tile.tap();
    await expect(current).toBeHidden();
   }else{
    const tooltip=page.getByRole('tooltip');
    await tile.hover();
    await expect(tooltip.locator('.item-origin')).toContainText('Workshop bench after the Brave teapot');
    await expect(tooltip.locator('.item-quality')).toHaveText('Uncommon');
    await page.screenshot({path:info.outputPath('desktop-cabinet-source.png')});
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
    await page.keyboard.press('Tab');
    await tile.focus();
    await expect(tooltip.locator('.item-quality')).toHaveText('Uncommon');
    await expect(tile).toHaveAttribute('aria-describedby',/bag-item-preview/);
   }
   await expect(count(page,'apothecary-cabinet')).toHaveText('1');
   expect(await readSave()).toBe(before);
  }finally{await context.close();}
 }
});

test('maker pocket pins a personal route, swaps freely and survives reload',async({browser},info)=>{
 for(const [width,height,kind] of [[1440,900,'bench'],[320,640,'garden']] as const){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500});
  const errors:string[]=[];
  page.on('pageerror',err=>errors.push(err.message));
  try{
   await page.goto('/');
   await ready(page);
   const saved=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
   await page.click('#bag');await bagPocket(page,'equipment').click();
   const panel=page.locator('.maker-pocket');
   await panel.locator('summary').click();
   const baseline=await saved();
   for(const id of ['bench','garden','plain',kind]){
    const choice=panel.locator('[data-pocket="'+id+'"]');
    if(width===320)await choice.tap();else await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.bag-paper-portrait [data-worn-pocket]')).toHaveCount(id==='plain'?0:1);
   }
   expect(await saved()).toEqual(baseline);
   await page.screenshot({path:info.outputPath('pocket-'+width+'.png')});
   await page.reload();await ready(page);
   await page.click('#journal');
   const route=page.locator('[data-pocket-route]');
   await expect(route).toContainText(kind==='bench'?'Bench available':'Your beds are empty');
   await route.locator('button').click();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:20000}).toBe(kind==='bench'?'bench':'garden-beds');
   expect(errors).toEqual([]);
  }finally{await page.close()}
 }
});

for(const width of [320,667,1280])test('Pocket favorites stay personal and never use an item at '+width,async({page},info)=>{
 await page.setViewportSize({width,height:width===667?320:720});
 await page.addInitScript(save=>{
  if(sessionStorage.getItem('star-loaded'))return;
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
  sessionStorage.setItem('star-loaded','yes');
 },queuedSecond());
 const open=async()=>{
  await page.goto('/');
  await ready(page);
  await page.locator('#bag').click();
  await page.getByText('Find in all pockets',{exact:true}).click();
 };
 await open();
 const star=page.getByRole('button',{name:'Favorite Optimistic planter',exact:true});
 await star.click();
 await expect(star).toHaveAttribute('aria-pressed','true');
 await open();
 await page.getByLabel('Show bag items').selectOption('stars');
 await expect(star).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.bag-finder section')).toHaveCount(1);
 await star.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('favorite-'+width+'.png')});
 await star.click();
 await expect(star).toHaveCount(0);
 await expect(page.getByLabel('Show bag items')).toBeFocused();
 await expect(count(page,'planter')).toHaveText('1');
});
