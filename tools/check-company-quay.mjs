import {glassProgress} from '../src/game/salt-glass.ts';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {revealPlace} from '../tests/helpers/places.ts';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {TownStore} from '../server/live-store.ts';
import {applyWorkshop,createWorkshop,RESOURCE_IDS} from '../src/game/live-workshop.ts';
import {MARKET_SHELTER} from '../src/game/market-shelter.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {BEACH,beachApproach,QUAY_FORK,TIDE_AWARDS,TIDE_MARKS,tideMarks} from '../src/game/quay.ts';

// Prefer the pinned Playwright browser. On macOS a system Chrome updater
// can inherit stderr and hold the launcher open after the last tab exits.
const channel=existsSync(chromium.executablePath())?'chromium':'chrome';
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.equal(url.port,'56379');
assert.equal(url.pathname,'/ih2_company_test');
assert(!url.search&&!url.hash);
const pool=database(url.href);
const password=process.env.IH2_TEST_PASSWORD;
assert(password&&process.env.IH2_INVITE);
const base='http://127.0.0.1:4298',folder='.local/quay';
const fair=process.env.IH2_QUAY_FAIR==='1';
const crowd=process.argv.includes('--crowd');
const spectators=['Rye','Beech','Cedar','Ash','Fir','Cress','Basil','Oak'];
const house=[['Petal',320,640],['Dune',1280,800]];
const pair=[
 ['Mallow',320,640,'quay',{x:15.5,y:4.55}],
 ['Clove',667,375,'quay',{x:15.5,y:4.55}],
];
const people=[
 ['Laurel',360,740,'square',{x:27,y:62}],
 ['Sorrel',1280,800,'mossbank',QUAY_FORK],
 ['Teasel',320,640,'mossbank',QUAY_FORK],
 ['Bayleaf',667,375,'mossbank',QUAY_FORK],
 ['Kestrel',390,844,'workshop',{x:5,y:5}],
];
async function seed(){
 const directory=(await pool.query("select current_setting('data_directory') as dir")).rows[0].dir;
 assert.match(directory,/^\/(?:private\/)?tmp\/ih2-company\.[a-zA-Z0-9]+\/data$/);
 await migrate(pool);
 const company=await createCompany(pool,process.env.IH2_INVITE);
 await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
 if(fair){
  // Stage a completed public fair, with nobody on display.
  const ready=Date.now()-10000;
  await pool.query('update ih2.market_fair set makers=3,started_at=$1,ready_at=$2 where id=1',[ready-3600000,ready]);
 }
 if(crowd){
  // Only the eight fictional observers start on the sand. Two real game
  // clients must select free places, walk from the steps and wave.
  const present=[];
  let index=0;
  for(const name of spectators){
   const actor=await company.authenticate({name,password,invite:process.env.IH2_INVITE,look:['bea','aster','devon','casey'][index++%4]});
   const position=beachApproach(actor.id,present)??BEACH.point;
   const entry={room:'quay',position};
   await new TownStore(pool).ensurePlayer(actor.id,name,undefined,entry);
   await company.visit(actor.id,{room:'square',position:{x:27,y:62}});
   present.push({...entry,id:actor.id});
  }
 }
 for(const [name,,,room,position] of crowd?pair:[...people,...pair,['Fennel',1280,800,'square',fair?MARKET_SHELTER.point:{x:27,y:62}]] ){
  const actor=await company.authenticate({name,password,invite:process.env.IH2_INVITE,look:'casey'});
  assert(actor);
  await new TownStore(pool).ensurePlayer(actor.id,name,undefined,{room,position});
  if(name==='Teasel'){
   // A bare house, no print. The owner has to earn it on foot.
   await pool.query("insert into ih2.plots(owner_id,level,placements) select id,1,workshop->'placements' from ih2.players where id=$1",[actor.id]);
  }
  // Open the ridge sign for two returning walkers. Keep new arrivals
  // available to prove the coastal path is independent of Wren's survey.
  if(name==='Teasel'||name==='Bayleaf'){
   for(const award of Object.values(MOSSBANK_AWARDS)){
    await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[actor.id,award]);
   }
  }
  await company.visit(actor.id,{room:'square',position:{x:27,y:62}});
  // Stage a prior tutorial using the reducer. The next planter is a real
  // eight-hour job started at the bench by the browser below.
  let now=Date.now()-10000,work=createWorkshop(now);
  const apply=command=>{
   const r=applyWorkshop(work,{...command,id:'prep-'+work.revision,expectedRevision:work.revision},now);
   assert(r.ok,r.message);work=r.state;
  };
  for(const resource of RESOURCE_IDS)apply({kind:'gather',resource});
  apply({kind:'craft',recipe:'planter'});now+=5000;apply({kind:'claim'});
  await pool.query('update ih2.players set workshop=$1 where id=$2',[work,actor.id]);
 }
 if(crowd)return;
 // A separate home fixture starts with the marks already recorded. No
 // character from the live shore walk gets a house or an award here.
 let plotId;
 for(const [name] of house){
  const actor=await company.authenticate({name,password,invite:process.env.IH2_INVITE,look:'casey'});
  const store=new TownStore(pool);
  const fresh=await store.ensurePlayer(actor.id,name);
  if(!plotId){
   plotId=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
    [actor.id,fresh.workshop.placements])).rows[0].id;
   for(const award of Object.values(TIDE_AWARDS)){
    await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[actor.id,award]);
   }
  }
  await company.visit(actor.id,{room:'square',position:{x:27,y:62}});
  await store.savePosition(actor.id,{room:'home',homePlotId:plotId,position:{x:name===house[0][0]?9:11,y:11}});
 }
}
function monitor(p,errors){
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{
  const path=new URL(r.url()).pathname;
  if(r.status()===401&&path==='/api/town/atlas'&&!p.url().includes('/play'))return;
  if(r.status()>=400)errors.push([r.status(),path]);
 });
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('401'))errors.push(m.text().slice(0,120));});
}
async function signIn(p,name){
 await p.goto(base);await p.locator('#begin').click();
 await p.locator('[name=name]').fill(name);await p.locator('[name=password]').fill(password);
 await p.locator('form button').first().click();await p.waitForURL('**/play?**');
}
async function frameVisit(browser,errors){
 const pages=[];
 try{
  for(const [name,width,height] of house){
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
   pages.push(p);p.setDefaultTimeout(10000);monitor(p,errors);
   await signIn(p,name);
   await p.waitForFunction(()=>window.__pilot?.metrics().presentation?.presentedRoom==='home');
  }
  const [owner,guest]=pages;
  const action=label=>owner.getByRole('button',{name:label,exact:true}).tap();
  const frame=texture=>guest.waitForFunction(id=>window.__pilot.metrics().visual.home.keepsakeTexture===id,texture);
  await owner.locator('#journal').tap();await owner.locator('[data-tide-entry] summary').tap();
  await action('View print · Three bells at dusk');
  await owner.locator('[data-town-focus=preview-keepsake-details]:focus').waitFor();
  await frame(null);
  const checkPreview=async width=>{
   const bounds=await owner.evaluate(()=>{
    const dialog=document.querySelector('dialog[open]');
    const top=dialog.querySelector('.dialog-head').getBoundingClientRect().bottom;
    const bottom=dialog.getBoundingClientRect().bottom;
    return [...dialog.querySelectorAll('[data-town-focus=preview-keepsake-details],.keepsake-frame-preview,[data-town-focus=hang-keepsake]')].map(node=>{
     const r=node.getBoundingClientRect();return [Math.round(r.top-top),Math.round(bottom-r.bottom)];
    });
   });
   await owner.screenshot({path:folder+'/'+width+'-preview.png'});
   assert.equal(bounds.length,3);
   assert(bounds.every(([a,b])=>a>=0&&b>=0),JSON.stringify(bounds));
  };
  await checkPreview(320);
  await action('Display for visitors');
  await frame('home-quay-print');
  await guest.screenshot({path:folder+'/1280-visitor.png'});
  await guest.reload();
  await guest.waitForFunction(()=>window.__pilot?.metrics().presentation?.presentedRoom==='home');
  await frame('home-quay-print');
  await guest.locator('#journal').click();await guest.locator('[data-tide-entry] summary').click();
  assert.equal(await guest.getByRole('button',{name:/View print · Three bells/}).count(),0);
  await guest.getByRole('button',{name:'Close panel'}).click();
  await action('Take down frame');await frame(null);
  console.log('Private preview, public home, visitor reload, removal and no transferred marks');
 }catch(e){
  for(const [i,p] of pages.entries()){
   console.log((await p.locator('body').innerText()).slice(0,640),errors);
   await p.screenshot({path:folder+'/home-'+i+'-error.png'});
  }
  throw e;
 }finally{await Promise.all(pages.map(p=>p.close()));}

}
async function visitEarnedPrint(browser,errors,owner){
 const guest=await browser.newPage({viewport:{width:1280,height:800}});
 monitor(guest,errors);
 guest.setDefaultTimeout(15000);
 const at=async(p,id)=>{
  await p.locator('#places').click();
  await (await revealPlace(p,'[data-destination="'+id+'"]')).press('Enter');
  await p.waitForFunction(key=>window.__pilot.snapshot().nearby===key&&!window.__pilot.snapshot().walking,id);
  await p.locator('#interact').click();
 };
 try{
  await signIn(guest,'Fennel');
  await guest.waitForFunction(()=>window.__pilot?.metrics().presentation?.presentedRoom==='square');
  await at(guest,'plot');
  await guest.locator('[data-registry-records] summary').click();
  await guest.getByRole('button',{name:'Visit Teasel',exact:true}).click();
  await guest.waitForFunction(()=>window.__pilot.metrics().presentation?.presentedRoom==='neighborhood');
  await guest.waitForFunction(()=>window.__pilot.metrics().visual.home?.keepsakeTexture==='home-quay-print');
  await guest.waitForTimeout(550);
  await guest.screenshot({path:folder+'/1280-walked-in.png'});
  await at(guest,'home-guestbook');
  await guest.getByText('The guestbook is closed.',{exact:true}).waitFor();
  await guest.getByRole('button',{name:'Close panel'}).click();
  await at(owner,'home-guestbook');
  await owner.getByRole('button',{name:'Open guestbook to visitors'}).tap();
  await guest.waitForFunction(()=>window.__pilot.town()?.homeGuestbook?.open);
  await guest.locator('#interact').click();
  await guest.getByRole('combobox',{name:'Choose a note'}).selectOption('decor');
  await guest.getByRole('button',{name:'Sign guestbook',exact:true}).click();
  await owner.locator('.home-guestbook').getByText('Five stars for the decorating.',{exact:false}).waitFor();
  await owner.screenshot({path:folder+'/320-signed.png'});
  assert.deepEqual(tideMarks(await guest.evaluate(()=>window.__pilot.town().quest.awarded)),[]);
  console.log('Visitor walked in via the registry, saw the earned print and signed by invitation');
 }catch(e){
  console.log((await guest.locator('body').innerText()).slice(-580),errors);
  await guest.screenshot({path:folder+'/1280-directory-error.png'});
  throw e;
 }finally{await guest.close();}
}
async function crowdedShore(browser,errors){
 const controller=new AbortController();
 const observers=[];
 try{
  for(const name of spectators){
   const login=await fetch(base+'/api/town/login',{method:'POST',
    headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA,'content-type':'application/json'},
    body:JSON.stringify({name,password})});
   assert.equal(login.status,200);
   const cookie=login.headers.get('set-cookie').split(';')[0];await login.arrayBuffer();
   const stream=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{signal:controller.signal,headers:{origin:base,cookie}});
   assert.equal(stream.status,200);
   observers.push(stream.body.pipeTo(new WritableStream()).catch(e=>{if(!controller.signal.aborted)errors.push(e.message);}));
  }
  await duet(browser,errors);
  console.log('Eight live observers and two arrivals shared the dry sand.');
 }finally{controller.abort();await Promise.all(observers);}
}
async function duet(browser,errors){
 const pages=[];
 try{
  for(const [name,width,height] of pair){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
   pages.push(p);p.setDefaultTimeout(12000);
   monitor(p,errors);await signIn(p,name);
   await p.waitForFunction(()=>window.__pilot?.metrics().presentation?.presentedRoom==='quay');
   await p.locator('#journal').tap();await p.locator('[data-tide-entry][open]').waitFor();
   await p.getByRole('button',{name:'Walk to Signal beach',exact:true}).tap();
   await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-beach'&&!window.__pilot.snapshot().walking);
  }
  const [a,b]=pages;
  const feet=await Promise.all(pages.map(p=>p.evaluate(()=>window.__pilot.snapshot().position)));
  assert(Math.abs(feet[0].x-feet[1].x)>1,'Residents should stand side by side');
  if(crowd){
   for(const p of pages){
    // The second walker can still be crossing the back row in the
    // first browser while their own client already has confirmation.
    await p.waitForFunction(last=>{
     const peers=window.__pilot.metrics().visual.peerMotion;
     return peers.length===9&&peers.every(peer=>!peer.walking)&&
      [window.__pilot.snapshot().position,...peers.map(q=>q.position)]
       .some(pt=>Math.hypot(pt.x-last.x,pt.y-last.y)<.1);
    },feet[1]);
    const locations=await p.evaluate(()=>[window.__pilot.snapshot().position,...window.__pilot.metrics().visual.peerMotion.map(peer=>peer.position)]);
    for(const [i,point] of locations.entries())for(const other of locations.slice(i+1)){
     assert(Math.hypot(point.x-other.x,point.y-other.y)>1,JSON.stringify(locations));
    }
   }
   await a.screenshot({path:folder+'/320-company.png'});
   await b.screenshot({path:folder+'/667-company.png'});
  }
  await a.getByRole('button',{name:'Wave for a seal',exact:true}).tap();
  await b.locator('#wave-back').waitFor();
  assert.equal(await a.evaluate(()=>window.__pilot.metrics().visual.sealVisitor),false);
  await b.locator('#wave-back').tap();
  for(const [i,p] of pages.entries()){
   await p.waitForFunction(()=>window.__pilot.metrics().visual.sealVisitor===true);
   await p.waitForTimeout(400);await p.screenshot({path:folder+'/'+pair[i][1]+'-duet.png'});
   const r=await p.request.get(base+'/api/town/snapshot',{headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA}});
   const data=await r.json();
   assert.deepEqual(tideMarks((data.snapshot??data).quest.awarded),[]);
  }
  await a.waitForFunction(()=>window.__pilot.metrics().visual.sealVisitor===false);
  console.log('Two residents, two waves, one visit, no borrowed credit',feet);
 }catch(e){
  for(const [i,p] of pages.entries()){
   console.log(await p.evaluate(()=>window.__pilot?.snapshot()));
   await p.screenshot({path:folder+'/pair-'+i+'-error.png'});
  }
  throw e;
 }finally{for(const p of pages)await p.close();}
}
async function showAtFair(browser,errors,maker){
 const guest=await browser.newPage({viewport:{width:320,height:640},hasTouch:true});
 monitor(guest,errors);guest.setDefaultTimeout(16000);
 const tap=(p,name)=>p.getByRole('button',{name,exact:true}).tap();
 const card=guest.locator('.market-exhibition-gallery li');
 try{
  await signIn(guest,'Fennel');
  await guest.waitForFunction(()=>window.__pilot?.snapshot().nearby==='commons-market');
  await guest.locator('#interact').tap();
  await tap(guest,'Browse the fair exhibits');
  await guest.locator('.market-exhibition-gallery').waitFor();
  await maker.locator('#journal').tap();await maker.locator('[data-tide-entry][open]').waitFor();
  await tap(maker,'View print · Three bells at dusk');
  await tap(maker,'Walk to the fair exhibits');
  const choice=maker.getByRole('combobox',{name:'Keepsake to exhibit'});
  await choice.waitFor({timeout:48000});
  assert.equal(await choice.inputValue(),'quay-print');
  assert.equal(await card.count(),0);
  await maker.waitForTimeout(450);
  await maker.screenshot({path:folder+'/667-fair.png'});
  for(const control of [choice,maker.getByRole('button',{name:'Exhibit with my name'})]){
   assert(await control.evaluate(node=>{
    const rect=node.getBoundingClientRect(),dialog=node.closest('dialog');
    return rect.height>=44&&rect.top>=dialog.querySelector('.dialog-head').getBoundingClientRect().bottom&&
     rect.bottom<=dialog.getBoundingClientRect().bottom;
   }));
  }
  await tap(maker,'Exhibit with my name');
  await card.getByText('Shown by Bayleaf').waitFor();
  await card.locator('img').evaluate(img=>img.decode());
  assert.equal(await guest.getByRole('combobox',{name:'Keepsake to exhibit'}).count(),0);
  await guest.locator('.market-exhibition-gallery').scrollIntoViewIfNeeded();
  await guest.screenshot({path:folder+'/320-fair.png'});
  await guest.setViewportSize({width:1280,height:800});
  await guest.waitForTimeout(400);
  await guest.screenshot({path:folder+'/1280-fair.png'});
  await tap(guest,'Walk to Bellwether Quay');
  await guest.waitForFunction(()=>window.__pilot.metrics().presentation?.presentedRoom==='quay',null,{timeout:48000});
  assert.deepEqual(tideMarks(await guest.evaluate(()=>window.__pilot.town().quest.awarded)),[]);
  await tap(maker,'Take down your exhibit');
  await guest.waitForFunction(()=>window.__pilot.town().marketExhibition?.display.length===0);
  assert.equal(tideMarks(await maker.evaluate(()=>window.__pilot.town().quest.awarded)).length,3);
  console.log('Open fair, voluntary print, visitor walked to the shore, exhibit withdrawn');
 }catch(e){
  console.log((await guest.locator('body').innerText()).slice(-620),errors);
  await guest.screenshot({path:folder+'/fair-error.png'});throw e;
 }finally{await guest.close();}
}
async function play(){
 const browser=await chromium.launch({channel});
 const errors=[];
 await mkdir(folder,{recursive:true});
 try{
  if(crowd){await crowdedShore(browser,errors);assert.deepEqual(errors,[]);return;}
  if(!process.env.IH2_QUAY_WIDTH)await frameVisit(browser,errors);
  if(process.env.IH2_QUAY_FRAME_ONLY==='1'){assert.deepEqual(errors,[]);return;}
  if(process.env.IH2_QUAY_WIDTH)assert(people.some(([,width])=>width===Number(process.env.IH2_QUAY_WIDTH)));
  if(!process.env.IH2_QUAY_WIDTH)await duet(browser,errors);
  for(const [name,width,height,room] of people){
   if(process.env.IH2_QUAY_WIDTH&&width!==Number(process.env.IH2_QUAY_WIDTH))continue;
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===667?'reduce':'no-preference'});
   p.setDefaultTimeout(9000);
   monitor(p,errors);
   const snapshot=async()=>{
    const r=await p.request.get(base+'/api/town/snapshot',{headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA}});
    assert.equal(r.status(),200);
    const data=await r.json();return data.snapshot??data;
   };
   const shot=async tag=>p.screenshot({path:folder+'/'+width+'-'+tag+'.png'});
   const state=()=>p.evaluate(()=>window.__pilot?.snapshot());
   const use=loc=>width<1000?loc.tap():loc.click();
   const button=title=>use(p.getByRole('button',{name:title,exact:true}));
   const inspectMap=async (name,choose)=>{
    await use(p.locator('#places'));
    await use(p.locator('.mossbank-map summary'));
    const map=p.locator('[data-coastal-map]');
    await map.waitFor();await map.scrollIntoViewIfNeeded();await shot(name);
    const pins=await map.locator('[data-map-destination]').evaluateAll(items=>items.map(b=>{
     const {x,y,width,height}=b.getBoundingClientRect();return {x,y,width,height,id:b.dataset.mapDestination};
    }));
    assert(pins.length>=5);
    const here=map.locator('[aria-current=location]');
    assert.equal(await here.getAttribute('data-map-destination'),name==='sea-map'?'quay-steps':'mossbank-quay');
    for(const [i,a] of pins.entries()){
     assert(a.width>=44&&a.height>=44,a.id);
     for(const b of pins.slice(i+1)){
      assert(Math.abs(a.x-b.x)>=44||Math.abs(a.y-b.y)>=44,JSON.stringify({a,b}));
     }
    }
    if(choose){
     const target=map.locator('[data-map-destination='+choose+']');
     if(width===1280)await target.press('Enter');else await use(target);
     await p.getByRole('dialog').waitFor({state:'hidden'});
    }else await button('Close panel');
   };
   const ready=async dest=>p.waitForFunction(id=>window.__pilot?.metrics().presentation?.presentedRoom===id&&!document.querySelector('[data-room-frame]'),dest,{timeout:room==='square'&&dest==='quay'?40000:20000});
   try{
    await signIn(p,name);
    await ready(room);
    await p.waitForTimeout(450);
    await shot('start');
    let job;
    if(room==='square'){
     for(const term of ['coast','Iona lamp']){
      await use(p.locator('#places'));
      const search=p.getByRole('searchbox');
      await search.fill('chart');
      assert.equal(await p.locator('[data-quay-road]:visible').count(),0);
      await search.fill(term);
      await shot('search');
      await search.press('Enter');
      await p.locator('[data-quay-road] button:focus').press('Enter');
      if(term==='coast'){
       await use(p.locator('#stop-assisted-walk'));
       await p.waitForFunction(()=>!window.__pilot.snapshot().walking);
       assert.equal((await state()).room,'square');
      }
     }
     await ready('quay');
    }else if(room==='workshop'){
     await use(p.locator('#interact'));
     await use(p.locator('[data-craft=planter]'));
     await p.getByRole('button',{name:'Walk to Bellwether Quay',exact:true}).waitFor();
     await shot('offer');
     job=(await snapshot()).workshop.job;
     assert.equal(job.readyAt-job.startedAt,8*60*60*1000);
     await button('Walk to Bellwether Quay');
     await ready('quay');
    }else{
     await inspectMap('fork-map','mossbank-quay');
     await use(p.locator('#interact'));
     await ready('quay');
    }
    await p.waitForTimeout(450);
    await shot('steps');
    const mapped=width===667||width===1280;
    await inspectMap('sea-map',mapped?'quay-wall':null);
    const before=await snapshot();
    assert.equal(before.position.room,'quay');
    assert.deepEqual(tideMarks(before.quest.awarded),[]);
    const tap=async(x,y)=>{
     const pt=await p.evaluate(([x,y])=>window.__pilot.screenPoint(x,y),[x,y]);
     const canvas=p.locator('#world canvas').first();
     if(width<1000)await canvas.tap({position:pt});else await canvas.click({position:pt});
    };
    const order=width===320?['rope','lamp','wall']:['wall','rope','lamp'];
    if(mapped){
     await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-wall'&&!window.__pilot.snapshot().walking);
     await use(p.locator('#interact'));
    }else await tap(order[0]==='rope'?18.5:12.5,4.43);
    for(const [i,mark] of order.entries()){
     const card=p.locator('[data-tide-mark='+mark+']');
     await card.waitFor({timeout:13500});
     assert.equal((await state()).nearby,TIDE_MARKS[mark].id);
     await shot(mark);
     await button('Record tide mark');
     await card.getByRole('status').filter({hasText:i===2?'Lamp lit':'saved'}).waitFor();
     const saved=await snapshot();
     assert.equal(tideMarks(saved.quest.awarded).length,i+1);
     assert.deepEqual(saved.workshop.job,before.workshop.job);
     assert.deepEqual(saved.workshop.inventory,before.workshop.inventory);
     if(i===0&&width===320){
      await p.reload();await ready('quay');
      await use(p.locator('#journal'));await p.locator('[data-tide-entry][open]').waitFor();
      await shot('journal');
     }
     if(i<2)await button({wall:'West · red line',rope:'East · mooring',lamp:'Middle · Iona'}[order[i+1]]);
    }
    await shot('answer');
    if(process.env.IH2_QUAY_SHADE==='1'){
     const read=async()=>glassProgress((await snapshot()).quest.awarded);
     assert(!(await read()).made);
     await button('Make a salt-glass shade');
     await p.locator('.glass-picture img').evaluate(img=>img.decode());
     const choice=async label=>{
      const b=p.getByRole('button',{name:label,exact:true});
      await b.waitFor({timeout:18000});return b;
     };
     if(width===320){
      await (await choice('Pick up amber glass')).waitFor();
      await shot('glass');
      await button('Pick up amber glass');
      await choice('East · glass at the mooring');
      await p.waitForFunction(()=>document.querySelector('.salt-glass')?.textContent.includes('Amber glass saved'));
      assert((await read()).amber);
      await p.reload();await ready('quay');await use(p.locator('#journal'));
      await button('Find the last piece of glass');
      await button('East · glass at the mooring');
      await use(await choice('Pick up sea glass'));
     }else{
      await shot('glass');
      await button('East · glass at the mooring');
      await use(await choice('Pick up sea glass'));
      await p.waitForFunction(()=>document.querySelector('.salt-glass')?.textContent.includes('Sea glass saved'));
      await button('West · glass at the wall');
      await use(await choice('Pick up amber glass'));
     }
     await use(await choice('Return to Iona'));
     await choice('Help · Align one pane');
     const tiles=p.locator('.glass-panes button');
     const controls=await tiles.evaluateAll(list=>list.map(el=>{const b=el.getBoundingClientRect();return [b.width,b.height];}));
     assert.equal(controls.length,4);
     assert(controls.flat().every(n=>n>=44));
     await p.waitForTimeout(350);await shot('panes');
     assert.equal(await p.getByText('Fit above my bench').isVisible(),false);
     for(const [i,n] of [3,1,2,3].entries()){
      if(width===667)await button('Help · Align one pane');
      else for(let j=0;j<n;j++)if(width>=1000)await tiles.nth(i).press('Enter');else await use(tiles.nth(i));
     }
     await choice('Fit above my bench');await shot('joined');
     await button('Fit above my bench');
     await choice('See my workshop light');
     const fitted=await snapshot();
     assert(glassProgress(fitted.quest.awarded).made);
     assert.deepEqual(fitted.workshop.job,before.workshop.job);
     assert.deepEqual(fitted.workshop.inventory,before.workshop.inventory);
     await shot('glass-ready');
     await button('See my workshop light');await ready('workshop');
     await p.waitForFunction(()=>window.__pilot.metrics().visual.saltGlass&&window.__pilot.snapshot().nearby==='bench'&&!window.__pilot.snapshot().walking);
     await p.waitForTimeout(650);await shot('sunrise');
     await p.reload();await ready('workshop');
     await p.waitForFunction(()=>window.__pilot.metrics().visual.saltGlass);
     await p.waitForTimeout(500);await shot('reloaded');
     const final=await snapshot();
     assert.equal(final.workshop.revision,fitted.workshop.revision);
     assert.deepEqual(final.workshop.job,before.workshop.job);
     assert.deepEqual(final.workshop.inventory,before.workshop.inventory);
     console.log(width,'Two finds, sunrise, workshop, reload, same job and stock.');
     continue;
    }

    if(width===320){
     await button('View print · Three bells at dusk');
     await p.locator('[data-field-print-preview]').waitFor();
     await p.locator('[data-field-print-preview]').evaluate(image=>image.decode());
     await shot('print');
     await button('Walk home with the print');
     await use(p.locator('#stop-assisted-walk'));
     await p.waitForFunction(()=>!window.__pilot.snapshot().walking);
     assert.equal((await state()).room,'quay');
     await use(p.locator('#journal'));await p.locator('[data-tide-entry][open]').waitFor();
     await button('Walk to Signal beach');
    }else await button('See the light');
    await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-beach'&&!window.__pilot.snapshot().walking);
    await p.waitForTimeout(1850);assert.equal(await p.locator('dialog[open]').count(),0);await shot('lit');
    assert.equal(await p.locator('#quay-wave:visible').count(),0);
    await p.locator('#feedback').filter({hasText:'Wave appears when a friend joins you here.'}).waitFor();
    if(job){
     await use(p.locator('#interact'));
     await p.locator('[data-swim=up]').tap();
     await p.waitForTimeout(250);
     await p.locator('[data-swim=left]').tap();
     await p.locator('.lunch-break[data-done=true]').waitFor();
     await shot('lunch');
     await button('Back to the beach');
     assert.deepEqual((await snapshot()).workshop.job,job);
     await use(p.locator('#journal'));
     await p.locator('[data-tide-entry][open]').waitFor();
     await use(p.locator('[data-tide-entry]').getByRole('button',{name:'Walk to the work bench'}));
     await ready('workshop');
     await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench');
     await shot('back');
     assert.deepEqual((await snapshot()).workshop.job,job);
    }else if(fair){
     await showAtFair(browser,errors,p);
    }else if(width===320){
     await use(p.locator('#journal'));await p.locator('[data-tide-entry][open]').waitFor();
     await button('View print · Three bells at dusk');
     await button('Walk home with the print');
     await p.waitForFunction(()=>window.__pilot.snapshot().room==='neighborhood',null,{timeout:45000});
     await ready('neighborhood');
     await p.waitForTimeout(450);await shot('street');
     await ready('home');
     await p.locator('[data-town-focus=preview-keepsake-details]:focus').waitFor();
     const home=await snapshot();
     assert.equal(home.position.homePlotId,before.plot.id);
     assert.equal(await p.evaluate(()=>window.__pilot.metrics().visual.home.keepsakeTexture),null);
     await shot('brought-home');
     await button('Display for visitors');
     await p.waitForFunction(()=>window.__pilot.metrics().visual.home.keepsakeTexture==='home-quay-print');
     await p.reload();await ready('home');
     await p.waitForFunction(()=>window.__pilot.metrics().visual.home.keepsakeTexture==='home-quay-print');
     await shot('hung');
     await visitEarnedPrint(browser,errors,p);
    }else{
     await use(p.locator('#quay-steps'));await ready('mossbank');
     assert.deepEqual((await snapshot()).position,{room:'mossbank',position:QUAY_FORK});
    }
    console.log(width,(await state()).room,'three marks, supplies unchanged',job?.readyAt??(width===320?'walked home and hung the earned print':fair?'shown at the fair':'fork confirmed'));
   }catch(e){
    await shot('error');
    console.log(await state(),(await p.locator('body').innerText()).slice(0,550),errors);throw e;
   }finally{await p.close();}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
async function rehearsal(scene){
 const walks={
  fork:{names:['Sorrel'],room:'mossbank',hint:'Enter Bellwether Quay at the striped sign. Find three marks in any order.'},
  fair:{names:['Bayleaf','Fennel'],room:'mossbank',hint:'The fair is staged open. Earn the print with Bayleaf, then walk to the exhibits. Fennel can browse at the market.'},
  return:{names:['Teasel'],room:'mossbank',hint:'You have an empty house. Earn the print and choose Walk home with the print.'},
  town:{names:['Laurel'],room:'square',hint:'Open Places and search for coast. Stop to explore at any point.'},
  bench:{names:['Kestrel'],room:'workshop',hint:'Inspect the bench. Start another planter and choose a walk while you wait.'},
  friends:{names:pair.map(([name])=>name),room:'quay',hint:'Two separate windows. Meet on Signal beach. Wave with one resident and answer with the other.'},
  home:{names:house.map(([name])=>name),room:'home',hint:'A staged home and completed survey. As Petal, open the Bellwether Journal entry and display the print for Dune.'},
 };
 const check=scene==='check';
 if(!check&&!Object.hasOwn(walks,scene))throw Error('Unknown outing');
 // Keep launcher credentials out of browser subprocesses.
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('IH2_')&&!k.startsWith('PG')));
 const browser=await chromium.launch({channel,headless:check,env});
 try{
  for(const {names,room,hint} of check?Object.values(walks):[walks[scene]]){
   const pages=[];
   console.log(hint);
   for(const name of names){
    const start=name==='Fennel'?'square':room;
    const page=await browser.newPage({viewport:null});
    pages.push(page);
    await signIn(page,name);
    await page.waitForFunction(expected=>window.__pilot?.metrics().presentation?.presentedRoom===expected,start);
    if(check)assert.equal(await page.locator('#location').getAttribute('data-room'),start);
   }
   await pages[0].bringToFront();
   if(check){
    await Promise.all(pages.map(p=>p.close()));
    console.log('Ready · '+names.join(' and '));
   }else{
    console.log('Close all playtest windows to end this session. You can also press Control+C here.');
    await Promise.all(pages.map(p=>p.isClosed()?null:new Promise(resolve=>p.once('close',resolve))));
   }
  }
 }finally{await browser.close();}
}
try{
 if(process.argv.includes('--seed'))await seed();
 else if(process.argv[2]==='--play')await rehearsal(process.argv[3]);
 else await play();
}finally{await pool.end();}
