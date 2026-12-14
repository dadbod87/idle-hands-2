import type {Deed} from './title-office.ts';

export const biscuitKey=(owner:string)=>'ih2:biscuit-inquest:v1:'+encodeURIComponent(owner);
export const testimony=[
 'I delivered the tin at eight sharp. It was on the shelf when the eighth bell stopped. I counted twice.',
 'At ten I found an empty shelf. I filed a complaint at ten past ten. I was still hungry at eleven.',
 'The flour trail ends under a piece of furniture built for two. There was no flour on the boot rack.',
 'I sat on the bench. Something under me rattled when I crossed my legs. The stool has an alibi.',
 'Only Pip, the mouse and the Bailiff had keys. Pip was signing for a delivery with me when the tin moved.',
 'The paw prints were mine. I moved the bench to find the tin. Whoever moved the tin left a tiny tail print in the flour.',
] as const;
export const inquiries=[
 {question:'The culprit moved the tin on an hour bell. Which one?',answers:['Eight','Nine','Ten'],right:1,
  hint:'One witness saw the tin after a bell. The other found it gone by ten.'},
 {question:'Where did the flour trail end?',answers:['Under the bench','Behind the boot rack','Under the stool'],right:0,
  hint:'Count seats, not legs. Marlow has already tested the furniture.'},
 {question:'Who used the key at nine?',answers:['Pip','The Bailiff','The tenant'],right:2,
  hint:'Check the size of the tail print. The Bailiff was looking for the tin too.'},
] as const;
const solution=inquiries.map(q=>q.right).join('');
export function biscuitProgress(signed:boolean[],raw:string|null){
 const saved=raw&&solution.startsWith(raw)?raw:'';
 let solved=0;
 while(solved<saved.length&&signed[2*solved]&&signed[2*solved+1])solved++;
 const missing=[solved*2,solved*2+1].filter(i=>i<testimony.length&&!signed[i]);
 return {solved,missing,question:inquiries[solved],saved};
}
export function biscuitDeed(signed:boolean[],raw:string|null):Deed{
 const {solved}=biscuitProgress(signed,raw);
 return {id:'biscuits',name:'Licensed Biscuit Inspector',earned:solved===inquiries.length,
  story:'By order of the court, every batch must be sampled twice. The first sample might be a fluke.',
  goals:[{label:'Solve the missing tin in Furniture plans',have:solved,need:inquiries.length}]};
}
