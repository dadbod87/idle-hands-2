import {carpentryDirectory} from '../art/joinery.ts';
import {workshopRank} from '../game/workshop-trades.ts';
import {CLERK_CAP} from '../game/earned-headwear.ts';
import type {GardenState} from '../game/live-garden.ts';
import type {GardenState as LegacyGardenState} from '../game/garden.ts';
const easelGoal=(s:CarpentryState,g:GardenState)=>legacyEaselGoal(s,g as unknown as LegacyGardenState);
import {CARPENTRY_RULES,PINE_STATIONS,settleCarpentry,easelGoal as legacyEaselGoal,type CarpentryAction,type CarpentryState,type NoticeboardState} from '../game/carpentry.ts';
import {nextPineStep,easelRecipe,easelWork,carpentryConfirmation} from '../game/carpentry-view.ts';
import {WorkshopUI,duration} from './workshop.ts';
import './carpentry.css';
type CarpentryHost={open:(title:string)=>void;body:HTMLElement;feedback:(text:string)=>void;changed:()=>void;owner:()=>string;shared:boolean;publicState:()=>NoticeboardState|undefined;canUse:(action:CarpentryAction)=>boolean;go:(room:'square'|'garden'|'workshop',stop:string)=>void;accepted:(action:CarpentryAction)=>void};
type View={state:CarpentryState;now:number;clockOk:boolean};
export class CarpentryUI{
 private active:(()=>void)|null=null;private busy=false;private status:HTMLElement|null=null;private owner='';private selected:CarpentryAction|null=null;private epoch=0;private reviewed=false;private claimed=false;private retryAction:CarpentryAction|null=null;
 get isSaving(){return this.busy||this.workshop.gardenSaveStatus().canRetry;}
 constructor(private host:CarpentryHost,private workshop:WorkshopUI){const timer=window.setInterval(()=>{if(!document.hidden)this.refresh();},1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.refresh();});const header=this.host.body.closest('dialog')?.querySelector('.dialog-head'),observer=new ResizeObserver(()=>{const quote=this.host.body.querySelector<HTMLElement>('[data-carpentry-quote]');if(quote&&document.activeElement===quote)this.alignQuote(quote);else{const bag=this.host.body.querySelector<HTMLElement>('[data-pine-bag]');if(bag&&document.activeElement===bag)this.keepVisible(bag);}});if(header)observer.observe(header);window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);observer.disconnect();}});}
 // The global request can still be retried after closing, but a new panel
 // must not label a later garden retry as this panel’s collection.
 closed(){this.epoch++;this.active=null;this.status=null;this.selected=null;this.retryAction=null;}
 refresh(){if(this.active)this.active();}
 private el<K extends keyof HTMLElementTagNameMap>(tag:K,text='',className=''){const e=document.createElement(tag);e.textContent=text;if(className)e.className=className;return e;}
 private image(key:string){const e=this.el('img');e.src='/art/'+carpentryDirectory(key)+'/'+key+'.svg';e.alt='';e.width=72;e.height=88;return e;}
 private button(label:string,fn:()=>void,id?:string){const b=this.el('button',label,'destination');b.type='button';b.onclick=fn;if(id)b.dataset.carpentryAction=id;return b;}
 private view():View{const raw=this.workshop.state.carpentry,now=this.workshop.gardenClock();return{state:settleCarpentry(raw,Math.max(now,raw.observedAt)),now:Math.max(now,raw.observedAt),clockOk:now>=raw.observedAt&&now>=this.workshop.state.garden.observedAt};}
 private blocked(a:CarpentryAction){const save=this.workshop.gardenSaveStatus();return this.owner!==this.host.owner()||this.busy||save.busy||save.canRetry||save.readOnly||!this.view().clockOk||!this.host.canUse(a);}
 private begin(title:string,key:string,description:string){this.host.open(title);this.epoch++;this.reviewed=false;this.claimed=false;this.selected=null;this.owner=this.host.owner();this.host.body.classList.add('carpentry-panel');const lead=this.el('div','','carpentry-lead'),text=this.el('div');text.append(this.el('p',description));lead.append(this.image(key),text);this.host.body.append(lead);this.status=this.el('p','No changes yet · previews are free.','carpentry-status');this.status.setAttribute('role','status');this.status.setAttribute('aria-live','polite');this.status.tabIndex=0;this.host.body.append(this.status);return this.host.body;}
 private async perform(a:CarpentryAction){
  if(this.blocked(a))return;this.retryAction=a;const epoch=this.epoch,owner=this.owner,anchor=document.activeElement;let ok=false;this.busy=true;if(this.status)this.status.textContent='Saving this change…';this.refresh();this.host.changed();
  try{const r=await this.workshop.runCarpentry(a);ok=r.ok;this.host.feedback(r.message);if(epoch===this.epoch&&owner===this.host.owner()){if(this.status)this.status.textContent=r.message;if(r.ok){this.selected=null;if(a.action==='claim-easel')this.claimed=true;}}if(r.ok){this.retryAction=null;if(owner===this.host.owner())this.host.accepted(a);}else if(!this.workshop.gardenSaveStatus().canRetry)this.retryAction=null;}
  finally{this.busy=false;this.host.changed();this.refresh();if(ok&&epoch===this.epoch&&owner===this.host.owner())this.revealResult(a,anchor);}
 }
 private revealResult(a:CarpentryAction,anchor:Element|null){
  const dialog=this.host.body.closest('dialog'),active=document.activeElement;if(!dialog?.open||document.hidden||active!==anchor&&active!==document.body&&active!==dialog)return;
  const selector=a.action==='start-easel'?'[data-pine-title]':a.action==='claim-easel'?'[data-pine-bag]':'[data-pine-next-title]';const target=this.host.body.querySelector<HTMLElement>(selector);if(!target||target.hidden)return;target.focus({preventScroll:true});if(a.action==='claim-easel')this.keepVisible(target);else this.alignQuote(target);
 }
 private keepVisible(target:HTMLElement){const dialog=target.closest('dialog'),header=dialog?.querySelector('.dialog-head');if(!dialog||!header)return;let b=target.getBoundingClientRect(),top=header.getBoundingClientRect().bottom+8,bottom=dialog.getBoundingClientRect().bottom-12;if(b.top<top)dialog.scrollTop-=top-b.top;b=target.getBoundingClientRect();if(b.bottom>bottom)dialog.scrollTop+=b.bottom-bottom;}
 private text(node:HTMLElement,value:string){if(node.textContent!==value)node.textContent=value;}
 private details(label:string){const d=this.el('details','','carpentry-more');d.append(this.el('summary',label));return d;}

 private trellisReturn(body:HTMLElement,back?:VoidFunction){
  if(!back)return;
  const button=this.button('Return to your trellis recipe',()=>{if(!this.isSaving)back();});
  button.dataset.carpentryNav='true';
  body.append(button);
 }
 private nav(room:'square'|'garden'|'workshop',stop:string,label:string){const b=this.button(label,()=>{if(!this.isSaving)this.host.go(room,stop);});b.dataset.carpentryNav='true';return b;}
 private footer(){const retry=this.button('Retry the same unconfirmed request',()=>void this.retry(),'retry');this.host.body.append(retry,this.el('p',this.host.shared?'Shared practice · wood, tool and practice stay private. Placed furniture is visible to visitors.':'Local practice · this browser only. Its personal noticeboard is separate from shared practice.','carpentry-note'));return retry;}
 private async retry(){
  if(this.busy||this.owner!==this.host.owner())return;const epoch=this.epoch,owner=this.owner,a=this.retryAction,anchor=document.activeElement;let ok=false;this.busy=true;this.refresh();
  try{const r=await this.workshop.retryGarden();ok=r.ok;if(epoch===this.epoch&&owner===this.host.owner()){if(this.status)this.status.textContent=r.message;if(r.ok){this.selected=null;if(a?.action==='claim-easel')this.claimed=true;}}if(r.ok){this.retryAction=null;if(a&&owner===this.host.owner())this.host.accepted(a);}}
  finally{this.busy=false;this.host.changed();this.refresh();if(ok&&a&&epoch===this.epoch&&owner===this.host.owner())this.revealResult(a,anchor);}
 }
 private refreshFooter(retry:HTMLButtonElement){const save=this.workshop.gardenSaveStatus();retry.hidden=!save.canRetry;retry.disabled=this.busy||save.busy||!save.canRetry;this.host.body.querySelectorAll<HTMLButtonElement>('[data-carpentry-nav]').forEach(b=>b.disabled=this.isSaving);if(this.owner!==this.host.owner()){this.selected=null;this.host.body.querySelectorAll<HTMLButtonElement>('button').forEach(b=>b.disabled=true);if(this.status)this.status.textContent='The resident changed. Reopen this panel to review the current resident’s belongings.';}else if(save.error&&this.status&&!this.busy)this.status.textContent=save.error;else if(!this.view().clockOk&&this.status)this.status.textContent='The saved clock is ahead of the confirmed time. Your belongings are kept; wait for the clock to catch up.';}
 private confirmation(){const box=this.el('section','','carpentry-confirm');box.hidden=true;const detail=this.el('p','Choose an action above to review its exact cost. Nothing is spent during preview.');detail.dataset.carpentryQuote='true';detail.tabIndex=-1;const confirm=this.button('Confirm reviewed action',()=>{if(this.selected&&!this.blocked(this.selected))void this.perform(this.selected);},'confirm'),cancel=this.button('Cancel preview · free',()=>{this.selected=null;this.refresh();},'cancel');confirm.classList.add('primary');box.append(detail,confirm,cancel);this.host.body.append(box);return{box,detail,confirm,cancel};}
 private alignQuote(quote:HTMLElement){const header=this.host.body.closest('dialog')?.querySelector('.dialog-head');quote.style.scrollMarginTop=((header?.getBoundingClientRect().height??0)+8)+'px';quote.scrollIntoView({block:'start',behavior:'instant'});}
 private selectAction(a:CarpentryAction){this.reviewed=true;this.selected=a;this.refresh();const quote=this.host.body.querySelector<HTMLElement>('[data-carpentry-quote]');if(quote){quote.focus({preventScroll:true});this.alignQuote(quote);}}
 private quote(a:CarpentryAction,s:CarpentryState,now:number):string{
  const flower=easelGoal(s,this.workshop.state.garden).spendingLastFlower;
  if(a.action==='start-easel')return 'Spend 4 pine + 1 harvested marigold. Receive 1 Garden study easel after 12 real hours, then collect it explicitly. The ordinary bench is independent.';
  if(a.action==='deliver-hamper')return 'Spend 1 pine + 2 radishes + 1 marigold. Receive +1 private carpentry practice. Next delivery in 4 real hours.'+(flower?' This spends the flower shown in your easel goal. Confirm only if you want to use it.':'');
  if(a.action==='record-easel'&&!this.host.publicState())return 'The town noticeboard status has not loaded. Your craft and easel are kept; wait for confirmation before recording.';
  if(a.action==='record-easel'&&this.host.publicState()?.phase!=='collecting')return 'The noticeboard is already funded. Record your personal craft only; keep your easel. No additional public credit is needed.';
  if(a.action==='record-easel')return 'Record one completed, unrecorded craft. You keep your easel. The town accepts up to six records, then installs its noticeboard over 24 real hours. No currency or output bonus.';
  if(a.action==='gather-pine')return `Prepare ${Math.min(s.pine.available,24-s.pine.carried)} pine bundles with the equipped bound saw. No fee. One personal supply across all three points: 1 bundle returns every 4 hours, up to 6; carried space 24.`;
  if(a.action==='learn-saw')return 'Free once-only practical lesson. Receive one bound hand saw, then equip it explicitly. No trade, durability tax or output multiplier.';
  if(a.action==='recover-saw')return 'Replace only a missing bound saw, for free. It stays put away until you equip it.';
  if(a.action==='equip-saw')return a.equipped?'Equip your owned bound saw. No charge or production bonus.':'Put your saw away. You keep it, along with all pine and progress.';
  return 'Toggle the visible easel goal. It suggests keeping 4 pine and 1 marigold; this does not lock or automatically spend anything.';
 }
 private reason(a:CarpentryAction,s:CarpentryState,now:number):string{
  if(!this.host.canUse(a))return 'Walk to the selected station to confirm.';
  if(a.action==='learn-saw'&&s.lessonAt!==null)return 'Lesson already completed.';
  if(a.action==='recover-saw'&&(s.lessonAt===null||s.saw.owned))return 'Recovery is only for a missing saw after its lesson.';
  if(a.action==='equip-saw'&&!s.saw.owned)return 'Receive or recover your saw first.';
  if((a.action==='gather-pine'||a.action==='start-easel')&&!s.saw.equipped)return 'Equip your bound saw first.';
  if(a.action==='gather-pine'&&(s.pine.available===0||s.pine.carried===24))return s.pine.carried===24?'Pine storage is full (24).':'Your shared personal pool is recovering.';
  if(a.action==='start-easel'){if(s.job)return 'The finishing rack already holds your job.';if(s.produced>=99)return 'Easel storage is full (99).';if(s.pine.carried<4||this.workshop.state.garden.produce.marigold<1)return 'Need 4 pine and 1 harvested marigold.';}
  if(a.action==='deliver-hamper'){if(s.nextHamperAt!==null&&s.nextHamperAt>now)return 'Next hamper in '+duration(s.nextHamperAt-now)+'.';if(s.pine.carried<1||this.workshop.state.garden.produce.radish<2||this.workshop.state.garden.produce.marigold<1)return 'Need 1 pine, 2 radishes and 1 marigold.';}
  if(a.action==='record-easel'&&this.host.shared&&!this.host.publicState())return 'Town noticeboard status has not loaded. Refresh before recording a craft.';
  if(a.action==='record-easel'&&s.recorded>=s.produced)return 'Collect an unrecorded easel first. Each completed craft counts once.';
  return '';
 }
 private updateConfirm(c:ReturnType<CarpentryUI['confirmation']>,s:CarpentryState,now:number){const a=this.selected,reason=a?this.reason(a,s,now):'';c.box.hidden=!this.reviewed;this.text(c.detail,a?this.quote(a,s,now)+(reason?' '+reason:''):'Choose an action above to review its exact cost. Nothing is spent during preview.');c.confirm.disabled=!a||this.blocked(a)||!!reason;c.cancel.disabled=this.busy||!a;this.text(c.confirm,a?carpentryConfirmation(a,s,this.workshop.state.garden):'Choose another action');}
 showDesk(backToBench?:VoidFunction){
  const b=this.begin('Nella’s pine workshop','carpentry-attendant','Nella turns fallen wood into useful things. The paperwork is decorative.');
  const next=this.el('section','','carpentry-next'),title=this.el('h3'),detail=this.el('p'),slot=this.el('div'),route=this.button('',()=>{});title.dataset.pineNextTitle='';title.tabIndex=-1;route.dataset.carpentryNav='true';next.append(this.el('p','NEXT STEP','carpentry-kicker'),title,detail,slot);b.append(next);
  this.trellisReturn(b,backToBench);
  const choose=(a:CarpentryAction)=>this.selectAction(a),actions=this.el('div','','carpentry-actions'),more=this.details('Other work, equipment & easel goal');more.dataset.pineOther='';
  const lesson=this.button('Preview free saw lesson',()=>choose({action:'learn-saw'}),'learn-saw'),equip=this.button('Preview equipment change',()=>choose({action:'equip-saw',equipped:!this.view().state.saw.equipped}),'equip-saw'),recover=this.button('Preview missing saw recovery',()=>choose({action:'recover-saw'}),'recover-saw'),hamper=this.button('Preview hamper · 1 pine + 2 radishes + 1 marigold',()=>choose({action:'deliver-hamper'}),'deliver-hamper'),record=this.button('Preview craft record · keep the easel',()=>choose({action:'record-easel'}),'record-easel'),goal=this.button('Change easel planning aid',()=>choose({action:'set-easel-goal',enabled:!this.view().state.keepEaselGoal}),'set-easel-goal');
  const nodes=[lesson,equip,recover,hamper,record,goal],homes=nodes.map(node=>{const home=this.el('div');home.append(node);actions.append(home);return home;});more.append(actions);const confirm=this.confirmation();b.append(more);
  const cloth=this.button('Open Bag · Clerk cap',()=>this.workshop.showHeadwear(CLERK_CAP));cloth.hidden=true;cloth.dataset.clerkCap='';b.append(cloth);
  const stock=this.el('p','','carpentry-stock'),reaction=this.el('p','','carpentry-note'),board=this.el('p','','carpentry-stock');board.dataset.noticeboard='true';const notes=this.details('Supplies, noticeboard & Nella’s notes');notes.append(stock,board,reaction);b.append(notes);
  const nav=this.el('div','','carpentry-nav');nav.append(this.nav('square','carpentry-desk','Walk to Nella'),this.nav('square','pine-crooked','Find fallen pine'),this.nav('workshop','finishing-rack','Use the finishing rack'),this.nav('garden','garden-beds','Visit your crops'));b.append(nav);const retry=this.footer();let primary:HTMLElement|null=null;
  this.active=()=>{const{state:s,now}=this.view(),g=this.workshop.state.garden,step=nextPineStep(s,g,now);this.text(title,step.title);this.text(detail,step.detail);
   const away=step.kind==='action'&&!this.host.canUse(step.action),current=step.kind==='action'&&!away?nodes.find(n=>n.dataset.carpentryAction===step.action.action)!:route;
   if(current!==primary){nodes.forEach((node,i)=>{if(node!==current&&node.parentElement!==homes[i])homes[i].append(node);});slot.replaceChildren(current);primary=current;}
   if(step.kind==='action'&&away){this.text(route,'Visit Nella · '+(step.action.action==='learn-saw'?'first lesson':step.action.action==='record-easel'?'record your craft':'equipment'));route.onclick=()=>{if(!this.isSaving)this.host.go('square','carpentry-desk');};}else if(step.kind==='go'){this.text(route,step.label);route.onclick=()=>{if(!this.isSaving)this.host.go(step.room,step.stop);};}else if(step.kind==='more'){this.text(route,step.label);route.onclick=()=>{more.open=true;more.querySelector('summary')!.focus();};}
   cloth.hidden=!this.workshop.clerkCapOwned;
   this.text(stock,`Saw: ${s.saw.equipped?'equipped':s.saw.owned?'owned · put away':'not owned'} · Pine ${s.pine.carried}/24 · Radishes ${g.produce.radish}/12 · Marigolds ${g.produce.marigold}/12. Easels ${s.produced}/99 · ${s.recorded} crafts recorded · Carpentry practice ${s.practice}. Level ${workshopRank('carpentry',s.practice).level} · ${workshopRank('carpentry',s.practice).title}.`);
   this.text(reaction,s.hampers?'Nella has opened a lunch ledger. Your contribution is under delicious review.':s.produced?'“Evidence that you went outside.” Nella has approved your easel’s entire argument.':'The saw is certified to divide one problem into two smaller problems. Your ordinary workshop materials stay in their own bag.');
   lesson.disabled=this.busy||s.lessonAt!==null;equip.disabled=this.busy||!s.saw.owned;this.text(equip,s.saw.equipped?'Preview putting the saw away':'Preview equipping your saw');recover.disabled=this.busy||s.lessonAt===null||s.saw.owned;hamper.disabled=this.busy;this.text(hamper,s.nextHamperAt!==null&&s.nextHamperAt>now?'Hamper cooldown · '+duration(s.nextHamperAt-now):'Preview hamper · 1 pine + 2 radishes + 1 marigold');record.disabled=this.busy||s.recorded>=s.produced;goal.disabled=this.busy;this.text(goal,s.keepEaselGoal?'Easel goal on · preview hiding it':'Easel goal off · preview showing it');
   const n=this.host.publicState();this.text(board,!n?'Town noticeboard status has not been confirmed. Your private craft and item stay kept.':n.phase==='collecting'?`Noticeboard: ${n.credits}/6 kept-craft records. One resident may supply all six. No unique-helper threshold.`:n.phase==='installing'?`Noticeboard funded · installation in ${duration(n.readyAt!-now)}. This deadline does not restart when someone visits.`:'Noticeboard open. Your later personal craft records still keep their easels; no additional public credit is needed.');this.updateConfirm(confirm,s,now);this.refreshFooter(retry);};this.refresh();
 }
 showPine(station:typeof PINE_STATIONS[number],backToBench?:VoidFunction){
  const b=this.begin(station[0].toUpperCase()+station.slice(1)+' pine deadfall','pine-'+station+'-available','Prepare fallen pine. Decorative trees and other residents’ supplies stay intact.');const stock=this.el('p','','carpentry-stock');b.append(stock);const a:CarpentryAction={action:'gather-pine',station};const prepare=this.button('Preview preparing fallen pine',()=>this.selectAction(a),'gather-pine');
  const equipment=this.button('Open Bag · Equipment',()=>this.workshop.showEquipment(()=>this.showPine(station,backToBench)));
  b.append(prepare,equipment);
  this.trellisReturn(b,backToBench);
  const confirm=this.confirmation(),nav=this.el('div','','carpentry-nav');nav.append(this.nav('square','pine-'+station,'Walk to this deadfall'),this.nav('square','carpentry-desk','Lesson, equipment & hampers'),this.nav('workshop','finishing-rack','Use the finishing rack'));b.append(nav);const retry=this.footer();
  this.active=()=>{const{state:s,now}=this.view();const img=b.querySelector<HTMLImageElement>('.carpentry-lead img')!,src='/art/carpentry/pine-'+station+'-'+(s.pine.available?'available':'exhausted')+'.svg';if(img.getAttribute('src')!==src)img.src=src;stock.textContent=`Pine carried ${s.pine.carried}/24 · personal supply ${s.pine.available}/6. ${s.pine.available<6?'Next bundle in '+duration(s.pine.lastAt+CARPENTRY_RULES.pineMs-now)+'.':'Supply full; no hidden reserve accumulates.'} Saw ${s.saw.equipped?'equipped':s.saw.owned?'put away':'not owned'}. All three deadfall points share this supply.`;equipment.hidden=!s.saw.owned||s.saw.equipped;equipment.disabled=this.isSaving;this.updateConfirm(confirm,s,now);this.refreshFooter(retry);};this.refresh();
 }
 showRack(){
  const b=this.begin('Pine finishing rack','easel-preview','Slow furniture. Fast opinions. Your ordinary workbench keeps its own timer.');
  const work=this.el('section','','bench-work'),title=this.el('h3'),clock=this.el('p','','bench-clock'),output=this.el('p','','bench-output'),claim=this.button('Collect finished easel',()=>void this.perform({action:'claim-easel'}),'claim-easel'),bag=this.button('Open Bag · Furniture',()=>this.workshop.showInventory(false,'easel'));work.dataset.pineWork='';title.dataset.pineTitle='';title.tabIndex=-1;bag.dataset.pineBag='';bag.append(this.el('span','✓ Collected','bench-bag-confirmation'));const workAction=this.el('div','','carpentry-work-action');workAction.append(claim,bag);clock.tabIndex=0;output.tabIndex=0;work.append(title,clock,output,workAction);b.append(work);
  const recipe=this.el('section','','recipe-card'),heading=this.el('h3','1 Garden study easel'),destination=this.el('p','Keep it · Bag · Furniture','recipe-output'),time=this.el('p','12 real hours · +3 carpentry practice on collection','recipe-time'),cost=this.el('ul','','carpentry-ingredients'),ingredientRows=[this.el('li'),this.el('li')],reason=this.el('p','','recipe-reason'),route=this.button('',()=>{}),start=this.button('Preview easel · 4 pine + 1 marigold',()=>this.selectAction({action:'start-easel'}),'start-easel');reason.tabIndex=0;reason.dataset.pineReason='';route.dataset.carpentryNav='true';cost.append(...ingredientRows);recipe.append(heading,destination,time,cost,reason,route,start);b.append(recipe);
  const confirm=this.confirmation(),nav=this.el('div','','carpentry-nav');nav.append(this.nav('workshop','finishing-rack','Walk to the finishing rack'),this.nav('square','pine-crooked','Find fallen pine'),this.nav('square','carpentry-desk','Record a craft · keep your easel'),this.nav('garden','garden-beds','Grow a marigold'),this.button('Arrange owned furniture · free preview',()=>this.workshop.showInventory(true)));b.append(nav);const retry=this.footer();let seen=false;
  this.active=()=>{const{state:s,now}=this.view(),g=this.workshop.state.garden,r=easelRecipe(s,g,now),w=easelWork(s,now);if(s.job)this.claimed=false;seen=seen||!!s.job;work.hidden=!seen&&!this.claimed;work.dataset.phase=this.claimed?'collected':w.phase;this.text(title,this.claimed?'1 '+r.name:w.title);this.text(clock,this.claimed?'Collected':w.phase==='running'?duration(r.remainingMs)+' left':w.phase==='idle'?'Rack free':'Ready to collect');this.text(output,this.claimed?'Your easel is yours to place. Recording a craft keeps the item.':w.detail);claim.hidden=this.claimed;claim.disabled=this.blocked({action:'claim-easel'})||!w.canClaim;bag.hidden=!this.claimed;bag.disabled=this.isSaving;
   this.text(heading,'1 '+r.name);r.ingredients.forEach((i,index)=>this.text(ingredientRows[index],i.name+' · '+i.have+' held / '+i.required+' needed'+(i.missing?' · need '+i.missing+' more':' · ✓ ready')));this.text(reason,r.reason??'Ready to review. Preview is free; nothing starts until you confirm.');
   route.hidden=!r.reason||!!s.job||s.produced>=CARPENTRY_RULES.easelCap;if(!route.hidden){const needsLesson=!s.saw.owned,needsEquipment=s.saw.owned&&!s.saw.equipped;
    this.text(route,needsLesson?'Visit Nella · lesson & equipment':needsEquipment?'Open Bag · Equipment':r.ingredients[0].missing?'Find pine':'Find marigold beds');
    route.onclick=()=>{
     if(this.isSaving)return;
     if(needsEquipment)this.workshop.showEquipment(()=>this.showRack());
     else if(needsLesson)this.host.go('square','carpentry-desk');
     else if(r.ingredients[0].missing)this.host.go('square','pine-crooked');
     else this.host.go('garden','garden-beds');
    };}
   start.disabled=this.busy||!!s.job||s.produced>=CARPENTRY_RULES.easelCap;this.updateConfirm(confirm,s,now);this.refreshFooter(retry);};this.refresh();
 }
}
