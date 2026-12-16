import {blends,readRound,trailOrder,teaMenu,teaStep,teaStops,tinId,type Blend,type TeaAction} from '../game/tiny-tea.ts';
import {postMoth,setPostMoth} from '../game/moonpool.ts';
import {capState} from '../game/counterclerk.ts';
import {teaArt,teaMap,stampPortrait} from '../art/tiny-tea.ts';

type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 open:(title:string)=>void;at:(stop:string)=>boolean;
 walk:(stop:string,arrival:()=>void)=>void;search:(message:string,scout:boolean)=>void;
 changed:(cue:'craft'|'gather'|'paper-wings')=>void;
};

export function teaRound(h:Host){
 function link(place:string){
  const round=readRound(h.storage);
  if(!round)return;
  if(place==='journal'&&!round.active&&!round.served.length){
   button('Café rumor · A table for three',show);return;
  }
  if(place!=='journal'&&place!=='cafe'&&!round.carrying)return;
  button(round.active?(round.carrying?'Read the tea label':'Tiny tea round · View map'):
   round.served.length===blends.length?'Stamp’s mailbags':'Tiny tea round · '+round.served.length+' / 3',show);
 }
 function say(text:string){
  const p=document.createElement('p');p.textContent=text;h.body.append(p);return p;
 }
 function button(text:string,click:()=>void,parent=h.body){
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.className='destination moonpool-action';b.onclick=click;parent.append(b);return b;
 }
 function image(id:Blend,map=false){
  const canvas=document.createElement('canvas');canvas.width=map?640:288;canvas.height=map?376:264;
  canvas.style.cssText='display:block;max-width:100%;height:auto;margin:4px auto;width:'+(map?'320':'116')+'px';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',map?'Trail map · '+teaMenu[id].direction:teaMenu[id].name+' tin');
  const c=canvas.getContext('2d');if(c)(map?teaMap:teaArt)(c,id);
  h.body.append(canvas);
 }
 function show(){
  const round=readRound(h.storage);
  h.open('Tiny tea round');
  if(!round){say('Stamp is unavailable. Check the letter in Moonpool.');return;}
  const {active,served,carrying}=round;
  const status=document.createElement('p');status.setAttribute('role','status');
  function commit(action:TeaAction){
   if(!teaStep(h.storage,round!,action,h.at)){
    status.textContent='The order changed or could not be saved. Reopen the round from your Journal.';h.body.prepend(status);return;
   }
   h.changed(action.kind==='wear'?'paper-wings':action.kind==='serve'?'craft':'gather');
   show();
  }
  const walk=(stop:string)=>h.walk(stop,show);
  if(active){
   const order=teaMenu[active];
   if(!carrying){
    if(h.at(tinId)){
     image(active);say(order.name+' · A warm tin buried in the moss. The café has put the entire forest down as a cupboard.');
     button('Lift the tea tin',()=>commit({kind:'lift'}));return;
    }
    image(active,true);
    const start=teaStops[order.from];
    say(order.name+' · Start at the '+start.toLowerCase()+'. '+order.direction);
    if(!h.at(order.from))button('Walk to '+start,()=>walk(order.from));
    else{
     button('Search the clearing',()=>h.search(order.direction,false));
     if(postMoth(h.storage)==='following')button('Send Stamp to scout',()=>h.search(order.direction,true));
    }
    const help=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Need help finding the tin?';help.append(summary);
    button('Follow the scent to the tin',()=>walk(tinId),help);h.body.append(help);
   }else{
    image(active);say(order.name+' · The label reads “'+order.label+'”');
    const here=Object.keys(teaStops).find(h.at);
    if(here===order.to){
     button('Serve '+order.name,()=>commit({kind:'serve'}));
    }else{
     say(here?order.wrong:'Where should this cup go? A wrong turn costs nothing.');
     for(const [stop,name] of Object.entries(teaStops))if(stop!==here)button('Bring the tin to '+name,()=>walk(stop));
    }
   }
   return;
  }
  if(!served.length){
   image('blueberry');
   say('“Three regulars. No chairs. One of them eats the receipt.” The café needs a courier who knows Inkwood. Stamp has already applied on your behalf.');
   say('A free delivery round. No crops or supplies needed.');
  }else{
   const last=teaMenu[served[served.length-1]];
   const portrait=document.createElement('canvas');
   portrait.width=600;portrait.height=308;portrait.setAttribute('role','img');
   portrait.style.cssText='display:block;width:min(100%,300px);height:auto;margin:4px auto 12px';
   const deputy=capState(h.storage)==='worn';
   portrait.setAttribute('aria-label','Stamp with '+(deputy?'deputy cap and ':'')+(round.bag?teaMenu[round.bag].bag+' mailbag':'original envelope'));
   const ctx=portrait.getContext('2d');if(ctx)stampPortrait(ctx,round.bag,deputy);
   h.body.append(portrait);say(last.intro);
   say('Served '+served.length+' / 3 · '+last.bag+' mailbag earned for Stamp.');
   if(served.length===blends.length)say('Honorary tea carrier · The café has added a very small service entrance.');
   if(postMoth(h.storage)!=='following')button('Call Stamp',()=>{
    if(setPostMoth(h.storage,true)){h.changed('paper-wings');show();}
    else{status.textContent='Stamp could not join. Check your local storage.';h.body.prepend(status);}
   });
   const ticket=trailOrder(round,h.at);
   if(ticket&&postMoth(h.storage)==='following'){
    if(round.bag)button('Stamp’s next order · '+teaMenu[ticket].name,()=>commit({kind:'order',id:ticket}));
    else say('Fit a mailbag. Stamp has another order for this clearing, folded very small.');
   }
   for(const id of [...served,null]){
    const b=button(id?teaMenu[id].bag+' mailbag':'Original envelope',()=>commit({kind:'wear',id}));
    b.setAttribute('aria-pressed',String(round.bag===id));
   }
  }
  if(served.length<blends.length){
   if(!h.at('cafe'))button('Walk to the café for tea orders',()=>walk('cafe'));
   else{
    say('Choose a tin. The café hid them in the woods to save shelf space.');
    for(const id of blends)if(!served.includes(id))button('Find '+teaMenu[id].name,()=>commit({kind:'order',id}));
   }
  }
 }
 return {link,show};
}
