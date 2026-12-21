import {materials,type State,type Move} from './coast.ts';
import {dyes,emblems,cuts,banner,seals,guildJobs,nextUnlock,type Livery} from './guild.ts';
export function guildDesk(){
 let bonus=0,style:Livery={dye:0,mark:0,cut:0};
 function start(s:State){
  style={...s.livery??{dye:0,mark:0,cut:0}};
 }
 function update(key:string,id:number){
  if(key==='supply')bonus=id;
  if(key==='cut'||key==='mark'||key==='dye')style[key]=id;
 }
 const button=(action:string,id:number,title:string,active=false,disabled=false)=>
  `<button data-action="${action}" data-id="${id}" ${active?'aria-pressed="true"':''} ${disabled?'disabled':''}>${title}</button>`;
 const drawing=(l:Livery)=>`<svg viewBox="-36 -37 72 81" aria-hidden="true">${banner(l)}</svg>`;
 function wardrobe(s:State){
  const n=seals(s);
  function choices(key:keyof Livery,items:readonly (readonly [string,number])[]){
   return '<div class="swatches">'+items.map(([label,need],i)=>{
    const sample={...style,[key]:i};
    return button(key,i,drawing(sample)+label+(need>n?'<br>'+need+' seals':''),style[key]===i,need>n);
   }).join('')+'</div>';
  }
  const same=s.livery?.dye===style.dye&&s.livery.mark===style.mark&&s.livery.cut===style.cut;
  return `<div class="guild">
   <div class="sample">${drawing(style)}<div><strong>${dyes[style.dye][0]} · ${emblems[style.mark][0]} · ${cuts[style.cut][0]}</strong>
   ${button('fly',0,same?'Already flying':'Fly at home',false,same)}</div></div>
   <p>Preview freely. Your banner follows you when you move.</p>
   <h3>Dye</h3>${choices('dye',dyes.map(([label,,,need])=>[label,need]))}
   <h3>Crest</h3>${choices('mark',emblems.map(([label,need])=>[label,need]))}
   <h3>Cut</h3>${choices('cut',cuts.map(([label,need])=>[label,need]))}
   ${button('fly',0,same?'Already flying':'Fly at home',false,same)}
   ${s.livery?button('fly',-1,'Take down the banner'):''}
   ${button('guild',0,'Back to the guilds')}</div>`;
 }
 function jobs(s:State){
  const n=seals(s);
  return `<div class="guild"><p class="sign">${nextUnlock(n)}</p>
   ${s.home===null?'<p>Settle an estate to fly your colors.</p>':button('colors',0,'Design your banner')}
   <p>Each completed order earns a seal and one supply. Past work counts. Seals are permanent.</p>
   <h3>Choose your supply</h3><div class="supplies">${materials.map((m,i)=>button('supply',i,m,bonus===i)).join('')}</div>
   ${guildJobs(s).map(({name,task,done,need,ready},i)=>`<div class="order">
   <h3>${name} · Order ${s.guild[i]+1}</h3><p>${task} · ${done} / ${need}</p>
   <progress value="${Math.min(done,need)}" max="${need}" aria-label="${task}"></progress>
   ${i===2?'<p>One point per escape and one extra per charter.</p>':''}
   ${ready?button('sign',i,'Claim seal + 1 '+materials[bonus]):button('travel',i===2?6:7,i===2?'Walk to the vault':'Walk to Iona’s bench')}</div>`).join('')}
   ${button('log',0,'Back to logbook')}</div>`;
 }
 function claim(s:State,id:number):Move{
  return {type:'sign',id,order:s.guild[id],bonus};
 }
 function fly(id:number):Move{
  return {type:'fly',style:id===-1?null:{...style}};
 }
 return {start,update,wardrobe,jobs,claim,fly};
}
