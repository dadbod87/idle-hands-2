import{test,expect,type Page}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';
const out='test-results/browser';mkdirSync(out,{recursive:true});
const feet=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
const held=(p:Page)=>p.evaluate(()=>{const s=(window as any).__pilot.workshop();return{inventory:s.inventory,owned:s.owned,placements:s.placements,job:s.job,garden:s.garden};});
async function layout(p:Page){await p.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));return p.evaluate(()=>{const rect=(e:Element)=>{const r=e.getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,clientX:r.x,clientY:r.y,width:r.width,height:r.height};};return{world:rect(document.querySelector('.world-wrap')!),controls:[...document.querySelectorAll<HTMLButtonElement>('.game-controls button')].filter(button=>!button.closest('[hidden]')).map(e=>({id:e.id,text:e.textContent,aria:e.getAttribute('aria-label'),disabled:e.disabled,rect:rect(e)})),zoom:(window as any).__pilot.metrics().visual.camera.zoom,scrollX,scrollY};});}
async function garden(p:Page,text:number){await p.goto('/?sky-study=1&phase=day&weather=clear');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await p.evaluate(n=>document.documentElement.style.fontSize=n+'%',text);await p.locator('#journal').click();await p.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await p.getByRole('button',{name:'Walk to the beds',exact:true}).click();await expect(p.locator('#panel-title')).toHaveText('Your rented allotment',{timeout:process.env.CI?40000:20000});await p.getByRole('button',{name:'Close panel',exact:true}).click();await expect(p.locator('#interact')).toHaveText('Inspect');}
async function steer(p:Page,key:string,label:string){await p.locator('canvas').focus();await p.keyboard.down(key);try{await expect(p.locator('#interact')).toHaveText(label);}finally{await p.keyboard.up(key);}await expect.poll(async()=>(await feet(p)).walking).toBe(false);}
async function observeContextHud(page: Page) {
 return page.evaluateHandle(() => {
  const location = document.querySelector('#location')!;
  const sky = location.querySelector('#town-sky')!;
  const hint = location.querySelector('span')!;
  const interact = document.querySelector<HTMLButtonElement>('#interact')!;
  const disabled = Object.getOwnPropertyDescriptor(HTMLButtonElement.prototype, 'disabled')!;
  let writes = 0;
  let redundantWrites = 0;
  Object.defineProperty(interact, 'disabled', {
   configurable: true,
   get() { return disabled.get!.call(this); },
   set(value: boolean) {
    writes++;
    if (disabled.get!.call(this) === value) redundantWrites++;
    disabled.set!.call(this, value);
   },
  });
  return () => ({
   writes,
   redundantWrites,
   sameSky: location.querySelector('#town-sky') === sky,
   sameHint: location.querySelector('span') === hint,
   skyLabel: sky.textContent,
   frames: (window as any).__pilot.metrics().presentation.renderedFrames as number,
  });
 });
}
function stable(a:any,b:any){expect(b.world.height).toBeCloseTo(a.world.height,1);expect(b.zoom).toBeCloseTo(a.zoom,6);expect(b.controls.map((c:any)=>c.id)).toEqual(a.controls.map((c:any)=>c.id));for(const x of a.controls){const y=b.controls.find((c:any)=>c.id===x.id);for(const field of['x','y','width','height'])expect(Math.abs(y.rect[field]-x.rect[field]),x.id+' '+field).toBeLessThan(.6);}}
async function wholeWords(page:Page){
 const result=await page.evaluate(()=>{
  const errors:string[]=[];
  for(const button of document.querySelectorAll<HTMLElement>('.game-controls button')){
   if(button.closest('[hidden]'))continue;
   const bounds=button.getBoundingClientRect();
   if(bounds.height<44||bounds.width<44||bounds.x<-.5||bounds.right>innerWidth+.5)
    errors.push((button.id||button.getAttribute('aria-label'))+' target');
   const tree=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
   while(tree.nextNode()){
    const node=tree.currentNode,parent=node.parentElement;
    if(parent&&getComputedStyle(parent).display==='none')continue;
    const value=node.textContent??'';
    for(const match of value.matchAll(/\S+/g)){
     const range=document.createRange();
     range.setStart(node,match.index!);
     range.setEnd(node,match.index!+match[0].length);
     const rects=[...range.getClientRects()];
     if(rects.length!==1||rects.some(rect=>rect.left<bounds.left-1||rect.right>bounds.right+1))
      errors.push(button.id+' split/overflow '+match[0]);
    }
   }
  }
  if(document.documentElement.scrollWidth>innerWidth)errors.push('document overflow');
  return errors;
 });
 expect(result).toEqual([]);
}
for(const group of[{name:'ordinary',shapes:[{name:'phone320',width:320,height:640,text:100},{name:'phone360',width:360,height:640,text:100},{name:'phone390',width:390,height:844,text:100},{name:'desktop',width:1440,height:900,text:100}]},{name:'enlarged',shapes:[{name:'phone320200',width:320,height:640,text:200},{name:'phone360200',width:360,height:640,text:200},{name:'short200',width:844,height:390,text:200}]},{name:'landscape and medium desktop',shapes:[{name:'short',width:844,height:390,text:100},{name:'medium',width:900,height:700,text:100}]}])test('stable toolbar '+group.name+': native nearby states keep control positions, world space, whole labels and menu actions',async({browser})=>{
 const records=[];
 for(const shape of group.shapes){const c=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.width<650}),p=await c.newPage(),errors:string[]=[],api:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url());});
  try{await garden(p,shape.text);
   const observe = await observeContextHud(p);
   const initial = await held(p), inspect = await layout(p);
   const start = await observe.evaluate(read => read());
await wholeWords(p);await steer(p,'ArrowDown','Enter square');const enter=await layout(p);await steer(p,'ArrowRight','Nothing nearby');const none=await layout(p);
   const end = await observe.evaluate(read => read());
   writeFileSync(out+'/toolbar-'+shape.name+'-hud.json',JSON.stringify({shape,start,end},null,2)+'\n');
   expect(end.frames).toBeGreaterThan(start.frames);
   expect(end.writes).toBeGreaterThan(start.writes);
   expect(end.redundantWrites).toBe(start.redundantWrites);
   expect(end.sameSky).toBe(true);
   expect(end.sameHint).toBe(true);
   expect(end.skyLabel).toBe(start.skyLabel);
   await observe.dispose();
   writeFileSync(out+'/toolbar-'+shape.name+'-states.json',JSON.stringify({classification:'Actual fresh local game/native Journal route and keyboard movement; cosmetic day/clear/root text only. No position, stock, clock or API injection.',shape,inspect,enter,none},null,2)+'\n');stable(inspect,enter);stable(inspect,none);await wholeWords(p);await expect(p.locator('#interact')).toBeDisabled();await expect(p.locator('#interact')).toHaveAccessibleName('Nothing nearby');await p.screenshot({path:out+'/toolbar-'+shape.name+'-away.png'});
   const pressAt=async(id:string)=>{await p.locator('.game-controls').scrollIntoViewIfNeeded();const b=inspect.controls.find((x:any)=>x.id===id)!.rect,scroll=await p.evaluate(()=>({x:scrollX,y:scrollY}));if(shape.width<650)await p.touchscreen.tap(b.x-scroll.x+b.width/2,b.y-scroll.y+b.height/2);else await p.mouse.click(b.x-scroll.x+b.width/2,b.y-scroll.y+b.height/2);await expect(p.getByRole('dialog')).toBeVisible();};
   await pressAt('bag');await expect(p.locator('#panel-title')).toContainText(/bag/i);await p.getByRole('button',{name:'Close panel',exact:true}).click();await pressAt('journal');await expect(p.locator('#panel-title')).toContainText(/journal/i);await p.getByRole('button',{name:'Close panel',exact:true}).click();await p.locator('#places').focus();await p.keyboard.press('Enter');await expect(p.getByRole('dialog')).toBeVisible();await expect(p.locator('#panel-title')).toContainText(/places/i);await p.getByRole('button',{name:'Close panel',exact:true}).click();await expect(p.locator('canvas')).toBeFocused();
   const beforeNotes=await feet(p),beforeLayout=await layout(p);await p.evaluate(()=>{document.querySelector('#feedback')!.textContent='Layout fixture: long field notes. '+('Readable status details remain available. '.repeat(35))+'Final readable note.';});await p.locator('#feedback').focus();await p.keyboard.press('End');await expect.poll(()=>p.locator('#feedback').evaluate(e=>e.scrollTop)).toBeGreaterThan(0);await p.keyboard.press('ArrowDown');expect((await feet(p)).position).toEqual(beforeNotes.position);expect(await p.locator('#feedback').textContent()).toContain('Final readable note.');expect((await layout(p)).world.height).toBeCloseTo(beforeLayout.world.height,1);expect(await held(p)).toEqual(initial);expect(errors).toEqual([]);expect(api).toEqual([]);records.push({shape,inspect,enter,none,errors,api});
  }finally{await c.close();}
 }
 writeFileSync(out+'/toolbar-'+group.name+'-proof.json',JSON.stringify({classification:'Native local game controls; document positions compared across states and deliberate enlarged-short page scroll. Controls scrolled into view before tapping original coordinates. Cosmetic sky/text fixtures only; final overflow test supplies a declared long feedback-text fixture, not game/server data. No real-player or physical-device claim.',records},null,2)+'\n');
});
