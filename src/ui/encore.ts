import {strike,type Song,type Bell} from '../game/encore.ts';
import './encore.css';

type Host={
 partner?:string;body:HTMLElement;open:(title:string)=>void;back:()=>void;
 live:()=>boolean;note:(i:number)=>void;lunch?:(()=>void);
};
const digits=(s:string)=>s.split('').join(' · ');
export function encore(song:Song,host:Host){
 host.open('Beach encore');
 const root=document.createElement('section');root.className='encore';
 const clue=document.createElement('div');clue.className='encore-clue';
 const seal=document.createElement('img');seal.alt='';seal.src='/art/quay/paddler.svg';
 const tell=document.createElement('p');
 const phrase=document.createElement('strong');
 phrase.textContent=digits(song.send);phrase.dataset.tell='';
 const who=host.partner||'your friend';
 tell.append('Read to '+who,phrase);
 clue.append(seal,tell);
 const label=document.createElement('p');label.textContent='Play '+who+'’s numbers below.';
 const keys=document.createElement('div');keys.className='encore-bells';
 const status=document.createElement('p');
 status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const help=document.createElement('p');help.hidden=true;
 let played='',playing=false;
 function button(text:string,action:()=>void){
  const b=document.createElement('button');
  b.type='button';b.textContent=text;b.onclick=action;return b;
 }
 const ask=button('Ask Iona',()=>{
  help.hidden=false;help.textContent='Iona’s hint · Play '+digits(song.play)+'.';
 });
 const replay=button('Play both parts',perform);
 const leave=button('Back to beach',host.back);
 const controls=document.createElement('div');controls.className='encore-tools';
 controls.append(ask,replay,leave);
 if(host.lunch)controls.append(button('Lunch break',host.lunch));
 const buttons=([1,2,3] as Bell[]).map(n=>{
  const word=['Low','Mid','High'][n-1];
  const key=button(n+' · '+word,()=>{
   if(!host.live()){status.textContent='This tune has ended. Head back to the beach.';return;}
   if(playing)return;
   if(played===song.play){
    host.note(n-1);
    status.textContent='Free play · '+n+' · '+word;
    return;
   }
   host.note(n-1);
   played=strike(song,played,n);
   if(played===song.play){
    seal.src='/art/quay/secretary.svg';
    label.textContent='The seal bows. The gulls demand a refund.';
    help.hidden=ask.hidden=true;replay.hidden=false;
    status.textContent='Your part is complete! '+digits(played);
    replay.dataset.score=song.first?song.send+song.play:song.play+song.send;
    replay.focus({preventScroll:true});
   }else status.textContent=played?played.length+'/3 correct · '+digits(played):'0/3 · Sour note! Try again.';
  });
  key.dataset.bell=String(n);
  const art=document.createElement('img');art.src='/art/quay/answer.svg';art.alt='';
  key.prepend(art);
  keys.append(key);return key;
 });
 async function perform(){
  if(playing)return;
  playing=true;
  replay.setAttribute('aria-disabled','true');
  for(const key of buttons)key.setAttribute('aria-disabled','true');
  const score=replay.dataset.score!;
  for(const mark of score){
   if(!root.isConnected||!host.live())break;
   const index=Number(mark)-1;
   buttons[index].classList.add('ring');
   host.note(index);
   await new Promise(resolve=>setTimeout(resolve,340));
   buttons[index].classList.remove('ring');
   await new Promise(resolve=>setTimeout(resolve,90));
  }
  replay.removeAttribute('aria-disabled');
  for(const key of buttons)key.removeAttribute('aria-disabled');
  playing=false;
  if(root.isConnected&&host.live())status.textContent='Your turn. Play any tune you like.';
 }
 root.addEventListener('keydown',event=>{
  if(!/^[123]$/.test(event.key)||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  event.preventDefault();event.stopPropagation();
  if(!event.repeat)buttons[Number(event.key)-1].click();
 });
 replay.hidden=true;
 status.textContent='0/3 · Playing alone? Ask Iona.';
 root.append(clue,label,keys,status,help,controls);host.body.append(root);
 buttons[0].focus({preventScroll:true});
}
