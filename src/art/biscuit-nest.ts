// The lid comes off only once the final ruling has supporting witnesses.
export function biscuitNest(){
 const coats=['#a47d62','#bf8862','#837b76','#96715e','#8a827d','#c3895b'];
 const mice=coats.map((coat,i)=>{
  const face=i%2?-1:1;
  const x=56+64*(i%3)+(i<3?-4:4),y=i<3?42:87;
  return `<g transform="translate(${x} ${y}) rotate(${face*(i%3===1?7:15)})" fill="${coat}" data-sleeper="${i}">
   <path d="M12 5q21 6 19-11t-18-13" fill="none" stroke="#ea9880" stroke-width="3"/>
   <ellipse rx="26" ry="21"/>
   <circle cx="-18" cy="-14" r="10"/><circle cx="14" cy="-14" r="10"/>
   <g fill="#ef9f8d" stroke="none"><circle cx="-18" cy="-14" r="6"/><circle cx="14" cy="-14" r="6"/></g>
   <ellipse cx="-2" cy="-1" rx="19" ry="16"/>
   <path fill="#ffe5c3" stroke="none" d="M-16 4Q-6 0-2 8Q3 0 12 4Q3 22-12 12Z"/>
   <path fill="none" d="M-14-2q4 5 8 0m8 0q4 5 8 0M-12 7l-12-1m32 1 12-1"/>
   <path fill="#d37361" d="M-6 6h8l-4 4Z"/>
  </g>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">
 <rect width="240" height="150" rx="12" fill="#eed5a0"/>
 <ellipse cx="122" cy="128" rx="110" ry="17" fill="#ab794a" opacity=".5"/>
 <g stroke="#493331" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
 <rect x="13" y="15" width="214" height="123" rx="23" fill="#387369"/>
 <path stroke="#eebf61" fill="none" d="M20 117q2 14 20 14h160q15 0 19-14"/>
 <rect x="10" y="8" width="220" height="111" rx="25" fill="#ffcc67"/>
 <rect x="16" y="14" width="208" height="99" rx="20" fill="#995e3b"/>
 <path fill="#ffcc75" stroke="none" d="M19 47l15 12-12 5zm57 20 14-13 3 15zm75-11 10 8-14 5zm50 5 15-11 5 13z"/>
 ${mice}
 <path fill="#e59f46" d="M102 119q18-12 36 0v13q-18 9-36 0Z"/>
 <path fill="#94572c" stroke="none" d="M120 117l3 5 6 1-5 4 1 5-5-3-5 3 1-5-5-4 6-1Z"/>
 </g></svg>`;
}
