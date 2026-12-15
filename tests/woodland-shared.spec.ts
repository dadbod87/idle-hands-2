import {openBrowserDatabase} from '../tools/browser-target.ts';
import{loadWorkshop}from'../src/game/live-workshop.ts';import{test,expect}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';import{busyGuidanceFixture}from'./helpers/busy-guidance.ts';
const out='test-results/browser';
test('woodland shared: native phone walk and repair, lost completion reply and exact once-only retry',async({page})=>{
 const {pool}=await openBrowserDatabase(),errors:string[]=[],requests:any[]=[];
 page.on('pageerror',e=>errors.push(e.message));mkdirSync(out,{recursive:true});
 try{
 const state=busyGuidanceFixture(Date.now());await pool.query("insert into ih2.players(id,name,workshop,position) values('outing-walker','Wren',$1,$2) on conflict(id) do update set workshop=excluded.workshop,position=excluded.position",[state,{room:'square',position:{x:48,y:42}}]);
 await page.setViewportSize({width:360,height:640});await page.goto('/?town=1');await expect(page.getByRole('button',{name:'Wren',exact:true})).toBeVisible();await page.getByRole('button',{name:'Wren',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.town()?.playerId)).toBe('outing-walker');await expect(page.locator('#interact')).toBeEnabled();await page.locator('#interact').click();await page.locator('[data-outing-action=start-brace]').click();await expect(page.locator('.outing-condition')).toContainText('Borrowed brace');
 await page.getByRole('button',{name:'Woodland bend · direct route',exact:true}).click();await expect(page.locator('[data-outing-action=cross]')).toBeVisible({timeout:20000});await page.locator('[data-outing-action=cross]').click();await page.getByRole('button',{name:'Walk to the leaning waymarker',exact:true}).click();await expect(page.locator('[data-outing-action=align-west]')).toBeVisible({timeout:20000});for(const action of['align-west','pin','secure'])await page.locator('[data-outing-action='+action+']').click();await expect(page.locator('.outing-assembly')).toHaveAttribute('data-stage','repaired');
 await page.getByRole('button',{name:'Report back at the desk',exact:true}).click();await expect(page.locator('[data-outing-action=finish]')).toBeVisible({timeout:20000});let dropped=false;await page.route('**/api/town/command',async route=>{const body=route.request().postDataJSON();if(body.kind!=='outing'||body.outingAction.action!=='finish')return route.continue();requests.push(body);if(!dropped){dropped=true;await route.fetch();await route.abort('failed');}else await route.continue();});
 await page.locator('[data-outing-action=finish]').click();await expect(page.locator('[data-outing-action=retry]')).toBeVisible();expect((await pool.query("select state from ih2.outings where player_id='outing-walker'")).rows[0].state.journal).toHaveLength(1);await page.locator('[data-outing-action=retry]').click();await expect(page.getByText('Woodland journal · 1 repair',{exact:true})).toBeVisible();expect(requests).toHaveLength(2);expect(requests[1]).toEqual(requests[0]);await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.town()?.outing?.journal?.length)).toBe(1);await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready&&!(window as any).__pilot?.snapshot().locked)).toBe(true);await expect(page.locator('#interact')).toBeEnabled();await page.locator('#interact').click();await expect(page.getByRole('heading',{name:'Waymarker repaired',exact:true})).toBeVisible();await page.getByText('Woodland journal · 1 repair',{exact:true}).click();await page.screenshot({path:out+'/outing-shared-retry-phone.png'});
 const after=(await pool.query("select workshop from ih2.players where id='outing-walker'")).rows[0].workshop;const elapsed=loadWorkshop(state,after.observedAt).state;for(const field of['inventory','owned','stats','bridgeKits','job','garden','carpentry'])expect(after[field]).toEqual((elapsed as any)[field]);expect(errors).toEqual([]);writeFileSync(out+'/outing-shared-native.json',JSON.stringify({isolatedFixture:'Wren in disposable ih2_browser only; legal elapsed both-busy/full-stock/completed-marker state and starting feet. No real progress.',realSignedAPI:true,nativeMovementAndAllRepairSteps:true,interceptedFixture:'Only completion response was dropped AFTER route.fetch committed the actual request; retry sent exact payload UUID.',samePayload:requests[0],onceOnlyJournal:1,reload:true,ordinaryHoldingsJobsAndSkillsEqualNormalElapsedSettlement:true,comparisonAt:after.observedAt,errors},null,2));
 }finally{await pool.end();}
});

test('Pavilion shared · independent roofs, moving musicians and a return through the doorway',async({browser,baseURL},info)=>{
 const {pool}=await openBrowserDatabase();
 const pages:import('@playwright/test').Page[]=[];
 const errors:string[]=[];
 const join=async(id:string,name:string,width:number,x:number)=>{
  await pool.query('insert into ih2.players(id,name,workshop,position) values($1,$2,$3,$4)',[
   id,name,busyGuidanceFixture(Date.now()),{room:'square',position:{x,y:61.6}}
  ]);
  const page=await browser.newPage({viewport:{width,height:740},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
  pages.push(page);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const start=AudioBufferSourceNode.prototype.start;
   (window as any).bells=0;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(!this.loop&&this.buffer&&Math.abs(this.buffer.duration-.78)<.0001)(window as any).bells++;
    start.apply(this,args);
   };
  });
  await page.goto(baseURL+'/?town=1');
  await page.getByRole('button',{name,exact:true}).tap({timeout:10000});
  const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
  const roof=async()=>(await visual())?.commons?.shelters?.[1]?.alpha;
  const song=async()=>(await visual()).pavilion.played;
  const step=async(x:number,y:number)=>{
   const position=await page.evaluate(([x,y])=>(window as any).__pilot.screenPoint(x,y),[x,y]);
   await page.locator('canvas').first().tap({position,timeout:4000});
  };
  const shot=(id:string)=>page.screenshot({path:info.outputPath(id+'.png')});
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.town()?.playerId)).toBe(id);
  await expect.poll(roof).toBe(1);
  return {page,visual,roof,song,step,shot};
 };
 try{
  const a=await join('reed-player','Pip',360,63.5);
  const b=await join('reed-guest','Della',960,64.3);
  await a.step(63.5,59.32);
  await expect.poll(a.roof).toBe(0);
  await a.step(64.72,58.4);
  await expect.poll(a.song).toBe(1);
  await expect.poll(async()=>(await b.visual()).peerMotion.find((p:any)=>p.id==='reed-player')?.position.x).toBeCloseTo(64.72,1);
  expect(await b.roof()).toBe(1);
  await b.shot('outside');
  await b.step(63.5,59.32);
  await expect.poll(b.roof,{timeout:12000}).toBe(0);
  await expect.poll(async()=>(await b.visual()).pavilion.harmony).toBe(4);
  const heard=()=>a.page.evaluate(()=>(window as any).bells);
  const before=await heard();
  await b.step(62.28,58.4);
  await expect.poll(async()=>(await a.visual()).peerMotion.find((p:any)=>p.id==='reed-guest')?.position.x).toBeCloseTo(62.28,1);
  await expect.poll(async()=>(await a.visual()).pavilion.harmony).toBe(1);
  await expect.poll(heard).toBe(before+1);
  expect(await a.song()).toBe(1);
  expect(await b.song()).toBe(0);
  await a.shot('together');
  await b.shot('duet');
  expect(await heard()).toBe(before+1);
  await a.step(63.5,61.3);
  await expect.poll(a.roof).toBe(1);
  await expect.poll(a.song).toBe(0);
  expect(await b.roof()).toBe(0);
  await b.page.reload();
  await expect.poll(b.roof,{timeout:12000}).toBe(0);
  await b.step(63.5,61.3);
  await expect.poll(b.roof).toBe(1);
  for(const p of pages)expect(await p.evaluate(()=>localStorage.getItem('ih2:solo:pavilion:v1'))).toBeNull();
  expect(errors).toEqual([]);
 }finally{
  for(const p of pages)await p.close();
  await pool.end();
 }
});
