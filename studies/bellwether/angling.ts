// A short, untimed catch-and-release lesson. Five floats, counted from the left.
// Persist only successful readings, never a failed cast or a local timer.
export const shoals=[
 {name:'Copperbutton',at:3,drift:0,swim:0,paint:'#ee965d',note:'Two buttons and no waistcoat. Released on its own recognizance.'},
 {name:'Ledger perch',at:3,drift:1,swim:0,paint:'#83d6ba',note:'The stripes are columns. The totals are suspect.'},
 {name:'Moonfin',at:2,drift:-1,swim:1,paint:'#b2bfee',note:'Returned to the sea. It left the moon on deposit.'},
] as const;
export function readCast(round:number,cast:number){
 const fish=shoals[round];
 if(!Number.isInteger(round)||!fish||!Number.isInteger(cast)||cast<1||cast>5)return null;
 const landed=cast+fish.drift,target=fish.at+fish.swim;
 return {landed,target,caught:landed===target};
}
export function fishMark(id:number){
 const fish=shoals[id];
 return '<g stroke="#193f45" stroke-width="2" stroke-linejoin="round">'+
 '<path d="M-14 -2L-27 -12L-25 0L-27 12L-14 2M-10 -6Q-6 -19 5 -9" fill="#eeb158"/>'+
 '<path d="M-18 0Q-1 -21 19 0Q0 20 -18 0Z" fill="'+fish.paint+'"/>'+
 '<path d="M-11 3Q2 13 15 1Q-1 6 -11 3Z" fill="#fff0be" stroke="none"/>'+
 '<path d="M-7 -6L-5 0M-1 -8L1 -2M5 -7Q1 0 6 6" fill="none"/>'+
 '<circle cx="10" cy="-2" r="2.5" fill="white"/><circle cx="10" cy="-2" r="1"/></g>';
}
export function fishPanel(round:number,last:number|null){
 const fish=shoals[round];
 if(!fish)return '<p class="sign">Three fish released. The harbor has awarded you a shoal sign for your coastal home. The fish voted against a plaque.</p>';
 const delta=last===null?null:readCast(round,last);
 const status=delta?'Your float reached '+(delta.landed<1||delta.landed>5?'the bank':delta.landed)+'. Aim farther '+(delta.landed<delta.target?'right.':'left.'):'Choose where to cast. There’s no timer or bait cost.';
 const xs=[1,2,3,4,5];
 const chart='<svg viewBox="0 0 320 112" role="img" aria-label="Fish under float '+fish.at+'"><rect width="320" height="112" rx="10" fill="#225362"/>'+
  xs.map(n=>'<g transform="translate('+(n*60-20)+' 33)"><path d="M-25 4q12 -5 25 0t25 0" fill="none" stroke="#7fb7ae" stroke-width="2"/><ellipse rx="10" ry="4" fill="#163844"/><path d="M-6 0v-8a6 6 0 0 1 12 0v8Z" fill="#ffe3a0"/><path d="M-6 -7h12v6H-6Z" fill="#ee7953"/><path d="M0 -12v-8" stroke="#ffe3a0" stroke-width="3"/>'+(n===fish.at?'<g transform="translate(0 32)">'+fishMark(round)+'</g>':'')+'<text y="66" text-anchor="middle" font-size="16" fill="#fff1cc">'+n+'</text></g>').join('')+'</svg>';
 return chart+'<p><strong>'+fish.name+'</strong> starts at '+fish.at+'. '+(fish.swim?'It swims one right.':'It stays there.')+' '+(fish.drift?'The tide carries your float one '+(fish.drift>0?'right.':'left.'):'The water is still.')+'</p>'+
 '<div class="cast-row">'+xs.map(i=>'<button aria-label="Cast at '+i+'" data-action="cast" data-id="'+i+'">'+i+'</button>').join('')+'</div>'+
 '<p role="status">'+status+'</p><p class="muted">Release all three for a shoal sign and one star.</p>';
}
