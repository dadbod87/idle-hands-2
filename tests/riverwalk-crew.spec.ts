import {expect,test,type Page} from '@playwright/test';
import {CREW_CARD,RIVER_CREW_AWARD} from '../src/game/river-crew.ts';
import type {TownSnapshot} from '../src/ui/town-client.ts';
const view=(p:Page)=>p.evaluate(()=>(window as Window&{__pilot?:{town:()=>TownSnapshot}}).__pilot?.town());
test('Two residents raise opposite gauges and collect separate crew cards',async({browser,browserName},info)=>{
 test.setTimeout(75_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true,reducedMotion:'reduce'});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [upper,lower]=await Promise.all([desktop.newPage(),phone.newPage()]);
 const act=(p:Page,label:string)=>p.getByRole('button',{name:label,exact:true});
 const start=async(p:Page,name:string)=>{
  if(browserName==='chromium')await p.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
  const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
  await p.goto('http://127.0.0.1:'+port+'/?town=1&sky-study=1&phase=day&weather=clear');
  const events=p.waitForResponse(reply=>reply.url().includes('/api/town/events')&&reply.status()===200);
  await act(p,name).click();
  await events;
  await expect.poll(async()=>(await view(p))?.name).toBe(name);
 };
 try{
  await start(upper,'Upstream Rowan');
  await start(lower,'Downstream Fern');
  await expect(act(upper,'Inspect Upstream gauge')).toBeEnabled();
  await act(lower,'Inspect Downstream gauge').tap();
  await act(upper,'Inspect Upstream gauge').click();
  await act(upper,'Raise your reading flag').click();
  const pair=act(lower,'Take the paired reading');
  await expect(pair).toBeEnabled({timeout:12_000});
  await expect(lower.locator('.river-crew-panel')).toContainText('A reader is waiting at the upstream gauge');
  await expect(pair).toBeInViewport({ratio:1});
  await upper.screenshot({path:info.outputPath('desktop-upstream-reading.png')});
  await lower.screenshot({path:info.outputPath('phone-downstream-pair.png')});
  await act(upper,'Close panel').click();
  await upper.screenshot({path:info.outputPath('desktop-upstream-flag.png')});
  await pair.tap();
  await expect.poll(async()=>(await view(upper))?.riverCrew?.own).toBe('ready');
  await expect.poll(async()=>(await view(lower))?.riverCrew?.own).toBe('ready');
  await expect(upper.locator('#journal-ready-mark')).toHaveAttribute('data-kind','crew');
  await act(lower,'Stamp your Riverwalk crew card').tap();
  await expect(lower.locator('.river-crew-card')).toContainText(CREW_CARD.name);
  await act(upper,'Journal').click();
  await act(upper,'Walk to the Riverwalk gauge').click();
  await act(upper,'Stamp your Riverwalk crew card').click();
  await expect(upper.locator('.river-crew-card')).toContainText(CREW_CARD.name);
  expect((await view(upper))?.quest.awarded).toContain(RIVER_CREW_AWARD);
  expect((await view(lower))?.quest.awarded).toContain(RIVER_CREW_AWARD);
  await lower.screenshot({path:info.outputPath('phone-riverwalk-crew-card.png')});
 }finally{await Promise.all([desktop.close(),phone.close()]);}
});
