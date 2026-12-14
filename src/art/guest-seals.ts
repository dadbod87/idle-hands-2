// A different stamped seal for each place at the supper table. Decorative
// only. The name, testimony and signature remain ordinary selectable text.
const stamps=[
 '<rect x="11" y="17" width="34" height="23" rx="3" fill="#ffedbc"/><path d="M12 19l16 12 16-12" fill="#fdd88b"/><circle cx="28" cy="30" r="5" fill="#cb5441"/><path d="M26 28h3" stroke="#ffbb81"/>',
 '<g fill="#b68d71"><circle cx="17" cy="19" r="8"/><circle cx="39" cy="19" r="8"/><path d="M15 28q0-21 26 0L28 44Z"/></g><g fill="#ffaf91" stroke="none"><circle cx="17" cy="18" r="4"/><circle cx="39" cy="18" r="4"/></g><path d="M21 28h1m12 0h1M26 38h4M18 34l-8-1m28 1 8-1"/>',
 '<path d="M15 14h18l-1 14q13 0 13 12H14Z" fill="#bd6840"/><path d="M14 40h31M30 24h-5m5 5h-5"/><path d="M14 13h20v6H14Z" fill="#f7cc77"/><path d="M18 22v12" stroke="#f6a96d"/>',
 '<path d="M13 16h28v26H13Z" fill="#ffebbc"/><path d="M18 23h11m-11 6h7m-7 6h14" stroke="#977056"/><path d="M26 36Q29 9 45 10Q46 26 26 36Z" fill="#85c9ba"/><path d="M26 36l12-17"/>',
 '<circle cx="28" cy="28" r="17" fill="#df9546"/><circle cx="28" cy="28" r="13" fill="#fff0c2"/><path d="M28 17v11H18"/><circle cx="28" cy="28" r="2" fill="#ad5936"/>',
 '<g fill="#ffc680"><ellipse cx="14" cy="25" rx="4" ry="6"/><ellipse cx="23" cy="17" rx="4" ry="6"/><ellipse cx="33" cy="17" rx="4" ry="6"/><ellipse cx="42" cy="25" rx="4" ry="6"/><path d="M17 34Q28 14 39 34Q43 45 28 40Q13 45 17 34Z"/></g>',
];
export function guestSeal(seat:number){
 const art=stamps[seat];
 if(!art)throw new RangeError('Unknown guest seat');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><defs><linearGradient id="rim" x2="35%" y2="100%"><stop stop-color="#fff2ac"/><stop offset="1" stop-color="#ac6333"/></linearGradient></defs>'+
  '<g stroke="#322c30" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="28" r="26" fill="url(#rim)"/><circle cx="28" cy="28" r="21" fill="#26554e"/>'+art+'</g></svg>';
}
export function guestMark(seat:number){
 const img=document.createElement('img');
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(guestSeal(seat));
 img.alt='';img.className='guest-seal';img.width=36;img.height=36;
 return img;
}
