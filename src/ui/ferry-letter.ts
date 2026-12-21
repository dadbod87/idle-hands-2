import {chapters,crossingEnding} from '../game/ferry-archive.ts';
import {COMMONS_STOPS} from '../game/town-expansion.ts';
import type {Room} from '../game/world.ts';
import './ferry-letter.css';

// Only authored text goes into the illustration. Resident names never enter markup.
const bell=`<svg viewBox="0 0 330 82" aria-hidden="true" focusable="false">
<defs><linearGradient id="bell-brass"><stop stop-color="#94572b"/><stop offset=".31" stop-color="#ffe6a0"/><stop offset=".65" stop-color="#d89f46"/><stop offset="1" stop-color="#754227"/></linearGradient></defs>
<g fill="none" stroke-linecap="round"><path stroke="#0b384a" stroke-width="4" d="M0 58Q24 47 42 54T87 48C107 33 91 28 85 42S111 70 137 47L161 19Q178 5 200 36T246 52Q264 35 274 49T330 39"/>
<path stroke="#59bdd0" stroke-width="2" d="M0 57Q24 46 42 53T87 47C107 32 91 27 85 41S111 69 137 46L161 18Q178 4 200 35T246 51Q264 34 274 48T330 38"/></g>
<g transform="rotate(13 165 40)" stroke="#513322" stroke-width="2">
<circle cx="165" cy="15" r="7" fill="none" stroke="#bc8539" stroke-width="5"/>
<path fill="url(#bell-brass)" d="M134 61C150 48 139 21 165 19C191 21 180 48 196 61Z"/>
<ellipse cx="165" cy="62" rx="31" ry="7" fill="#60422c" stroke="#dfae54" stroke-width="4"/>
<path fill="none" stroke="#ffe5a2" d="M144 51Q165 45 186 51M153 34Q155 27 160 26"/>
<path d="M165 30l5 7-5 7-5-7z" fill="#5daec2"/></g></svg>`;

export function ferryLetter(page:HTMLElement,index:number,go:(room:Room,id:string)=>void,explore:()=>void,trade?:{material:string;start:()=>void}){
 const chapter=chapters[index];
 const finished=index===-1;
 if(!finished&&!chapter)return;
 const [id,title,passage]=chapter??['commons-meadow','Keeper of the Crossing',crossingEnding];
 const bench=id==='bench';
 const destination=bench?'the work bench':COMMONS_STOPS.find(s=>s.id===id)!.name;
 page.className='ferry-letter';
 page.innerHTML=bell;
 const label=document.createElement('small');
 label.textContent=finished?'The last ferry · Epilogue':'The last ferry · '+(index+1)+' of '+chapters.length;
 const heading=document.createElement('h3');
 heading.textContent=title;
 const text=document.createElement('p');
 text.textContent=passage;text.dataset.spoken=finished?'ending':'chapter'+index;
 const walk=document.createElement('button'),leave=document.createElement('button');
 walk.type=leave.type='button';
 walk.textContent=finished?'Hunt Stormhart · South meadow':'Walk to '+destination;
 walk.onclick=()=>go(bench?'workshop':'square',id);
 leave.textContent='Explore on my own';
 leave.onclick=explore;
 const hint=document.createElement('small');
 hint.textContent=finished?'All five letters are in your Atlas.':'Open Atlas to pick up the trail again.';
 const story=document.createElement('div');
 story.className='letter-story';
 story.append(label,heading,text);
 page.append(story);
 if(trade){
  const start=document.createElement('button');
  start.type='button';start.className='letter-trade';
  start.textContent='Mara’s planter · Find '+trade.material;
  start.onclick=trade.start;
  page.append(start);
 }
 page.append(walk);
 if(finished){
  const garden=document.createElement('button');
  garden.type='button';garden.textContent='Tend lantern flowers · Willow meadow';
  garden.onclick=()=>go('square','commons-west');
  page.append(garden);
 }
 page.append(leave,hint);
}
