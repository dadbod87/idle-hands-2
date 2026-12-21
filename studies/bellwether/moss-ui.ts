import {haulText} from './market-ui.ts';
import {ripe} from './market.ts';
import {notes,fieldTotal} from './field-notes.ts';
import {sightings,places,trees,targets,fog,adjacent,trailCost,par,budget,arrived,route,type Forest} from './moss.ts';
import {wildMap,sapling} from './moss-art.ts';
export function woodlandPanel(f:Forest,supplies:readonly string[],hint=false){
 const {runs:r,path}=f,at=path.at(-1)!,spent=trailCost(r,path),left=budget(r)-spent;
 const goals=targets(r),done=arrived(path,r),mist=places.map((_,i)=>fog(r,path.length-1,i));
 const suggested=hint?route(r,path):null;
 const help=suggested?(trailCost(r,suggested)>budget(r)?'Undo a step or start at the mill again.':'Try '+places[suggested[path.length]]+'.'):'';
 const button=(label:string,action:string,id=-1,primary=false,disabled=false)=>
  `<button class="${primary?'primary':''}" data-action="${action}" data-id="${id}" ${disabled?'disabled':''}>${label}</button>`;
 const pending=sightings(f);
 const ready=f.market.beds.filter(p=>p&&ripe(p,r,Date.now())).length;
 const picks=haulText(path);
 const report=r&&path.length===1?`<p class="receipt">Delivery ${r} · +1 ${supplies[(r-1)%3]}${f.last===null?'':' · '+trees[f.last][0]+(r===1?' planted at home':' seed')}</p>`:'';
 const goal=(i:number)=>(path.includes(i)?'✓ ':'')+places[i];
 return `<div class="wood">
 ${button('Farm & market · '+f.market.coins+' crowns'+(ready?' · '+ready+' ripe':''),'shop')}
 <div class="trailmap">${wildMap(path,mist)}${places.map((name,i)=>{
  const cost=mist[i]?2:1,can=!done&&adjacent(at,i)&&cost<=left;
  const mark=i===at?'You':goals.includes(i)?(path.includes(i)?'✓':'★'):i===11?'⚑':i&&!f.sketches.includes(i)?pending.includes(i)?'✓':'✎':'';
  return `<button data-action="trail" data-id="${i}" aria-label="${name}, ${i===at?'you are here':(goals.includes(i)?'seed stop, ':'')+cost+' light'}" ${can?'':'disabled'} class="tile ${i===at?'here':''} ${goals.includes(i)||i===11?'goal':''}">${mark?'<b>'+mark+'</b>':''}<span>${name}${can?' · '+cost:''}</span></button>`;
 }).join('')}</div>
 <div class="brief"><b>${left} light</b><span>${goals.map(goal).join(' + ')} → Nursery</span></div>
 <div role="status">${done?button('Deliver · +2 crowns · +1 '+supplies[r%3]+(spent===par(r)?' · Perfect!':''),'deliver',r,true):
 help||(!places.some((_,i)=>adjacent(at,i)&&left>=(mist[i]?2:1))?'Out of light. Undo a step for free.':'Visit both ★ stops in either order. Fog costs 2 light and shifts each step. Clear trails cost 1.')}</div>
 ${picks?'<p>On delivery · '+picks+'</p>':''}
 <p class="wildlife">${notes[at][1]}</p>
 <div class="trailtools">${button('Undo','rewind',-1,false,path.length===1)}${button('Restart','restart',-1,false,path.length===1)}${button('Hint','hint',-1,false,done)}</div>
 ${report}
 <p>Light spent · ${spent} · Best possible · ${par(r)}<br>Perfect deliveries · ${f.best}</p>
 <details class="naturalist"><summary>Field notes · ${f.sketches.length} / ${fieldTotal}${pending.length?' · +'+pending.length+' on delivery':''}</summary>
 <p>Look for ✎ on quiet stops. Seed gathering at the two stars scares wildlife away. Visit other stops and finish the delivery to save your sketches. Find all ten to put a carved owl outside your home.</p>
 ${f.sketches.length===fieldTotal?button(f.owl?'Put the owl away':'Display the owl','owl',Number(!f.owl)):''}
 <ol>${places.slice(1,-1).map((place,k)=>'<li>'+place+' · '+(f.sketches.includes(k+1)?notes[k+1][0]:pending.includes(k+1)?'Sketch in pack':goals.includes(k+1)?'Busy this trip':'Unseen')+'</li>').join('')}</ol></details>
 <details class="nursery"><summary>Nursery · ${f.seeds.length} / ${trees.length} trees</summary>
 <p>First delivery plants a Copper maple. Later deliveries have a 25% chance of a new tree, 50% for a perfect route. After three misses the next seed is certain. ${f.seeds.length===trees.length?'Collection complete.':f.dry+' misses so far.'} Each delivery still earns a quay supply.</p>
 <div class="groves">${trees.map(([name],i)=>button('<svg aria-hidden="true" viewBox="-48 -103 96 118">'+sapling(i)+'</svg>'+name+'<br>'+(f.planted===i?'Planted':f.seeds.includes(i)?'Plant':'Locked'),'plant',i,false,!f.seeds.includes(i)||f.planted===i)).join('')}</div>
 ${f.planted===null?'':button('Clear the tree at home','plant',-1)}</details>
 ${button('Return to harbor log','log')}</div>`;
}
