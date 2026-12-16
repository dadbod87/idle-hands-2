import {badgeURL} from '../art/field-imprint.ts';
import {names} from '../game/field-imprint.ts';
import {illustrate} from '../art/inkwood-wildlife.ts';
import {animals,findTrack,markSketch,readSketches,sightings,type Animal,type Site} from '../game/inkwood-wildlife.ts';
import type {TownClimate} from '../game/town-climate.ts';

type Host={
 body:HTMLElement;storage:Pick<Storage,'getItem'|'setItem'>;
 open:(title:string)=>void;sky:()=>TownClimate|null;
 walk:(site:Site,arrival:()=>void)=>void;at:(site:Site)=>boolean;
 changed:()=>void;
 pattern?:(id:Animal)=>{tip:string;label:string;go:()=>void}|undefined;
};
const labels={lookout:'Birdwatching sign',trailhead:'Inspection stump','old-sign':'Retired post'};

function plate(id:Animal){
 const picture=document.createElement('canvas');
 picture.width=288;picture.height=240;picture.setAttribute('role','img');
 picture.setAttribute('aria-label',sightings[id].name);
 picture.style.cssText='display:block;width:min(100%,180px);height:auto;margin:0 auto;background:radial-gradient(ellipse at 36% 33%,#fff6d9,#e4c484);border-radius:50%;border:3px double #9c6535';
 const c=picture.getContext('2d')!;
 c.scale(2,2);illustrate(c,id);return picture;
}
export function sketchLink(h:Host,place:Site|'journal',observeNow=false){
 const book=readSketches(h.storage);
 if(!book)return;
 if(place!=='journal'&&place!=='lookout'&&(!book.active||sightings[book.active].site!==place))return;
 const say=(text:string)=>{
  const p=document.createElement('p');p.textContent=text;h.body.append(p);return p;
 };
 const button=(label:string,action:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.className='destination';
  b.textContent=label;b.onclick=action;h.body.append(b);
 };
 const report='The trail record changed or could not be saved. Reopen the sketchbook to check.';
 function show(){
  const current=readSketches(h.storage);
  h.open('Inkwood sketchbook');
  if(!current){say(report);return;}
  const {active,pages}=current;
  const latest=pages.at(-1);
  const plan=latest&&!active&&h.pattern?.(latest);
  if(latest&&plan){
   const badge=document.createElement('img');
   badge.src=badgeURL(latest);badge.alt='';badge.width=52;badge.height=52;
   badge.style.cssText='float:left;margin:0 10px 4px 0';
   h.body.append(badge);
   say(names[latest]+' · '+plan.tip);
   button(plan.label,plan.go);
  }
  const travel=(site:Site)=>button('Walk to '+labels[site],()=>h.walk(site,show));
  if(active){
   const animal=sightings[active];
   if(h.at(animal.site)){
    h.open(animal.name);
    h.body.append(plate(active));say(animal.cue);
    const status=say('');status.setAttribute('role','status');
    const observe=()=>{
     if(!h.at(animal.site)||!markSketch(h.storage,current,active,animal.site)){status.textContent=report;return;}
     h.changed();show();
    };
    const wrong=()=>{status.textContent=animal.wrong;};
    if(active==='fox')button(animal.miss,wrong);
    button(animal.action,observe);
    if(active!=='fox')button(animal.miss,wrong);
    return;
   }
   say('Fresh tracks · '+animal.trail);
   for(const site of ['trailhead','old-sign'] as const){
    if(h.at(site))say('Nothing here but your own footprints. Try the other landmark.');
    else travel(site);
   }
  }else if(pages.length<animals.length){
   if(h.at('lookout')){
    say('The birdwatching committee has noticed things that are not birds. Its remit is expanding.');
    button('Look for fresh tracks',()=>{
     const sky=h.sky();
     const id=sky&&findTrack(current,sky,Math.random());
     if(!id||!h.at('lookout')||!markSketch(h.storage,current,id,'lookout')){say(report);return;}
     h.changed();show();
    });
   }else{
    say('Start at the birdwatching sign. Check the ground for tracks and follow the clue. A trail waits for you, even through a change of weather.');
    travel('lookout');
   }
  }else say('Honorary Underbrush Inspector · All three subjects have approved their likenesses. One in slime.');
  say('Field sketches · '+pages.length+' / '+animals.length);
  for(const id of [...pages].reverse()){
   h.body.append(plate(id));say(sightings[id].name+' · '+sightings[id].note);
  }
 }
 if(observeNow&&book.active&&sightings[book.active].site===place&&h.at(place)){show();return;}
 button('Inkwood sketchbook · '+book.pages.length+' / '+animals.length,show);
}
