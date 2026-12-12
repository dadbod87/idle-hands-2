import {counts,finishCount,finishes,matches,order,pane} from './glass.ts';
import type {State} from './coast.ts';

const blank='0'.repeat(25);
export function makeKiln(){
 let bits=blank,finish=0,job=-1;
 function form(s:State){
  if(job!==s.glass.completed){job=s.glass.completed;bits=blank}
  const offer=order(job);
  const needs=counts(offer.bits),lit=counts(bits);
  const [,dark,light]=finishes[finish];
  function label(i:number){
   const state=needs[i]===lit[i]?'full':needs[i]<lit[i]?'over':'';
   return `<span class="${state}" aria-label="${i<5?'Row':'Column'} ${i%5+1} has ${lit[i]} of ${needs[i]}">${lit[i]}/${needs[i]}</span>`;
  }
  const squares=Array.from(bits,(v,i)=>{
   const c=i%5,r=Math.floor(i/5);
   return (c===0?label(r):'')+`<button class="glass-tile" style="background:${v==='1'?light:dark}" aria-pressed="${v==='1'}" aria-label="Row ${r+1} column ${c+1}" data-action="tile" data-id="${i}">${v==='1'?'◆':''}</button>`;
  }).join('');
  const palette=finishes.slice(0,finishCount(s.book)).map(([name],i)=>`<option value="${i}" ${finish===i?'selected':''}>${name}</option>`).join('');
  const ready=matches(job,bits),funded=s.stock[0]>=2&&s.stock[1]>=1;
  const saved=s.glass.gallery.map((piece,i)=>`<button data-action="hang" data-id="${i}" ${s.glass.front===piece?'disabled':''}><svg viewBox="-5 -5 60 60" aria-hidden="true">${pane(piece)}</svg>${s.glass.front===piece?'Displayed':'Hang #'+(job-i)}</button>`).join('');
  return `<p>Light the glass to match every row and column. Each clue shows lit tiles / target. Any pattern that fits is yours to keep.</p>
   <label>Finish <select id="finish">${palette}</select></label>
   <div class="kiln"><span></span>${[5,6,7,8,9].map(label).join('')}${squares}</div>
   <div class="muted" role="status">${ready?'Pattern fits. ':''}Needs 2 glass and 1 brass. You have ${s.stock[0]} glass and ${s.stock[1]} brass.</div>
   <button class="primary" data-action="fire" ${ready&&funded?'':'disabled'}>Fire ${offer.name} · +1 star</button>
   <button data-action="reset">Clear pattern</button>
   <button data-action="site">Back to orders</button>
   <p class="muted">Unlock finishes every two ledgers through ledger 10. The last 12 panels stay here. Hang one at your estate and the pier.</p>
   <div class="gallery">${saved}</div>`;
 }
 return {
  form,
  action:()=>({type:'fire' as const,job,bits,finish}),
  update(type:string,id:number){
   if(type==='tile')bits=bits.slice(0,id)+(bits[id]==='1'?'0':'1')+bits.slice(id+1);
   if(type==='reset')bits=blank;
   if(type==='finish')finish=id;
  }
 };
}
