import {test,expect,type Page} from '@playwright/test';
import {WAVE_COOLDOWN_MS} from '../src/game/town-wave.ts';

test.use({baseURL:process.env.IH2_CHAT_TEST_GAME_URL??'http://127.0.0.1:4208'});

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
// A new browser context still signs in as the same fictional resident.
// The server keeps the cooldown after a context closes. Only respect
// successful gestures at login, never retry or mask a rejection in a test.
const gestureReady=new Map<string,number>();
const login=async(page:Page,name:string,baseURL:string|undefined,touch=false)=>{
 const deadline=gestureReady.get(name)??0;
 if(deadline>performance.now())await expect.poll(()=>performance.now(),{
  timeout:WAVE_COOLDOWN_MS+1200,intervals:[100,250,500],
 }).toBeGreaterThanOrEqual(deadline);
 page.on('response',r=>{
  if(r.ok()&&r.request().method()==='POST'&&new URL(r.url()).pathname==='/api/town/wave')
   gestureReady.set(name,performance.now()+WAVE_COOLDOWN_MS);
 });
 // Both fictional residents stay subscribed while browser control alternates between contexts.
 await page.addInitScript(()=>{
  if(!sessionStorage.getItem('respect-browser-visibility'))
   Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});
 });
 await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
 await (touch?button(page,name).tap():button(page,name).click());
 await expect(button(page,'Chat')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
};
const bubble=async(page:Page,name:string)=>page.evaluate(id=>{
 const m=(window as any).__pilot?.metrics();
 return m?.visual?.nearbySpeech.find((entry:{id:string})=>entry.id===id)??null;
},name);
const journal=(page:Page)=>page.getByRole('list',{name:'Recent nearby messages'});

test('Nearby chat shows literal speech, one retried receipt and a journal after the bubble fades',async({browser,baseURL},info)=>{
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const nell=await desktop.newPage(),box=await mobile.newPage();
 const errors:string[]=[];
 try{
  for(const page of [nell,box])page.on('pageerror',error=>errors.push(error.message));
  await login(nell,'Nell',baseURL);
  await login(box,'Box',baseURL,true);
  for(const page of [nell,box])await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await button(nell,'Chat').click();
  const input=nell.getByRole('textbox',{name:'Say something nearby'});
  const reply='The clipboard formed a committee. <b>Probably.</b>';
  const feet=()=>nell.evaluate(()=>(window as any).__pilot.snapshot().position);
  const before=await feet();
  let attempts=0;
  await nell.route('**/api/town/chat',async route=>{
   if(route.request().method()==='POST'&&++attempts===1){const accepted=await route.fetch();expect(accepted.ok()).toBe(true);await route.abort();return;}
   await route.continue();
  });
  await nell.getByText('Quick phrases',{exact:true}).click();
  await button(nell,'Meet at the café').click();
  await expect(input).toHaveValue(/table for two and a radish/);
  expect(attempts).toBe(0);
  expect(await feet()).toEqual(before);
  await button(nell,'Undo addition').click();
  await nell.getByText('Quick phrases',{exact:true}).click();
  await button(nell,'Briar Hollow').click();
  await expect(input).toHaveValue(/owe the bear/);
  expect(attempts).toBe(0);
  await button(nell,'Undo addition').click();
  await expect(input).toHaveValue('');
  await nell.getByText('Quick phrases',{exact:true}).click();
  await button(nell,'Applaud').click();
  await expect(input).toHaveValue('*applauds with both idle hands*');
  expect(attempts).toBe(0);
  await input.fill('');
  await expect(button(nell,'Undo addition')).toBeHidden();
  await input.pressSequentially(reply);
  expect(await feet()).toEqual(before);
  await input.press('Enter');
  await expect(journal(nell)).toContainText(reply);
  await expect.poll(()=>attempts).toBe(2);
  await expect(journal(nell).locator('b')).toHaveCount(0);
  await expect(journal(nell).locator('time')).toHaveCount(1);
  await expect.poll(()=>bubble(box,'nearby-nell')).not.toBe(null);
  await expect(button(box,'Chat')).toHaveAttribute('data-unread','1');
  await expect(button(nell,'Chat')).not.toHaveAttribute('data-unread',/.+/);
  const inside=await box.evaluate(()=>{
   const visual=(window as any).__pilot.metrics().visual;
   const b=visual.nearbySpeech[0].bounds,w=visual.camera.worldView;
   return b.left>=w.x&&b.right<=w.x+w.width&&b.top>=w.y&&b.bottom<=w.y+w.height;
  });
  expect(inside).toBe(true);
  await box.screenshot({path:info.outputPath('phone-nearby-speech.png')});
  await nell.getByText('Find a message',{exact:true}).click();
  await nell.getByLabel('Search messages from').selectOption('mine');
  await expect(journal(nell).locator('[data-found]')).toContainText(reply);
  await button(nell,'Close panel').click();
  await expect(button(nell,'Chat')).toBeFocused();
  await expect.poll(()=>bubble(box,'nearby-nell'),{timeout:11000}).toBe(null);
  await button(box,'Journal').tap();
  await expect(box.locator('.journal-activities').getByRole('button',{name:'Nearby chat',exact:true})).toBeVisible();
  await expect(box.locator('.journal-activities').getByRole('button',{name:'Check supply favors',exact:true})).toBeVisible();
  await button(box,'Nearby chat').tap();
  await expect(journal(box)).toContainText(reply);
  await expect(journal(box).locator('time')).toHaveCount(1);
  await expect(box.getByLabel('Hide speech bubbles')).toBeVisible();
  await box.screenshot({path:info.outputPath('phone-nearby-journal.png')});
  const draft=box.getByRole('textbox',{name:'Say something nearby'});
  await draft.fill('Tea?');
  await box.getByText('Quick phrases',{exact:true}).tap();
  await button(box,'Address Nell').tap();
  await expect(draft).toHaveValue('Nell, Tea?');
  await expect(journal(box).locator('time')).toHaveCount(1);
  await box.getByText('Find a message',{exact:true}).tap();
  const find=box.getByRole('searchbox',{name:'Find in recent chat'});
  const scope=box.getByLabel('Search messages from');
  await scope.selectOption('mine');
  await expect(box.locator('.chat-find span')).toHaveText('No matches in recent chat.');
  await scope.selectOption('others');
  await expect(journal(box).locator('[data-found]')).toContainText(reply);
  await scope.selectOption({label:'Nell'});
  await expect(journal(box).locator('[data-found]')).toContainText(reply);
  await find.fill('NELL');
  await find.press('Enter');
  await expect(journal(box).locator('[data-found]')).toContainText(reply);
  await expect(draft).toHaveValue('Nell, Tea?');
  await draft.fill('');
  await box.getByText('Mute nearby speakers',{exact:true}).tap();
  const speaker=box.getByLabel('Recent speaker',{exact:true});
  await speaker.selectOption('nearby-nell');
  const mute=button(box,'Mute speaker');
  await mute.scrollIntoViewIfNeeded();
  await expect(mute).toBeInViewport({ratio:1});
  await mute.tap();
  await expect(box.locator('.chat-find span')).toHaveText('No matches in recent chat.');
  await expect(scope.locator('optgroup option')).toHaveCount(0);
  await expect(scope).toHaveValue('all');
  await expect(journal(box)).toContainText('Messages from muted speakers are hidden.');
  await expect(journal(box)).not.toContainText(reply);
  await box.screenshot({path:info.outputPath('phone-muted-speaker.png')});
  await button(box,'Close panel').tap();
  await button(nell,'Chat').click();
  await input.fill('This also stays hidden for Box.');
  await input.press('Enter');
  await expect(journal(nell)).toContainText('This also stays hidden for Box.');
  expect(await bubble(box,'nearby-nell')).toBe(null);
  await button(nell,'Wave hello').click();
  await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.waving)).toBe(true);
  // Observe the full gesture while this speaker is muted, including expiry.
  await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.waving)).toBe(false);
  await expect(button(box,'Wave back')).toHaveCount(0);
  await expect(box.locator('.town-wave-announcement')).toBeEmpty();
  await box.bringToFront();
  await box.evaluate(()=>{
   sessionStorage.setItem('respect-browser-visibility','true');
   Reflect.deleteProperty(document,'hidden');
  });
  await box.reload();
  await button(box,'Chat').tap();
  await expect(button(box,'Chat')).not.toHaveAttribute('data-unread',/.+/);
  await expect(journal(box)).not.toContainText(reply);
  await box.getByText('Mute nearby speakers',{exact:true}).tap();
  await speaker.selectOption('nearby-nell');
  await button(box,'Unmute speaker').tap();
  await expect(journal(box)).toContainText(reply);
  await expect(journal(box)).toContainText('This also stays hidden for Box.');
  expect(errors).toEqual([]);
 }finally{await desktop.close();await mobile.close();}
});

test('Another room sees no earlier message, and the enlarged short composer stays inside its panel',async({browser,baseURL},info)=>{
 const context=await browser.newContext({viewport:{width:844,height:390}});
 const sender=await context.newPage();
 const awayContext=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const away=await awayContext.newPage();
 try{
  await login(sender,'Nell',baseURL);
  await login(away,'Fern',baseURL,true);
  await sender.evaluate(()=>document.documentElement.style.fontSize='200%');
  await button(sender,'Chat').click();
  const composer=sender.getByRole('textbox');
  await composer.scrollIntoViewIfNeeded();
  await composer.focus();
  const header=await sender.locator('#panel .dialog-head').boundingBox();
  const input=await composer.boundingBox();
  expect(input?.y).toBeGreaterThanOrEqual((header?.y??0)+(header?.height??0));
  await composer.fill('This joke is staying in the square.');
  await button(sender,'Send').scrollIntoViewIfNeeded();
  await expect(button(sender,'Send')).toBeInViewport({ratio:1});
  expect(await sender.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await sender.screenshot({path:info.outputPath('short-nearby-composer.png')});
  await button(sender,'Send').click();
  await expect(journal(sender)).toContainText('This joke is staying in the square.');
  const activity=button(sender,'Activity journal');
  await activity.scrollIntoViewIfNeeded();
  await expect(activity).toBeInViewport({ratio:1});
  await button(away,'Chat').tap();
  await expect(journal(away)).toContainText('No nearby messages yet.');
  await expect(button(away,'Send')).toBeDisabled();
  expect(await bubble(away,'nearby-nell')).toBe(null);
 }finally{await context.close();await awayContext.close();}
});

test('Wave hello keeps an unsent draft private and reaches the other resident',async({browser,baseURL},info)=>{
 const desktop=await browser.newContext({viewport:{width:1280,height:800}});
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 try{
  const nell=await desktop.newPage(),box=await phone.newPage();
  await login(nell,'Nell',baseURL);
  await login(box,'Box',baseURL,true);
  const draft='The radish is under oath.';
  const field=box.getByRole('textbox',{name:'Say something nearby'});
  const posts:string[]=[];
  box.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/town/chat'))posts.push(r.url());});
  await button(box,'Chat').tap();
  await field.fill(draft);
  const wave=button(box,'Wave hello');
  const answers:string[]=[];
  nell.on('request',r=>{if(r.method()==='POST'&&/\/api\/town\/(chat|wave)$/.test(r.url()))answers.push(new URL(r.url()).pathname);});
  await nell.setViewportSize({width:320,height:640});
  const fieldHeight=await nell.locator('.world-wrap').evaluate(e=>e.clientHeight);
  await wave.tap();
  await expect(box.getByRole('dialog')).toBeHidden();
  await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.peerWaves)).toContain('nearby-box');
  await expect(nell.locator('.town-wave-announcement')).toHaveText('Box waves hello.');
  await expect(button(nell,'Wave back')).toBeVisible();
  expect(await nell.locator('.world-wrap').evaluate(e=>e.clientHeight)).toBe(fieldHeight);
  await nell.setViewportSize({width:1280,height:800});
  const heldFrame=()=>box.evaluate(()=>(window as any).__pilot.metrics().visual.waveFrame);
  const peerFrame=()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.peerWaveFrames[0]??-1);
  await expect.poll(heldFrame).toBeGreaterThan(0);
  const held=await heldFrame();
  await expect.poll(peerFrame).toBeGreaterThan(10);
  const first=await peerFrame();
  await expect.poll(peerFrame).toBeGreaterThan(first);
  expect(await heldFrame()).toBe(held);
  await Promise.all([
   nell.screenshot({path:info.outputPath('wave-by-the-square.png')}),
   box.screenshot({path:info.outputPath('wave-reduced.png')}),
  ]);
  await button(box,'Chat').tap();
  await expect(field).toHaveValue(draft);
  await wave.tap();
  await expect(box.locator('.chat-status')).toHaveText('Give your waving arm a moment.');
  await expect(field).toHaveValue(draft);
  await expect(wave).toBeEnabled();
  const reply=button(nell,'Wave back');
  await expect(reply).toBeVisible();
  for(const size of [{width:320,height:640},{width:844,height:390}]){
   await nell.setViewportSize(size);
   await expect(reply).toBeInViewport();
   const bounds=(await reply.boundingBox())!;
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   const journal=(await nell.locator('#journal').boundingBox())!;
   expect(bounds.y+bounds.height<=journal.y||bounds.x+bounds.width<=journal.x).toBe(true);
   await nell.screenshot({path:info.outputPath('reply-'+size.width+'.png')});
  }
  await button(box,'Close panel').tap();
  await reply.focus();
  await nell.keyboard.press('Enter');
  await expect(reply).toBeHidden();
  await expect(box.locator('.town-wave-announcement')).toHaveText('Nell waves hello.');
  await expect(button(box,'Wave back')).toBeHidden();
  await box.screenshot({path:info.outputPath('two-waves.png')});
  await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.waveFrame)).toBeGreaterThanOrEqual(0);
  await expect.poll(heldFrame).toBe(-1);
  await expect.poll(peerFrame).toBe(-1);
  await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.waveFrame)).toBe(-1);
  expect(answers).toEqual(['/api/town/wave']);
  expect(posts).toEqual([]);
 }finally{await phone.close();await desktop.close();}
});

test('Cheer and salute perform on both screens without sending a chat draft',async({browser,baseURL},info)=>{
 const desktop=await browser.newContext({viewport:{width:1120,height:800}});
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 try{
  const nell=await desktop.newPage(),box=await phone.newPage();
  const errors:string[]=[],requests:unknown[]=[];
  for(const page of [nell,box]){
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{
    if(r.method()==='POST'&&/\/api\/town\/(chat|wave)$/.test(r.url()))requests.push(r.postDataJSON());
   });
  }
  await login(nell,'Nell',baseURL);await login(box,'Box',baseURL,true);
  await button(box,'Chat').tap();
  const draft=box.getByRole('textbox',{name:'Say something nearby'});
  await draft.fill('Practice only, no applause.');
  await expect(button(box,'Cheer')).toBeEnabled();
  expect(await box.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await box.screenshot({path:info.outputPath('gestures.png')});
  await button(box,'Cheer').tap();
  await expect(nell.locator('.town-wave-announcement')).toHaveText('Box cheers.');
  await expect(button(nell,'Wave back')).toHaveCount(0);
  const peer=(page:Page)=>page.evaluate(()=>(window as any).__pilot.metrics().visual.peerWaveFrames[0]??-1);
  const local=(page:Page)=>page.evaluate(()=>(window as any).__pilot.metrics().visual.waveFrame);
  await expect.poll(()=>peer(nell)).toBeGreaterThan(0);
  const first=await peer(nell),still=await local(box);
  expect(still).toBeGreaterThan(0);
  await expect.poll(()=>peer(nell)).toBeGreaterThan(first);
  expect(await local(box)).toBe(still);
  await box.screenshot({path:info.outputPath('cheer.png')});
  await button(nell,'Chat').click();
  const salute=nell.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/api/town/wave');
  await button(nell,'Salute').click();
  expect((await salute).status()).toBe(200);
  await expect(box.locator('.town-wave-announcement')).toHaveText('Nell salutes.');
  await expect.poll(()=>local(nell)).toBeGreaterThan(13);
  await expect.poll(()=>peer(box)).toBe(still);
  await nell.screenshot({path:info.outputPath('salute.png')});
  await box.screenshot({path:info.outputPath('salute-phone.png')});
  await expect.poll(()=>peer(box)).toBe(-1);
  await expect.poll(()=>local(nell)).toBe(-1);
  await button(box,'Chat').tap();
  await expect(draft).toHaveValue('Practice only, no applause.');
  expect(requests).toEqual([{gesture:'cheer'},{gesture:'salute'}]);
  expect(errors).toEqual([]);
 }finally{await phone.close();await desktop.close();}
});

test('Gesture picker remembers one resident’s favorite and requires a fresh controller press',async({browser,baseURL},info)=>{
 const box=await browser.newPage({viewport:{width:320,height:640},hasTouch:true});
 const nell=await browser.newPage({viewport:{width:1120,height:800}});
 const posted:string[]=[],errors:string[]=[];
 try{
  box.on('request',r=>{
   if(r.method()==='POST'&&/\/api\/town\/(chat|wave)$/.test(r.url()))posted.push(r.postData()??'');
  });
  box.on('pageerror',e=>errors.push(e.message));
  await login(nell,'Nell',baseURL);
  await login(box,'Box',baseURL,true);
  await box.bringToFront();
  const picker=box.locator('.gesture-picker');
  const action=(name:string)=>picker.getByRole('button',{name,exact:true});
  await button(box,'Chat').tap();
  const draft=box.getByRole('textbox',{name:'Say something nearby'});
  await draft.fill('Do not send this.');
  await draft.press('g');
  await expect(picker).toBeHidden();
  await button(box,'Gestures · G').tap();
  await action('Favorite Cheer').tap();
  await expect(action('Favorite Cheer')).toHaveAttribute('aria-pressed','true');
  await box.screenshot({path:info.outputPath('picker-touch.png')});
  await box.keyboard.press('Escape');
  await box.keyboard.press('g');
  await expect(action('Cheer')).toBeFocused();
  await box.keyboard.press('ArrowRight');
  await expect(action('Salute')).toBeFocused();
  await box.keyboard.press('Escape');
  // Simulated standard pad. Wait for actual polls, not wall-clock delays.
  await box.evaluate(()=>{
   const w=window as any;
   w.held=0;w.polled=0;
   Object.defineProperty(navigator,'getGamepads',{value:()=>{
    w.polled++;
    return [{index:0,connected:true,mapping:'standard',buttons:Array.from({length:17},(_,i)=>({pressed:i===w.held}))}];
   }});
   window.dispatchEvent(new Event('gamepadconnected'));
  });
  const hold=async(index:number)=>{
   await box.evaluate(value=>{(window as any).held=value;(window as any).polled=0;},index);
   await box.waitForFunction(()=>(window as any).polled>=2);
  };
  const press=async(index:number)=>{await hold(index);await hold(-1);};
  await hold(0);
  await expect(picker).toBeHidden();
  await press(3);
  await expect(action('Cheer')).toBeFocused();
  await press(15);
  await expect(action('Salute')).toBeFocused();
  await press(2);
  await expect(action('Favorite Salute')).toHaveAttribute('aria-pressed','true');
  await press(1);
  await expect(picker).toBeHidden();
  await press(3);
  await expect(action('Salute')).toBeFocused();
  await box.setViewportSize({width:844,height:390});
  await box.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect(action('Salute')).toBeInViewport();
  expect(await box.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await box.screenshot({path:info.outputPath('picker-short.png')});
  expect(posted).toEqual([]);
  await hold(0);
  await expect(box.getByRole('dialog')).toBeHidden();
  await expect(nell.locator('.town-wave-announcement')).toHaveText('Box salutes.');
  await hold(-1);
  await button(box,'Chat').tap();
  await expect(draft).toHaveValue('Do not send this.g');
  expect(posted).toEqual(['{"gesture":"salute"}']);
  expect(errors).toEqual([]);
 }finally{await box.close();await nell.close();}
});

test('Tea, shrug and directions reach a reduced-motion neighbor through the picker',async({browser,baseURL},info)=>{
 const nell=await browser.newPage({viewport:{width:1120,height:800}});
 const box=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 try{
  await login(nell,'Nell',baseURL);
  await login(box,'Box',baseURL,true);
  const frame=()=>box.evaluate(()=>(window as any).__pilot.metrics().visual.peerWaveFrames[0]??-1);
  for(const [label,spoken,slug] of [
   ['Raise tea','raises a cup of tea','toast'],
   ['Shrug','shrugs','shrug'],
   ['Point left','points left','point'],
  ]){
   await button(nell,'Chat').click();
   await expect(button(nell,label)).toBeEnabled({timeout:10_000});
   await button(nell,'Gestures · G').click();
   if(slug==='toast')await nell.screenshot({path:info.outputPath('six-gestures.png')});
   await expect(button(nell,label)).toBeEnabled({timeout:10_000});
   await button(nell,label).click();
   await expect(box.locator('.town-wave-announcement')).toHaveText('Nell '+spoken+'.');
   await expect.poll(frame).toBeGreaterThan(0);
   const held=await frame();
   await expect.poll(()=>nell.evaluate(()=>(window as any).__pilot.metrics().visual.waveFrame)).toBeGreaterThan(14);
   await nell.screenshot({path:info.outputPath(slug+'.png')});
   expect(await frame()).toBe(held);
   await expect.poll(frame).toBe(-1);
  }
 }finally{await nell.close();await box.close();}
});
