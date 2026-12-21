import type {SockReport} from '../game/sock-review.ts';
import {FIELD_WEAPONS} from '../game/field-weapons.ts';
import type {PumpworksState} from '../game/pumpworks.ts';

const verdicts=[
 'Applications accepted at the dry bench. By order of the laundry.',
 'Admitted. Please wring out your sponsor.',
 'Two stamps. The committee has authorised a second sock.',
 'The hopper has requested a transfer to a quieter drain.',
 'Chair of the Dry Socks Society. The chair is damp.',
];

export function drySocksCard(state:PumpworksState,report?:SockReport){
 const stamps=state.drySocks??[];
 const card=document.createElement('details');
 card.className='dry-socks';
 const title=document.createElement('summary');
 title.textContent='Dry Socks Society · '+stamps.length+'/4';
 const note=document.createElement('p');
 note.textContent=verdicts[stamps.length];
 const rules=document.createElement('p');
 rules.textContent='Win a rematch using only counters. Dodge every hit, even the splash. A braced hit still wets your socks. Retreat and cross again for a fresh try. Your first stamp earns a workshop print. All four unlock Royal laundry in Workshop rugs.';
 const list=document.createElement('ul');
 for(const id of ['rod','bow','staff','blade'] as const){
  const kit=FIELD_WEAPONS[id],stamped=stamps.includes(id);
  const item=document.createElement('li');
  item.dataset.stamped=String(stamped);
  const image=document.createElement('img');
  image.src=kit.art;image.alt='';image.width=40;image.height=40;
  const text=document.createElement('span');
  text.textContent=kit.name;
  const status=document.createElement('strong');
  status.textContent=stamped?'✓ Stamped':state[id]==='unissued'?'At the locker':'Unstamped';
  item.append(image,text,status);
  list.append(item);
 }
 card.append(title,note,list,rules);
 if(report&&!state.fight){
  const recap=document.createElement('section');
  recap.className='sock-review';
  recap.setAttribute('aria-label','Last rematch this visit');
  const heading=document.createElement('strong');
  heading.textContent='Last rematch · '+report.title;
  const line=document.createElement('p'),tip=document.createElement('p');
  line.textContent=report.line;
  tip.textContent=report.tip;
  recap.append(heading,line,tip);
  title.after(recap);
 }
 if(state.fight&&state.rematch&&!state.overtime){
  const live=document.createElement('p');
  live.textContent=state.fight.dry?'Still dry. Wait for the opening.':'No stamp this round. You can still win the rematch.';
  title.after(live);
 }
 return card;
}
