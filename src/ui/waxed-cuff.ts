import {cuffGrade,cuffPattern,drawFit,readCuff,sewCuff,type Cuff,type Face,type Thread} from '../game/waxed-cuff.ts';
import type {LoomHost} from './loom.ts';
import {RelicCard,type WearChoice} from './relic-card.ts';
import './waxed-cuff.css';

export type CuffChoice=Cuff&WearChoice&{turn:()=>boolean};
const ns='http://www.w3.org/2000/svg';
const colors={amber:'#ffc357',teal:'#63dec5'};
const names={swift:'Swift stitch',stride:'Walking stitch'};
export function cuffBenefit(c:Cuff){
 const fit=drawFit({...c,state:'worn'});
 return c.face==='swift'?Math.round(fit.seconds*1000)+' ms draw':fit.radius+' tiles to move while drawing';
}
function cuffArt(c:Cuff){
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 60 54');svg.setAttribute('aria-hidden','true');
 const swift=c.face==='swift',tint=swift?colors.amber:colors.teal;
 const trim=c.quality===2?'#ffe49b':'#bd8052';
 svg.innerHTML=`<g transform="rotate(-15 30 27)" stroke="#172728" stroke-linejoin="round" stroke-width="2">
 <path d="M10 10Q30 0 50 10L53 41Q31 57 7 41Z" fill="${swift?'#a44d29':'#136a66'}"/>
 <path d="M10 10Q31 0 50 10Q30 24 10 10Z" fill="#341f26"/>
 <path d="M9 13Q30 27 51 13L51 19Q30 33 9 19ZM7 34Q30 48 53 34V41Q30 56 7 41Z" fill="${trim}"/>
 <path d="M11 23L15 32L19 26M41 24L45 32L49 22" fill="none" stroke="${tint}"/>
 <path d="M20 24L30 18L40 24V35L30 41L20 35Z" fill="${tint}"/>
 <path d="${swift?'M32 22L24 31H30L28 37L36 27H30Z':'M24 33Q29 20 36 25Q36 36 24 33Z'}" fill="#27423d" stroke="none"/>
 <path d="M15 10Q24 6 36 8" fill="none" stroke="#f4c985"/></g>`;
 return svg;
}
export function cuffPortrait(avatar:SVGSVGElement,c:Cuff){
 const art=cuffArt(c);
 art.setAttribute('x','43');art.setAttribute('y','47');
 art.setAttribute('width','14');art.setAttribute('height','13');
 art.dataset.outfitLayer='waxed-cuff';avatar.append(art);
}
export function cuffCard(refresh:()=>void){
 const card=new RelicCard<CuffChoice>(refresh,{
  name:'Waxed cuff',style:'cuff-card',source:'Nell’s loom · Hollow wax',icon:cuffArt,
  rarity:c=>(c.quality===2?'Fine':'Woven')+' · '+names[c.face],
  comparison:c=>(c.state==='worn'?'Bow · ':'Wear for ')+cuffBenefit(c)+(c.face==='swift'?' (usual 380 ms)':' (usual 0.18)'),
 });
 const turn=document.createElement('button');
 turn.type='button';turn.textContent='Turn cuff';
 card.root.append(turn);
 return {root:card.root,paint(c?:CuffChoice){
  card.paint(c);
  turn.onclick=()=>{
   if(!turn.isConnected||!c)return;
   const ok=c.turn();refresh();
   if(!ok)turn.textContent='Check Bag';
  };
  turn.textContent=c?.face==='swift'?'Turn to walking stitch':'Turn to swift stitch';
 }};
}

// The offcut folds in on itself. Match both borders to the sample.
export function cuffLesson(h:LoomHost){
 const grade=cuffGrade(h.store);
 if(!grade||readCuff(h.store))return;
 const link=document.createElement('button');
 link.type='button';link.className='destination';link.textContent='Weave a waxed cuff';
 link.onclick=()=>{
  if(!link.isConnected||!h.active()||cuffGrade(h.store)!==grade||readCuff(h.store))return;
  h.open('Waxed cuff');
  const frame=document.createElement('section'),sample=document.createElement('div');
  frame.className='wax-loom';sample.className='wax-strip';sample.setAttribute('aria-hidden','true');
  const words=document.createElement('p'),note=document.createElement('p'),row=document.createElement('div');
  words.textContent='“A bit of your candle and the end of your rug. I’ve billed the bear.”';
  note.role='status';row.className='wax-actions';
  frame.append(words,sample,note,row);h.body.append(frame);
  const stitches:Thread[]=[];
  function add(label:string,run:()=>void){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.onclick=()=>{if(b.isConnected&&h.active())run();};
   row.append(b);return b;
  }
  const paint=()=>{
   sample.replaceChildren();
   for(const [i,t] of cuffPattern.entries()){
    const tile=document.createElement('i');
    tile.style.setProperty('--yarn',colors[t]);
    tile.dataset.laid=String(i<stitches.length);sample.append(tile);
   }
   const next=cuffPattern[stitches.length];
   note.textContent=next?'Pass '+next+' thread · '+stitches.length+' of 4 stitched.':'Choose the outer face. Turn it any time in Bag → Gear.';
  };
  for(const t of ['amber','teal'] as const)add(t==='amber'?'Amber thread':'Teal thread',()=>{
   const next=cuffPattern[stitches.length];
   if(t!==next){note.textContent='The shuttle caught. Try '+next+' thread.';return;}
   stitches.push(t);h.sound('shuttle-pass');paint();
   if(stitches.length!==cuffPattern.length)return;
   row.replaceChildren();
   for(const face of ['swift','stride'] as Face[]){
    const cuff:Cuff={quality:grade,state:'worn',face};
    const choose=add(names[face]+' · '+cuffBenefit(cuff),()=>{
     if(!sewCuff(h.store,grade,stitches,face)){
      note.textContent='Check Gear and reopen the loom. The cuff did not change.';return;
     }
     h.refreshSash();h.sound('warp-set');row.replaceChildren();
     note.textContent='Waxed cuff worn · '+cuffBenefit(cuff)+'. Try the field bow at the Pumpworks.';
     add('Back to Nell',h.back).focus();
    });
    choose.prepend(cuffArt(cuff));
   }
   row.querySelector('button')?.focus();
  });
  paint();row.querySelector('button')?.focus();
 };
 return link;
}
