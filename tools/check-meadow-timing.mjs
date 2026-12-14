// Two fictional players on a fresh local combat rehearsal. Delay real
// browser requests without editing their contents, replies or clocks.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:4396',path=base+'/api/town/storm',dir='.local/meadow-timing';
const browser=await chromium.launch({channel:'chrome'});
const errors=[],posts=[];
const move=(p,m)=>p.locator('#meadow-fight [data-move='+m+']:enabled');
const detail=(p,text)=>p.locator('#meadow-fight .meadow-outcome').filter({hasText:text}).waitFor();
const shot=(p,name)=>p.screenshot({path:dir+'/'+name+'.png'});
async function enter(phone){
 const p=await browser.newPage({viewport:phone?{width:320,height:640}:{width:1280,height:800},hasTouch:phone,reducedMotion:'reduce'});
 p.setDefaultTimeout(14000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url()===path)posts.push(r.postDataJSON());});
 await p.goto(base+(phone?'/hart-peer':'/hart'));
 await move(p,'echo').waitFor();
 return p;
}
async function submit(p,m,status=200){
 const [response]=await Promise.all([p.waitForResponse(path),move(p,m).tap()]);
 assert.equal(response.status(),status);
 return response.json();
}
async function hold(p,m,during){
 const {promise,resolve}=Promise.withResolvers();
 await p.route(path,async route=>{await promise;await route.continue();},{times:1});
 const pending=submit(p,m,409);
 try{
  await detail(p,'Confirming move');
  assert.equal(await p.locator('#meadow-fight nav button:enabled').count(),0);
  await during();
 }finally{resolve();}
 return pending;
}
try{
 await mkdir(dir,{recursive:true});
 const [a,b]=await Promise.all([enter(false),enter(true)]);
 try{
  const clash=await hold(b,'echo',async()=>{
   const [reply]=await Promise.all([a.waitForResponse(path),a.keyboard.press('3')]);
   assert.equal(reply.status(),200);
  });
  assert.equal(clash.fight.echo,true);
  assert.equal(clash.fight.you,undefined);
  await detail(b,'Echo ready · Spark or Shelter +4');
  await shot(b,'echo');
  const spark=await submit(b,'spark');
  assert.equal(spark.fight.you.dealt,8);
  assert.equal(spark.fight.echo,false);
  await move(b,'spark').waitFor();
  assert.equal(await b.locator('#meadow-fight .vitality small').innerText(),'');
  const late=await hold(b,'spark',async()=>{
   await b.locator('.meadow-instruction').filter({hasText:'Lightning · dodge or Shelter'}).waitFor();
   await shot(b,'pending');
  });
  assert.equal(late.version,spark.version);
  assert.deepEqual(late.fight.you,spark.fight.you);
  await detail(b,'Late move · choose again');
  await shot(b,'late');
  const guard=await submit(b,'shelter');
  assert.equal(guard.fight.you.dealt,7);
  assert.equal(guard.fight.you.health,100);
  await detail(b,'Counter −7');
  await shot(b,'guard');
  assert.deepEqual(posts.map(p=>[p.beat,p.move]),[[0,'echo'],[0,'echo'],[0,'spark'],[1,'spark'],[2,'shelter']]);
  assert.deepEqual(errors,[]);
  console.log('Competing Echo casts, one release, late Spark, no replay and deliberate lightning Shelter passed');
 }catch(e){await shot(b,'failed');throw e;}
}finally{await browser.close();}
