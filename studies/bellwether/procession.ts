// Each bound ledger from the third onward sponsors one voyage.
export type Fleet={launched:number;moored:number|null};
export const fleet=():Fleet=>({launched:0,moored:null});
export const sponsors=(books:number,f:Fleet)=>Math.max(0,books-2-f.launched);
export const colors=[
 ['Madder','#d15b46','#ffcf83'],['Lagoon','#167578','#a7f5d6'],
 ['Plum','#794572','#f7bbcd'],['Cobalt','#305e9e','#ffea98']
] as const;
export const rigs=['Swallow','Moth','Sunfish'];
export const boats=colors.length*rigs.length;
export const name=(n:number)=>colors[n%4][0]+' '+rigs[n%3];
export function neighbors(i:number){
 return [i-1,i+1,i-4,i+4].filter(j=>j>=0&&j<16&&(Math.abs(i-j)===4||(i>>2)===(j>>2)));
}
const triples:number[][]=[];
for(let i=0;i<16;i++){
 const cells=neighbors(i);
 for(let a=0;a<cells.length;a++)for(let b=0;b<a;b++)triples.push([i,cells[a],cells[b]]);
}
export function layout(round:number){
 let seed=(round+1)>>>0;
 function roll(n:number){
  seed=(seed+0x9e3779b9)>>>0;
  let x=seed;
  x=Math.imul(x^(x>>>16),0x21f0aaad);
  x=Math.imul(x^(x>>>15),0x735a2d97);
  return ((x^(x>>>15))>>>0)%n;
 }
 const options=[...triples];
 for(let i=options.length-1;i>0;i--){
  const j=roll(i+1);
  [options[i],options[j]]=[options[j],options[i]];
 }
 const answer=Array<number>(16).fill(-1),clues=[...answer];
 function place(group:number,start:number):boolean{
  if(group===4)return true;
  for(let j=start;j<options.length;j++){
   const row=options[j];
   if(row.some(i=>answer[i]!==-1))continue;
   for(const i of row)answer[i]=group;
   if(place(group+1,j+1)){
    clues[row[roll(3)]]=group;
    return true;
   }
   for(const i of row)answer[i]=-1;
  }
  return false;
 }
 if(!place(0,0))throw Error('No stowage layout');
 for(let i=0;i<16;i++)if(answer[i]===-1)clues[i]=-2;
 return {answer:answer.map(x=>x===-1?-2:x),clues};
}
export function packed(round:number,cells:number[]){
 if(!Array.isArray(cells)||cells.length!==16)return false;
 const {clues}=layout(round);
 for(let i=0;i<16;i++){
  if(clues[i]!==-1?cells[i]!==clues[i]:!Number.isInteger(cells[i])||cells[i]<0||cells[i]>3)return false;
 }
 for(let k=0;k<4;k++){
  const group=cells.flatMap((x,i)=>x===k?[i]:[]);
  if(group.length!==3||!group.some(i=>neighbors(i).filter(j=>cells[j]===k).length===2))return false;
 }
 return true;
}
export function launch(f:Fleet,books:number,round:number,cells:number[]){
 if(!sponsors(books,f)||f.launched!==round||!packed(round,cells))return f;
 return {launched:round+1,moored:round%boats};
}
export function vessel(n:number){
 const [,d,l]=colors[n%4];
 const rig=n%3;
 const sail=[
 'M0-84 Q-5-48-61-22 L-2-22Z M7-76 Q25-37 52-27 L7-22Z',
 'M-3-83 Q-57-77-51-17 L-3-25Z M6-83 Q60-77 54-17 L6-25Z',
 'M-37-81 L37-81 Q54-56 38-29 Q0-39-38-29 Q-54-56-37-81Z'
 ][rig];
 const mark=['M-31-36l11 3 11-13-9 4-1-8-4 11Z','M-32-58l14 8-3-14 10 16-12 10Z M35-58l-14 8 3-14-10 16 12 10Z','M0-75l6 12 14 6-14 6-6 12-6-12-14-6 14-6Z'][rig];
 return `<g stroke="#382d2b" stroke-width="3" stroke-linejoin="round">
 <ellipse rx="71" ry="9" cy="14" fill="#175958" stroke="none" opacity=".43"/>
 <path d="M-78 10Q-55 18-20 17M30 17Q61 15 79 9" fill="none" stroke="#b5f2dd"/>
 <path d="M1 0V-99M-46-82H44" stroke-width="5"/><path d="M2-100l32 5-32 8Z" fill="${l}"/>
 <path d="${sail}" fill="${d}"/><path d="${mark}" fill="${l}" stroke="none"/>
 <path d="M-69-13Q-54 16-32 13H37Q56 10 70-15Q2-4-69-13Z" fill="#774332"/>
 <path d="M-62-6Q0 5 63-7" fill="none" stroke="${l}"/>
 ${[-52,-34,-16,18,36,54].map(x=>`<circle cx="${x}" cy="-12" r="5" fill="${l}"/>`).join('')}</g>`;
}
