import type {State,Trio} from './coast.ts';
export type Livery={dye:number;mark:number;cut:number};
export const dyes=[
 ['Cedar','#ab413b','#fff0b5',0],['Kelp','#1d695a','#fff3be',0],
 ['Bluebell','#3d5097','#ffeaa1',1],['Heather','#72416a','#ffdbc5',2],
 ['Honeycomb','#ffbc54','#523025',4],['Sea glass','#7ee0cf','#194c51',6],
 ['Cloudberry','#e67046','#402433',9],['Midnight','#242947','#f6cb65',14]
] as const;
export const emblems=[
 ['Compass',0,'M0-18L4-5 15 0 4 4 0 18-4 4-15 0-4-5Z'],
 ['Sprout',0,'M-1 15V2Q-14 3-15-12Q0-11 1-2Q4-15 16-15Q15 0 3 1L2 15Z'],
 ['Wave',1,'M-17 10Q-4 12-2-2Q0-16 15-9Q7-10 9-4Q15-4 18 6Q8 2 5 8Q-3 17-17 10Z'],
 ['Swallow',3,'M-17-11Q-6-10 0-2Q6-10 17-11L6 1 2 3 6 14 0 9-6 14-2 3-6 1Z'],
 ['Beacon',5,'M-8 15L-4-3H4L8 15ZM-6-5V-10H6V-5ZM-9-12L0-18 9-12ZM-9-8L-18-12V-4ZM9-8L18-12V-4Z'],
 ['Antlers',8,'M-1 14L-4 4-14-1-16-14-11-4-7-2-9-16-4-8-3-2 0 1 3-2 4-8 9-16 7-2 11-4 16-14 14-1 4 4 1 14Z'],
 ['Crescent',12,'M7-16A17 17 0 1 0 15 8Q-8 9 7-16ZM10-11L12-5 17-4 12-2 10 3 8-2 3-4 8-5Z'],
 ['Kraken',18,'M-8-3Q-12-17 0-17Q12-17 8-3Q10 7 17-3Q18 9 8 5Q15 16 17 6Q20 21 4 10L0 16-4 10Q-20 21-17 6Q-15 16-8 5Q-18 9-17-3Q-10 7-8-3ZM-6-6L-1-3-2 0-6-2ZM6-6L1-3 2 0 6-2Z']
] as const;
export const cuts=[
 ['Point',0,'M-25-30H25V21L0 39-25 21Z'],
 ['Fork',2,'M-25-30H25V37L0 20-25 37Z'],
 ['Round',7,'M-25-30H25V11A25 25 0 0 1-25 11Z']
] as const;
export const seals=(s:State)=>s.guild.reduce((a,b)=>a+b,0);
export function permits(l:Livery,n:number){
 return !!l&&[l.dye,l.mark,l.cut].every(i=>Number.isInteger(i)&&i>=0)&&
  dyes[l.dye]?.[3]<=n&&emblems[l.mark]?.[1]<=n&&cuts[l.cut]?.[1]<=n;
}
export function banner(l:Livery){
 const [,cloth,silk]=dyes[l.dye],shape=cuts[l.cut][2];
 return `<g stroke-linejoin="round"><path d="${shape}" fill="${cloth}" stroke="#352632" stroke-width="3"/>
 <path d="${shape}" transform="scale(.86 .87)" fill="none" stroke="${silk}" stroke-width="1.4"/>
 <path fill-rule="evenodd" d="${emblems[l.mark][2]}" fill="${silk}"/>
 <path d="M-31-31H31" stroke="#473432" stroke-width="6" stroke-linecap="round"/>
 <path d="M-31-32H31" stroke="#dda95c" stroke-width="2"/></g>`;
}
const sum=(list:Trio)=>list.reduce((a,b)=>a+b,0);
export function guildJobs(s:State){
 const [trade,glass,sea]=s.guild;
 const job=(name:string,task:string,done:number,need:number)=>({name,task,done,need,ready:done>=need});
 return [
  job('Chandlers','Ledgers bound',s.book,trade+1+Math.floor(trade/3)),
  job('Glaziers','Panels fired',s.glass.completed,glass+1+Math.floor(glass/2)),
  job('Sounders','Vault points',sum(s.wins)+sum(s.medals),2*(sea+1)+Math.floor(sea/2))
 ];
}
export function nextUnlock(total:number){
 const all:[string,number][]=[...dyes.map(([n,,,v]):[string,number]=>[n+' dye',v]),
  ...emblems.map(([n,v]):[string,number]=>[n+' crest',v]),...cuts.map(([n,v]):[string,number]=>[n+' cut',v])];
 const next=all.filter(([,v])=>v>total).sort((a,b)=>a[1]-b[1]);
 if(!next.length)return 'All 192 designs unlocked. Further orders still pay supplies.';
 return 'At '+next[0][1]+' seals · '+next.filter(([,n])=>n===next[0][1]).map(([name])=>name).join(' and ');
}
