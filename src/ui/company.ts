import type {PondNote} from '../audio/pond-bells.ts';
import {nightPostPanel} from './night-post.ts';
import {showMill} from './river-mill.ts';
import {drownedPath} from './drowned-path.ts';
import {wickPhase,wickTarget,closeToWick,WICK_ROUTES,type WickGarden} from '../game/wick-garden.ts';
import {questStep,RESOURCE_IDS,RECIPES,type WorkshopState} from '../game/live-workshop.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import {COMMONS_PATHS,COMMONS_PONDS,COMMONS_STOPS,COMMONS_TREES} from '../game/town-expansion.ts';
import type {Room,Point} from '../game/world.ts';

const headers={'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'};
import {chapters,storyArchive} from '../game/ferry-archive.ts';
const side=[['commons-west','Willow meadow'],['commons-meadow','South meadow'],['commons-green','East Commons']] as const;
function chart(marks:Set<string>,point?:Point){
 const canvas=document.createElement('canvas');
 canvas.width=768;canvas.height=576;canvas.style.cssText='display:block;width:100%;max-width:440px;margin:10px auto;border:2px solid #a78550;border-radius:10px';
 const g=canvas.getContext('2d')!;
 g.scale(6,6);g.fillStyle='#182e37';g.fillRect(0,0,128,96);
 g.strokeStyle='#415156';g.lineWidth=.15;g.beginPath();
 for(let i=0;i<192;i++){
  const x=i%16*8,y=Math.floor(i/16)*8;
  g.strokeRect(x,y,8,8);if(marks.has(String(i)))g.rect(x,y,8,8);
 }
 g.save();g.clip();g.fillStyle='#88ae79';g.fillRect(0,0,128,96);
 g.fillStyle='#debe82';for(const rect of COMMONS_PATHS)g.fillRect(rect[0],rect[1],rect[2],rect[3]);
 g.fillStyle='#478c9b';for(const rect of COMMONS_PONDS)g.fillRect(rect[0],rect[1],rect[2],rect[3]);
 g.fillStyle='#355f4c';for(const p of COMMONS_TREES){g.beginPath();g.arc(p.x,p.y,.9,0,Math.PI*2);g.fill();}
 g.restore();
 const labels=[];
 for(const stop of COMMONS_STOPS)if(marks.has(stop.id)){
  labels.push(stop.name);const {x,y}=stop.point;
  g.fillStyle='#ffe69d';g.fillRect(x-1,y-1,2,2);
  g.font='bold 3.2px Georgia';g.textAlign='center';g.strokeStyle='#162c33';g.lineWidth=1;
  g.strokeText(stop.name,x,y-2);g.fillText(stop.name,x,y-2);
 }
 if(point){g.beginPath();g.arc(point.x,point.y,1.7,0,Math.PI*2);g.fillStyle='#fff';g.fill();g.strokeStyle='#a33620';g.lineWidth=.8;g.stroke();}
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Discovered landmarks · '+(labels.join(', ')||'none yet'));
 return canvas;
}
export async function readWick():Promise<WickGarden>{
 const r=await fetch('/api/town/atlas',{headers,cache:'no-store'});
 if(!r.ok)throw Error();
 return (await r.json()).garden;
}
type Lesson={millWalk:(id:string)=>void;work:WorkshopState;walk:(room:Room,stop:string)=>void;open:(tool:'bag'|'journal')=>void;cue:(kind:PondNote|'gather')=>void};
export async function companyBook(body:HTMLElement,go:(room:Room,stop:string,postRoute?:boolean)=>void,point:Point|undefined,onGarden:(g:WickGarden)=>void,lesson?:Lesson,gardenFocus=false,millFocus=false,postFocus=false){
 const page=document.createElement('section');body.append(page);
 const note=(text:string,tag='p')=>{const p=document.createElement(tag);p.textContent=text;page.append(p);return p;};
 const action=(label:string,fn:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;page.append(b);};
 const status=note('Opening your chart…');
 try{
  const response=await fetch('/api/town/atlas',{headers,cache:'no-store'});
  if(response.status===401){window.location.replace('/');return;}
  if(!response.ok)throw Error();
  const {name,marks,garden,mill,location,now}=await response.json();
  onGarden(garden);
  if(!page.isConnected)return;
  const seen=new Set<string>(marks);
  const index=chapters.findIndex(([id])=>!seen.has(id));
  status.textContent=name+' · '+(index<0?'The last ferry · Epilogue':'The last ferry · '+(index+1)+' of '+chapters.length);
  if(index<0){
   note('Keeper of the Crossing','h3');
   note('Mara is teaching ten children to tie knots on the bank. She grins when she sees your bell. “Keep it. My brother will hear us coming.” The children strike the hull in unison. A ferry answers from the fog.').dataset.spoken='ending';
  }else{
   const [id,title,text]=chapters[index];
   note(title,'h3');note(text).dataset.spoken='chapter'+index;
   action('Walk to '+(id==='bench'?'the work bench':COMMONS_STOPS.find(s=>s.id===id)!.name),()=>go(id==='bench'?'workshop':'square',id));
   note('Follow the guided walk or explore on your own and check Atlas for clues.');
  }
  if(mill&&lesson)showMill(page,mill,location,millFocus,lesson.millWalk,()=>{
   page.remove();void companyBook(body,go,point,onGarden,lesson,false,true);
  });
  const letters=storyArchive(seen,garden.memories);
  if(letters.length){
   const archive=document.createElement('details');
   const label=document.createElement('summary');
   label.textContent='Ferry letters · '+letters.length+' unlocked';
   label.style.cssText='cursor:pointer;padding:10px 0;font-weight:bold';
   const menu=document.createElement('select');
   menu.setAttribute('aria-label','Choose a past letter');
   menu.style.cssText='width:100%;min-height:44px;font:inherit;padding:6px';
   for(const letter of letters)menu.add(new Option(letter.title,letter.key));
   const reader=document.createElement('div');
   const read=()=>{
    const letter=letters[menu.selectedIndex];
    const text=document.createElement('p');
    text.textContent=letter.text;text.dataset.spoken=letter.key;
    reader.replaceChildren(text);
   };
   menu.onchange=read;
   archive.ontoggle=()=>{if(archive.open)read();else reader.replaceChildren();};
   archive.append(label,menu,reader);page.append(archive);
  }
  if(lesson){
   const work=lesson.work;
   const step=questStep(work);
   if(!work.stats.planterPlacedAfterCraft){
    note('First trade · A window for Mara','h3');
    note('The ferryman wants something living in his sister’s window. Make a planter and give it a spot in your workshop until she returns.').dataset.spoken='lesson';
    const missing=RESOURCE_IDS.filter(id=>work.inventory[id]<RECIPES.planter.cost[id]);
    if(step.id==='gather'){
     note(RESOURCE_IDS.map(id=>id+' '+Math.min(work.inventory[id],RECIPES.planter.cost[id])+'/'+RECIPES.planter.cost[id]).join(' · '));
     const id=missing.find(resource=>work.nodes[resource].stock>0);
     if(id)action('Gather at the '+id+' depot',()=>lesson.walk('square',id));
     else note('Your depots are resting. Check Journal for replenishment while you explore.');
    }else if(step.id==='place'){
     note('Choose Arrange furniture in your Bag and find a nook for the planter.');
     action('Open my Bag',()=>lesson.open('bag'));
    }else if(work.job){
     note('Your bench is busy. Collect the finished work before starting another piece.');
     action('Check the Journal',()=>lesson.open('journal'));
    }else{
     note('Make the Optimistic planter and collect it after five seconds. Future planters take eight hours.');
     action('Make my first planter',()=>lesson.walk('workshop','bench'));
    }
   }else if(!work.stats.bridgeJobsStarted){
    note('A window for Mara · Complete. Your next project can help the bridge crew.');
    action('See town work',()=>lesson.open('journal'));
   }
  }
  const count=marks.filter((m:string)=>/^\d+$/.test(m)).length;
  note('Ledgerwick · '+count+' / 192 sectors','h3');
  page.append(chart(seen,point));
  note(point?'The white marker shows your position. Dark squares are unexplored.':'Step outside into town to see your position.');
  const next=side.find(([id])=>!seen.has(id));
  if(next){
   note('Side quest · A place for the fair','h3');
   note('Scout both meadows and the green for a new fairground. '+side.filter(([id])=>seen.has(id)).length+' of 3 surveyed.');
   action('Walk to '+next[1],()=>go('square',next[0]));
  }else note('Fairground scout · The committee chose East Commons. They liked the shade. And the short walk to lunch.');
  if(seen.has('commons-west')){
   const g:WickGarden=garden;
   const target=wickTarget(g,now);
   let latest=g;
   const send=async(kind:string)=>{
    const reply=await fetch('/api/town/wick',{headers,method:'POST',body:JSON.stringify({action:kind,revision:latest.revision})});
    if(!reply.ok)throw Error();
    latest=(await reply.json()).garden;
    onGarden(latest);
    return latest;
   };
   const gardenHeading=note('The keeper’s garden','h3');
   if(gardenFocus&&!postFocus)requestAnimationFrame(()=>gardenHeading.scrollIntoView({block:'start'}));
   note(g.lantern?'Lantern bound · '+g.flowers+(g.flowers===1?' bloom · ':' blooms · ')+g.memories+' crossings lit':'Mara left a packet of seeds beside a weathered grave in Willow meadow. Grow a bloom, then bind its light at the work bench.');
   if(g.memories>0)note(WICK_ROUTES[(g.memories-1)%WICK_ROUTES.length].memory).dataset.spoken='echo'+((g.memories-1)%WICK_ROUTES.length);
   if(g.memories>=3)drownedPath(page,g,location,()=>go('square','commons-pond'),send,()=>{page.remove();void companyBook(body,go,point,onGarden,lesson,true);},lesson?.cue);
   if(g.memories>=3)nightPostPanel(page,g,location,(room,id)=>go(room,id,true),send,()=>{page.remove();void companyBook(body,go,point,onGarden,lesson,true,false,true);},postFocus);
   const minutes=(mill?.open?35:45)-(g.warmSoil?5:0);
   if(g.warmSoil)note('Warm soil · next planting grows faster.');
   if(target.action==='kindle')note(target.text+' · Follow your lantern to '+target.name+'.');
   if(target.action==='wait'){
    const clock=note(''),started=performance.now();
    const update=()=>{
     if(!clock.isConnected)return;
     const current=now+performance.now()-started;
     const remaining=g.readyAt!-current;
     const phase=wickPhase(g,current);
     const name=g.tideGrowing?'Tide lily':'Grave bloom';
     if(remaining<=0){
      clock.setAttribute('role','status');
      clock.textContent=name+' is ready. Check growth to gather it at Willow meadow.';
      return;
     }
     const stage=phase==='sprout'?'Sprouting':phase==='leaf'?'Leafing out':'In bud';
     clock.textContent=name+' · '+stage+' · Ready in '+Math.ceil(remaining/60000)+' min. It keeps growing while you are away and never wilts.';
     window.setTimeout(update,Math.min(10000,remaining));
    };
    update();
    action('Check growth',()=>{page.remove();void companyBook(body,go,point,onGarden,lesson,true);});
   }else if(closeToWick(g,now,location)){
    if(target.action==='sow')note('A bloom takes '+minutes+' minutes. Each plant leaves a seed for the next one.');
    let busy=false;
    const plant=(label:string,kind:string)=>action(label,async()=>{
     if(busy)return;
     busy=true;
     try{
      await send(kind);
      if(page.isConnected){page.remove();void companyBook(body,go,point,onGarden,lesson,true);}
     }catch{note('Reopen Atlas to check your garden before trying again.');busy=false;}
    });
    plant(target.label,target.action);
    if(target.action==='sow'&&g.tideSeed)plant('Plant tide lily · '+(minutes*2)+' min · 2 blooms','plant-lily');
   }else action('Garden route · '+target.name,()=>go(target.room,target.id));
  }
  note('Your town workshop, home and discoveries follow your account. The separate solo game uses this browser.');
  action('Sign out',async()=>{
   try{const r=await fetch('/api/town/logout',{method:'POST',headers,body:'{}'});if(r.ok||r.status===401){window.location.replace('/');return;}}catch{}
   note('Could not confirm sign out. Try again.');
  });
 }catch{status.textContent='Your chart could not be loaded. Reopen Atlas to retry.';}
}
