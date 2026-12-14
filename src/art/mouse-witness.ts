// Each page keeps the same witness. The exhibits change with the testimony.
// No free-form text, external resources or resident identifiers in the image.
export function witnessCard(stage:number){
 const exhibits=[
  `<path fill="#bf5b37" d="M18 71h52l-8 29H25z"/><path fill="#e49a56" d="M14 65h60v11H14z"/>
   <path fill="#689151" d="M44 65Q17 63 19 41q24 3 25 24Q43 32 68 30q0 28-24 35Z"/>
   <path fill="none" d="M44 64l13-21m-13 21L30 52"/>`,
  `<path fill="#729759" d="M45 58Q15 48 24 31q13-1 20 16Q39 21 56 22q9 14-5 27 17-18 23-6-1 13-29 15Z"/>
   <path fill="#db5260" d="M44 51C15 42 11 76 32 88l15 12 2-12c30-9 28-46-5-37Z"/>
   <path stroke="none" fill="#ffefd6" d="M28 81q19 5 33-5-6 8-14 10l-1 10Z"/>
   <path fill="none" stroke="#ffb3a2" d="M27 66q1-7 8-8"/>`,
  `<path fill="none" stroke="#ffe0a1" d="M30 60c9-9-8-11 1-21m15 19c9-9-8-11 1-23m15 25c9-9-8-11 1-21"/>
   <path fill="#84bdac" d="M13 69h63q-4 26-25 27H36Q16 92 13 69Z"/>
   <ellipse cx="44" cy="69" rx="32" ry="8" fill="#fff1c6"/>
   <ellipse cx="44" cy="71" rx="25" ry="4" fill="#dc7439" stroke="none"/>`,
  `<path fill="#fff4c9" d="M28 30l43 8-10 61-43-8z"/>
   <path fill="none" stroke="#9e6c49" d="M34 45l26 5m-28 4 23 4m-24 5 14 3"/>
   <circle fill="#a53636" cx="51" cy="79" r="13"/><path fill="#ffbd4f" stroke="none" d="M51 69l3 7 7 1-6 4 2 7-6-4-6 4 2-7-6-4 7-1Z"/>`,
 ];
 if(!Number.isInteger(stage)||!exhibits[stage])throw Error('Unknown exhibit');
 const ears=[-1,1].map(sign=>`<g transform="translate(${sign*28} 0)">
  <circle cy="36" r="21" fill="#a06e58"/><circle cy="36" r="14" fill="#ec9982"/></g>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 112" width="448" height="224">
 <rect width="224" height="112" rx="10" fill="#234744"/>
 <path fill="#305951" d="M3 83Q61 58 82 0h107q24 32 35 34v64H3Z"/>
 <g stroke="#34272a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#a26542" d="M0 84H224V112H0Z"/><path stroke="#df9955" d="M2 88H222M11 103h48m116-4h39"/>
 <path stroke="#ea9e82" stroke-width="5" fill="none" d="M154 93q46 13 54-14t-14-19q-11 6-2 14"/>
 <g transform="translate(137 0)">
 ${ears}
 <path fill="#784035" d="M-39 92q4-32 39-32t39 32Z"/>
 <path fill="#fff1cc" d="M-18 69L0 92l19-22Z"/>
 <path fill="#efb647" d="M-13 76L0 81l13-5v12L0 84l-13 4Z"/>
 <path fill="#bd8661" d="M-38 52Q-30 19 0 20t38 32Q31 76 0 77t-38-25Z"/>
 <path fill="#ffe1aa" stroke="none" d="M-31 55Q-11 34 0 50q14-14 31 5Q28 72 0 75q-25-1-31-20Z"/>
 <g stroke-width="2" fill="none"><path d="M-18 59l-29-4m29 8-27 5M18 59l29-4m-29 8 27 5M0 57v5q-7 7-11 0m11 0q5 7 11 0"/></g>
 <path fill="#a14b43" d="M-7 51q7-5 14 0l-7 7Z"/>
 <g fill="#302729" stroke="none">
 <ellipse cx="-16" cy="45" rx="4" ry="6"/><ellipse cx="16" cy="45" rx="4" ry="6"/>
 <g fill="white"><circle cx="-17" cy="43" r="1.5"/><circle cx="15" cy="43" r="1.5"/></g></g>
 <g fill="none" stroke="#e4ac4b" stroke-width="2"><circle cx="-16" cy="45" r="10"/><circle cx="16" cy="45" r="10"/><path d="M-6 45q6-5 12 0"/></g>
 <path d="M-22 30l11 ${stage===3?'-3':'3'}m22 0 11 -4"/>
 <ellipse cx="-29" cy="91" rx="11" ry="6" fill="#f3ac87"/><ellipse cx="29" cy="91" rx="11" ry="6" fill="#f3ac87"/>
 </g>${exhibits[stage]}</g></svg>`;
}
