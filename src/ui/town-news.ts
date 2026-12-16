import {honeyVisitor} from '../art/honey-visitor.ts';
import {townNews,type NewsStop} from '../game/inkwood-news.ts';
import {inkwoodNest} from '../art/inkwood-nest.ts';
import {illustrate} from '../art/inkwood-wildlife.ts';
import {stampPortrait} from '../art/tiny-tea.ts';
import {readRound} from '../game/tiny-tea.ts';
import {capState} from '../game/counterclerk.ts';
import {pearlPrize} from '../art/counterclerk.ts';

export function localGreeting(id:string,name:string|undefined,store:Pick<Storage,'getItem'|'setItem'>,die?:import('../game/inkwood-wildlife.ts').Animal){
 const news=townNews(id,name,store,die);
 if(!news)return null;
 const note=document.createElement('p');
 note.className='inkwood-news';
 if(news.picture==='postcard'){
  const card=document.createElement('img');
  card.src='/art/river/post-boat.svg';card.alt='The post boat at sunset';
  card.width=108;card.height=90;note.append(card);
 }else{
  const art=document.createElement('canvas');
  art.width=192;art.height=160;art.setAttribute('aria-hidden','true');
  const c=art.getContext('2d');
  if(c){
   switch(news.picture){
    case 'honey':honeyVisitor(c);break;
    case 'nest':c.scale(192/112,192/112);inkwoodNest(c,true);break;
    case 'pearl':c.translate(-174,-132);c.scale(540/192,276/160);pearlPrize(c);break;
    case 'stamp':art.width=300;art.height=154;stampPortrait(c,readRound(store)?.bag??null,capState(store)==='worn');break;
    default:c.scale(4/3,4/3);illustrate(c,news.picture);
   }
   note.append(art);
  }
 }
 note.append(document.createTextNode('“'+news.line+'”'));
 return {note,visit:news.visit};
}

export function followNews(visit:NewsStop,walk:(id:NewsStop)=>void){
 const button=document.createElement('button');
 button.type='button';button.className='destination';
 button.textContent={
  wax:'Walk home to the candle bench',
  hollow:'Walk to the Hollow for honey moths',
  clerk:'Ask Marlow about the worm',
  caretaker:'Visit Jun about the nest',
  lookout:'Walk to the birdwatching sign',
  cafe:'Take Stamp to the café',
  bridge:'Walk to the bridge with your belt light',
  'post-boat':'Preview the captain’s sunset',
 }[visit];
 button.onclick=()=>walk(visit);
 return button;
}
