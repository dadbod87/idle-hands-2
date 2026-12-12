import type {State} from './coast.ts';
export const friends=[
 ['Pipkin','Chart all three tide marks','A sandpiper who insists your boots are hiding shrimp.'],
 ['Sorrel’s frog','Bind a ledger','Sings in the rain. Stops the moment anyone asks.'],
 ['Kiln moth','Fire a glass panel','Drawn to warm panes and other people’s lamps.'],
 ['Bell crab','Escape the vault with a charter','Carries a bell it has absolutely never stolen.'],
 ['Kite carp','Launch a festival boat','A patchwork wind sock that swims against the breeze.'],
 ['Lamp fox','Restore all three pier projects','Knows which houses leave the porch light on.'],
 ['Moon kite','Collect all twelve sails','Woven from the last strip of every procession sail.']
] as const;
export function unlocked(s:State){
 return [s.survey.length===3,s.book>0,s.glass.completed>0,s.medals.some(v=>v>0),s.fleet.launched>0,s.restored===3,s.fleet.launched>=12];
}
export function companion(s:State,id:number){
 if(!Number.isInteger(id)||id< -1||id>=friends.length||(id>=0&&!unlocked(s)[id]))return s;
 const next=id===-1?null:id;
 return next===s.friend?s:{...s,friend:next};
}
export const flying=(i:number)=>[2,4,6].includes(i);
export function portrait(i:number){
 const eye='<circle cx="7" cy="-5" r="2.5" fill="#202c2a" stroke="none"/><circle cx="7.7" cy="-6" r=".85" fill="white" stroke="none"/>';
 const wing=(body:string)=>[-1,1].map(k=>'<g transform="scale('+k+' 1)">'+body+'</g>').join('');
 const drawings=[
  '<path d="M-5 3l-2 7h4M3 3l2 7h5" fill="none" stroke="#773e23"/><path fill="#fff4d4" d="M-16-2l7 1Q-6-5-2-4Q2-16 10-9Q17 0 4 5Q-6 8-16-2Z"/><path fill="#b87248" d="M-11-1Q-2-7 3 0Q-2 6-11-1Z"/><path d="M12-5l9 2-9 1" fill="#de8739"/>'+eye,
  '<path fill="#91b643" d="M-12 0Q-18 3-11 7L-15 10H15L11 7Q18 1 11-1Q14-10 7-10Q3-11 1-6H-2Q-5-13-11-8Z"/><ellipse cy="4" rx="8" ry="5" fill="#f3dc8c"/>'+wing(eye)+'<path d="M-5 0Q0 4 6 0" fill="none"/>',
  wing('<g class="fin"><path fill="#eb9f52" d="M0-3Q22-23 17-4Q16 1 9 1Q18 13 6 12L0 5Z"/><path fill="#ffedb0" d="M4-3l9-6-3 7Z"/><circle cx="8" cy="7" r="2" fill="#673352"/></g>')+'<path d="M-6-13L0-5 6-13" fill="none"/><ellipse rx="3" ry="9" fill="#79516a"/>',
  wing('<path fill="#ee7652" d="M7 3Q13 3 16-3Q21-5 17-11L14-6 11-11Q6-5 11-3Z"/><path d="M4 5l6 6M8 3l8 5"/>')+'<ellipse rx="11" ry="7" cy="2" fill="#ef7951"/>'+wing(eye)+'<path fill="#ffce51" d="M-4 7Q0-6 4 7Z"/>',
  '<path fill="#ee8054" d="M-9-2l-10-6 3 8-3 8-10-5 10 5 10-6Q5 17 15 0Q8-16-9-2Z"/><path d="M1-7Q-4 0 1 7M7-7Q3 0 7 6" fill="none" stroke="#ffe297"/><g transform="translate(3 4)">'+eye+'</g>',
  '<path fill="#d07833" d="M-7 7Q-20 7-18-10L-5-1 1-3 0-14 7-9 14-13 13-4 17 0 10 4 8 10H-6Z"/><path fill="#ffefc5" d="M-18-10l7 5-5 3ZM3 1l10-2-4 9Z"/>'+eye+'<circle cx="12" cy="6" r="4" fill="#ffdb63"/>',
  wing('<path d="M1-6L19-14 15 0Q4 1 1 9Z" fill="#5474b2"/><path d="M5-6l8-4-4 7Z" fill="#9ff3e5"/><path d="M12 0Q17 7 12 13" stroke="#f2b958" fill="none"/>')+'<path fill="#ffe19a" d="M0-13L6-2 0 11-6-2Z"/>'
 ];
 return '<g stroke="#372f32" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+drawings[i]+'</g>';
}
