import {commission,crops,forage,patches,rank,ripe,upgrades,type Market,type Trade} from './market.ts';
import {places,type Forest} from './moss.ts';
const drawings=[
 '<path d="M0-9Q-16-9-16-19Q-6-21 0-9Q4-21 16-18Q14-9 0-9" fill="#608936"/>'+[-1,1,0].map(x=>`<circle cx="${x*7}" cy="${x?0:10}" r="8" fill="#a72f53"/><circle cx="${x*7-2}" cy="${x?-3:7}" r="2.5" fill="#ffc9ac" stroke="none"/>`).join(''),
 '<path d="M0 16Q-24 9-16-9Q-5-10 0 6Q-2-17 17-18Q21 4 0 16" fill="#39936b"/><path d="M0 18L1 7L12-11M1 12L-11-3" stroke="#d0e488" fill="none"/>',
 '<path d="M-4-5Q1-14 13-16Q13-7 0-7" fill="#41855c"/><path d="M0-5L-5-18" fill="none"/><path d="M-7-5Q0-14 6-6C9 2 18 4 13 13Q0 23-13 13C-18 5-10 2-7-5" fill="#f4b533"/><ellipse cx="-6" cy="6" rx="3" ry="5" fill="#fff0ac" stroke="none"/>'
];
function icon(i:number){
 return `<svg viewBox="-22 -22 44 44" aria-hidden="true" stroke="#432e31" stroke-width="2" stroke-linejoin="round">${drawings[i]}</svg>`;
}
export function stall(level:number){
 return `<g stroke="#503833" stroke-width="3" stroke-linejoin="round">
 <ellipse cy="1" rx="66" ry="13" fill="#12353544" stroke="none"/>
 <path d="M-47 0V-70H-42V0ZM42 0V-70H47V0Z" fill="#ac7248"/>
 <path d="M-52-29H52V0H-52Z" fill="#a85c38"/><path d="M-50-21H50M-50-9H50" stroke="#d49156"/>
 ${drawings.map((d,i)=>`<g transform="translate(${i*30-30} -35) scale(.63)">${d}</g>`).join('')}
 <path d="M-58-56L-44-83H44L58-56Z" fill="#a53934"/>
 ${Array.from({length:7},(_,i)=>`<path d="M${i*16-56}-56l${12-4*i}-27h12l${4*i-8} 27v6q-8 10-16 0Z" fill="${i%2?'#ffdfa0':'#ce4f37'}"/>`).join('')}
 ${level>=4?'<path d="M0-98Q-12-98-10-84L-16-80H16L10-84Q12-98 0-98" fill="#ffc044"/><circle cy="-78" r="4" fill="#ffe481"/>':''}</g>`;
}
export const haulText=(path:number[])=>forage(path).map((n,i)=>n?n+' '+crops[i].name:'').filter(Boolean).join(' · ');
export function bedText(m:Market,i:number,trips:number,now:number){
 const p=m.beds[i];
 if(!p)return 'Empty';
 if(ripe(p,trips,now))return 'Ready to harvest';
 const n=p.trip-trips;
 return Math.ceil((p.ready-now)/60000)+' min or '+n+' '+(n===1?'delivery':'deliveries');
}
export function marketPanel(f:Forest,now:number){
 const m=f.market,order=commission(m),next=upgrades[m.level];
 const btn=(job:Trade['job'],id:number,title:string,available=true)=>
  `<button data-action="market" data-job="${job}" data-id="${id}" data-quote="${m.serial}" ${available?'':'disabled'}>${title}</button>`;
 return `<div class="market">
 <div class="seller"><svg viewBox="-75 -108 150 124" aria-hidden="true">${stall(m.level)}</svg><div><b>${rank(m.orders)} · ${m.orders} orders</b><br>${m.earned} crowns earned in Mossbank</div></div>
 <p role="status" class="receipt">${m.receipt||'Free seeds at the mill. Plant before heading out.'}</p>
 <button class="primary" data-action="moss">Walk the woodland trail</button>
 <h3>${order.name} · ${order.price} crowns</h3>
 <p>${order.need.map((q,i)=>q?crops[i].name+' '+m.stock[i]+'/'+q:'').filter(Boolean).join(' · ')}</p>
 ${btn('order',m.orders,order.bonus?'Fill order · includes 10 bonus crowns':'Fill order · '+order.price+' crowns',order.ready)}
 <p>Every fifth order pays 10 extra crowns. Orders stay until filled.</p>
 <h3>Farm beds</h3>
 ${m.beds.map((p,i)=>`<div class="bed" data-bed="${i}">${p?icon(p.crop):''}<div>Bed ${i+1} · ${p?crops[p.crop].name:''} <b data-growth>${bedText(m,i,f.runs,now)}</b></div>${p?btn('harvest',i,'Pick '+crops[p.crop].yield,ripe(p,f.runs,now)):''}</div>`).join('')}
 <p>Grow while away or make deliveries. Ripe crops wait for you.</p>
 <div class="counter">${crops.map((c,i)=>`<article>${icon(i)}<b>${c.name}</b><p>${c.minutes} min or ${c.trips} ${i?'trips':'trip'}<br>Yields ${c.yield}</p>${btn('sow',i,'Plant free',m.beds.includes(null))}<strong>${m.stock[i]} in stock</strong>${btn('sell',i,'Sell 1 · '+c.price+' crowns',m.stock[i]>0)}</article>`).join('')}</div>
 <details><summary>Where to gather</summary>${crops.map((c,i)=>'<p><b>'+c.name+'</b> · '+places.filter((_,k)=>patches[k]===i).join(', ')+'</p>').join('')}Each distinct wild stop pays once when you deliver. Undo removes the pick.</details>
 <h3>Millwright’s shop</h3>
 ${next?btn('buy',m.level,next[0]+' · '+next[1]+' crowns',m.coins>=next[1]):'<p>All four improvements installed.</p>'}
 <p>Add two more beds. Then build an awning and gilded bell at your coastal estate.</p>
 <h3>Take supplies to the quay</h3>
 <p>One bundle adds one each of glass, brass and flax.</p>
 ${btn('bundle',0,'Buy supplies · 18 crowns',m.coins>=18)}
 <button data-action="log">Harbor log</button></div>`;
}
