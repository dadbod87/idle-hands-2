import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {dodgeSteps} from '../src/art/meadow-steps.ts';
import {hartParts} from '../src/art/hart-contact.ts';
import {hartAnchor} from '../src/art/storm-weather.ts';
import {nearStorm} from '../src/game/stormhart.ts';

const base='http://127.0.0.1:4298',folder='.local/company-proof';
const headers={origin:base,'x-ih2-schema':TOWN_SCHEMA};
const password=process.env.IH2_TEST_PASSWORD;
assert(password&&new URL(process.env.IH2_DATABASE_URL).pathname==='/ih2_company_test');
const browser=await chromium.launch({channel:'chrome'}),errors=[];
const read=async p=>{
 const reply=await p.request.get(base+'/api/town/atlas',{headers});
 assert.equal(reply.status(),200);
 return reply.json();
};
async function enter(name,phone=false){
 const p=await browser.newPage({hasTouch:phone,viewport:phone?{width:390,height:840}:{width:1280,height:820},reducedMotion:phone?'reduce':'no-preference'});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  localStorage.setItem('ih2:field-controller:v1','1');
  window.huntButton=-1;
  Object.defineProperty(navigator,'getGamepads',{value:()=>[{
   index:0,mapping:'standard',connected:true,axes:[0,0],
   buttons:Array.from({length:16},(_,i)=>({pressed:i===window.huntButton,value:Number(i===window.huntButton)}))
  }]});
  const Stream=window.EventSource;
  window.EventSource=class extends Stream{
   constructor(...args){
    super(...args);
    this.addEventListener('stormhart',e=>window.storm=JSON.parse(e.data));
   }
  };
 });
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill(name);
 await p.locator('[name=password]').fill(password);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.locator('#world canvas').first().waitFor();
 await p.waitForFunction(()=>!!window.storm);
 await p.locator('#resident').click();
 const panel=p.locator('.ih2-storm');
 await panel.waitFor();
 const before=await read(p);
 // Exercise one authoritative correction on the returning phone. The
 // desktop peer completes the same trip without intercepting movement.
 const checkCorrection=phone&&process.argv.includes('--return')&&!nearStorm(before.location);
 let corrections=0;
 if(checkCorrection){
  await p.route('**/api/town/movement',async route=>{
   const body=route.request().postDataJSON();
   if(corrections||body.room!=='square'||body.position.x<43)return route.continue();
   corrections++;
   const {location}=await read(p);
   await route.fulfill({status:409,json:{message:'Corrected movement',position:location}});
  });
 }
 if(!nearStorm(before.location)){
  const denied=await p.request.post(base+'/api/town/storm',{headers,data:{hunt:1,beat:0,move:'spark'}});
  assert.equal(denied.status(),409);
  await panel.locator('summary').first().click();
  await panel.getByRole('button',{name:/Follow the thunder/}).click();
 }
 else await p.locator('#panel [aria-label="Close panel"]').click();
 await p.locator('#panel').waitFor({state:'hidden'});
 console.log(name,'at login',before.location, 'storm',before.storm.version);
 // The local HUD can enter the circle before the movement checkpoint.
 // After restart a resting hunt deliberately hides its move buttons.
 try{await p.locator('#meadow-fight').waitFor({timeout:nearStorm(before.location)?10000:90000});}
 catch(error){
  console.log(name,'waiting for HUD',(await read(p)).location);
  await p.screenshot({path:folder+'/arrival-failure-'+name+'.png'});
  throw error;
 }
 // Follow the thunder can carry a caster across the entire warning
 // between cast and reveal. Start both deliberate dodges at rest.
 await p.waitForFunction(()=>{
  const player=window.__pilot.snapshot();
  return !player.walking&&!player.locked;
 },null,{timeout:10000});
 let location=(await read(p)).location;
 for(let retry=0;retry<12&&!nearStorm(location);retry++){
  await p.waitForTimeout(300);
  location=(await read(p)).location;
 }
 assert(nearStorm(location),'The server must confirm meadow arrival');
 if(checkCorrection){
  assert.equal(corrections,1);
  console.log('Returning phone reached the meadow after one movement correction');
 }
 if(!process.argv.includes('--return'))await p.locator('#meadow-fight [data-move=spark]:enabled').waitFor();
 assert(await p.locator('#meadow-fight').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 return p;
}
async function move(p,skill){
 const action=p.locator('#meadow-fight').getByRole('button',{name:new RegExp('^'+skill)});
 const pending=p.waitForResponse(r=>r.url()===base+'/api/town/storm',{timeout:13000});
 await action.click({timeout:11000});
 const reply=await pending;
 assert.equal(reply.status(),200);
 return {view:await reply.json(),sent:reply.request().postDataJSON()};
}
async function padMove(p,move,button){
 await p.bringToFront();
 await p.waitForFunction(bit=>!!(window.__pilot.metrics().visual.hartTargets&bit),hartParts[move].bit,{timeout:11000});
 const pending=p.waitForResponse(r=>r.url()===base+'/api/town/storm',{timeout:3600});
 await p.evaluate(b=>{window.huntButton=b;},button);
 const reply=await pending.finally(()=>p.evaluate(()=>{window.huntButton=-1;}));
 const sent=reply.request().postDataJSON();
 assert.equal(reply.status(),200);assert.equal(sent.move,move);
 console.log('Emulated controller',button,move);
 return {view:await reply.json(),sent};
}
async function direct(p,move,phone){
 const part=hartParts[move];
 await p.waitForFunction(bit=>!!(window.__pilot.metrics().visual.hartTargets&bit),part.bit,{timeout:11000});
 if(move==='spark')await p.waitForFunction(()=>window.storm?.fight?.echo&&!(window.__pilot.metrics().visual.hartTargets&4));
 const origin=await p.evaluate(()=>window.__pilot.screenPoint(0,0));
 const root=hartAnchor(16-origin.y);
 const box=await p.locator('#world canvas').first().boundingBox();
 const x=box.x+origin.x-16+root.x+part.x,y=box.y+origin.y-16+root.y+part.y;
 assert(x>box.x&&x<box.x+box.width&&y>box.y&&y<box.y+box.height);
 await p.locator('.world-wrap').screenshot({path:folder+'/hart-'+move+'.png'});
 const pending=p.waitForResponse(r=>r.url()===base+'/api/town/storm',{timeout:3300});
 if(phone)await p.touchscreen.tap(x,y);
 else await p.mouse.click(x,y);
 const reply=await pending,sent=reply.request().postDataJSON();
 assert.equal(reply.status(),200);
 assert.equal(sent.move,move);
 if(move==='spark'){
  const before=await p.evaluate(()=>window.__pilot.snapshot().position);
  await p.touchscreen.tap(x,y);
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const after=await p.evaluate(()=>window.__pilot.snapshot());
  assert(!after.walking);assert.deepEqual(after.position,before);
 }
 console.log('Direct contact',move,phone?'touch':'mouse');
 return {view:await reply.json(),sent};
}
const archive=folder+'/storm-victory.json';
async function refuse(p,sent,expected){
 const result=await p.request.post(base+'/api/town/storm',{headers,data:sent});
 assert.equal(result.status(),409);
 const view=await result.json();
 assert.equal(view.version,expected.version);
 assert.equal(view.hunt,expected.hunt);
 assert.equal(view.restUntil,expected.restUntil);
 assert.deepEqual(view.record,expected.record);
 assert.deepEqual(view.fight,expected.fight);
}
try{
 await mkdir(folder,{recursive:true});
 const [a,b]=await Promise.all([enter('Hazel'),enter('Pippin',true)]);
 if(!process.argv.includes('--return')){
  assert.equal((await read(a)).storm.version,0);
  assert.equal(await a.evaluate(()=>window.__pilot.metrics().visual.hartTargets),0);
  const first=await move(a,'Echo');
  await b.waitForFunction(()=>window.storm?.fight?.echo);
  assert.equal(await b.evaluate(()=>window.__pilot.metrics().visual.hartTargets),0);
  const second=await move(b,'Spark');
  assert.equal(second.view.fight.hp,31);
  await a.waitForFunction(()=>window.storm?.version===2);
  const replay=await a.request.post(base+'/api/town/storm',{headers,data:first.sent});
  assert.equal(replay.status(),409);
  assert.equal((await replay.json()).version,2);
  await b.locator('.world-wrap').screenshot({path:folder+'/storm-phone.png'});
  // Move away from the last cast with actual steering and wait for the
  // server response before checking health. The second player uses touch.
  await a.waitForFunction(()=>document.querySelector('#meadow-fight output')?.textContent.includes('Step out'));
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-locked.png'});
  const mark=first.view.fight.you.mark;
  const key=mark.x>101?'ArrowLeft':'ArrowRight';
  await a.keyboard.down(key);
  try{
   await a.waitForFunction(()=>document.querySelector('#meadow-fight output')?.textContent.includes('Clear ·'),null,{timeout:3500});
  } finally {await a.keyboard.up(key);}
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-clear.png'});
  // Aim inside the thumb-sized target, short of the actual dodge radius.
  // The walk must finish outdoors before the server can credit the step.
  await b.waitForFunction(()=>document.querySelector('#meadow-fight')?.dataset.footing==='inside');
  const origin=second.view.fight.you.mark;
  const step=dodgeSteps(origin)[0];
  const at=await b.evaluate(({origin,step})=>window.__pilot.screenPoint(
    origin.x+(step.x-origin.x)*.65,origin.y+(step.y-origin.y)*.65),{origin,step});
  const box=await b.locator('#world canvas').first().boundingBox();
  await b.touchscreen.tap(box.x+at.x,box.y+at.y);
  await b.waitForFunction(()=>document.querySelector('#meadow-fight')?.dataset.footing==='clear',null,{timeout:3500});
  assert.equal(await b.locator('dialog[open]').count(),0);
  await b.locator('.world-wrap').screenshot({path:folder+'/storm-touch.png'});
  let finish;
  for(let beat=1;beat<=6;beat++){
   const surge=beat%3===2;
   const one=beat===1?await direct(a,'echo',false):beat===2?await padMove(a,'shelter',4):beat===3?await padMove(a,'echo',5):await move(a,surge?'Shelter':'Echo');
   if(beat===1){
    assert.equal(one.view.fight.you.evaded,true);
    assert.equal(one.view.fight.you.health,first.view.fight.you.health);
    assert.equal(one.view.fight.you.change,0);
    // Pippin has a legal move left this beat. A delayed beat-zero
    // request must not spend it, advance the mark or consume Echo.
    const waiting=(await read(b)).storm;
    assert.equal(waiting.fight.echo,true);
    await refuse(b,second.sent,waiting);
    console.log('Late Spark left the new beat and primed Echo intact');
   }
   if(!one.view.fight){finish={seat:0,sent:one.sent};break;}
   const two=beat===1?await direct(b,'spark',true):beat===2?await direct(b,'shelter',true):beat===3?await padMove(b,'spark',0):await move(b,surge?'Shelter':'Spark');
   if(beat===1){
    assert.equal(two.view.fight.you.evaded,true);
    assert.equal(two.view.fight.you.health,second.view.fight.you.health);
    console.log('Both keyboard and touch steps confirmed');
   }
   if(!two.view.fight){finish={seat:1,sent:two.sent};break;}
  }
  await Promise.all([a,b].map(p=>p.waitForFunction(()=>window.storm?.record?.wins===1)));
  assert.ok(finish);
  const views=await Promise.all([a,b].map(async p=>(await read(p)).storm));
  await writeFile(archive,JSON.stringify({finish,views})+'\n');
  for(const p of [a,b]){
   const hud=p.locator('#meadow-fight.resting');
   await hud.waitFor();
   assert.match(await hud.innerText(),/Storm calmed/);
   assert.match(await hud.innerText(),/shard.*saved/);
   assert.equal(await hud.locator('.vitality').isVisible(),false);
   assert.doesNotMatch(await hud.innerText(),/Antlers|Stun|Lightning|HP/);
  }
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-win.png'});
  await b.locator('.world-wrap').screenshot({path:folder+'/storm-win-phone.png'});
 }
 const {finish,views}=JSON.parse(await readFile(archive,'utf8'));
 await refuse([a,b][finish.seat],finish.sent,views[finish.seat]);
 for(const [index,p] of [a,b].entries()){
  const {storm}=await read(p);
  assert.deepEqual(storm.record,views[index].record);
  assert.equal(storm.version,views[index].version);
  assert.equal(storm.restUntil,views[index].restUntil);
  assert.equal(storm.record.wins,1);assert.equal(storm.record.shards,1);
  assert.equal(storm.fight,undefined);
  assert(!('records' in storm));
 }
 assert.deepEqual(errors,[]);
 console.log('Stormhart pair verified',process.argv.includes('--return')?'after host restart':'after victory');
}finally{
 // Close both residents' live event streams before shutting down Chrome.
 try{await Promise.all(browser.contexts().map(context=>context.close()));}
 finally{await browser.close();}
}
