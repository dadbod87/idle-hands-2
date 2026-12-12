import {CIDER_PRINT} from '../game/home-keepsake.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import {GRAFT_IDS,GRAFT_MINUTES,VALLEY_GRAFTS,graftReady,type GraftId,type ValleyGraft} from '../game/valley-graft.ts';
import './valley-graft.css';

type View={ok:true;order:ValleyGraft|null}|{ok:false;message:string};
type Host={read:()=>View;now?:()=>number;start:(id:GraftId,present:()=>boolean)=>Promise<View>};

function paragraph(value:string){
 const text=document.createElement('p');text.textContent=value;return text;
}
function action(label:string,fn:()=>void){
 const button=document.createElement('button');
 button.type='button';button.className='destination';button.textContent=label;button.onclick=fn;
 return button;
}
export function showValleyGraft(body:HTMLElement,host:Host){
 const area=document.createElement('section');area.className='valley-graft';
 body.append(area);
 let busy=false,note='';
 function render(focus=false){
  if(!area.isConnected)return;
  area.replaceChildren();
  const state=host.read();
  if(!state.ok){area.append(paragraph(state.message));return;}
  const order=state.order;
  if(order){
   const variety=VALLEY_GRAFTS[order.variety];
   const badge=document.createElement('img');
   badge.src='/art/hidden-valley/graft-'+order.variety+'.svg';badge.width=110;badge.height=110;badge.alt='';
   const title=document.createElement('h3');title.textContent=variety.name;
   const timer=paragraph('');
   timer.setAttribute('role','timer');
   const tick=()=>{
    if(!timer.isConnected)return;
    const now=Math.floor(host.now?.()??Date.now());
    if(graftReady(order,now)){
     timer.textContent='Established. Look for your tree beside the grafting house.';
     return;
    }
    const seconds=Math.max(1,Math.ceil((order.readyAt-now)/1000));
    timer.textContent='Ready in '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    window.setTimeout(tick,500);
   };
   area.append(badge,title,timer);
   tick();
  }else{
   area.append(paragraph('Choose one graft for the tree beside the house. It takes '+GRAFT_MINUTES+' minutes to establish.'));
   const choices=document.createElement('fieldset');choices.className='graft-choices';
   const legend=document.createElement('legend');legend.textContent='Choose a variety';choices.append(legend);
   let selected:GraftId|undefined;
   const start=action('Set the graft',()=>{if(selected)void submit(selected);});
   start.disabled=true;start.classList.add('primary');
   for(const id of GRAFT_IDS){
    const option=document.createElement('input');option.type='radio';option.name='valley-graft';option.value=id;
    option.onchange=()=>{selected=id;start.disabled=busy;};
    const label=document.createElement('label');
    const image=document.createElement('img');image.src='/art/hidden-valley/graft-'+id+'.svg';image.alt='';image.width=44;image.height=44;
    const copy=document.createElement('span');copy.textContent=VALLEY_GRAFTS[id].name;
    const hint=document.createElement('small');hint.textContent=VALLEY_GRAFTS[id].hint;
    copy.append(hint);
    label.append(option,image,copy);choices.append(label);
   }
   area.append(choices,start);
  }
  if(note){
   const status=paragraph(note);status.role='status';status.tabIndex=-1;area.append(status);
   if(focus)status.focus({preventScroll:true});
  }
 }
 async function submit(id:GraftId){
  if(busy)return;
  busy=true;
  for(const control of area.querySelectorAll<HTMLInputElement|HTMLButtonElement>('input,button'))control.disabled=true;
  try{
   const receipt=await host.start(id,()=>area.isConnected);
   note=receipt.ok?'Graft saved. Mabel has optimistically filed the inspection.':receipt.message;
  }catch{note='The graft request could not be confirmed. Check the current record.';}
  finally{busy=false;render(true);}
 }
 render();
 return ()=>{if(!busy)render();};
}
export function valleyGraftJournal(body:HTMLElement,read:()=>ValleyGraft|null,walk:()=>void,
  now:()=>number=Date.now,walkLabel='Walk to the grafting house',pressing:()=>boolean=()=>false,
 walkToPress?:()=>void){
 const marker=document.createComment('Valley graft');
 body.append(marker);
 const section=document.createElement('section');
 section.className='journal-ready-return';section.dataset.valleyGraftJournal='';
 const title=document.createElement('h3');
 const status=paragraph('');
 let pressReady=false;
 const route=action(walkLabel,()=>{if(pressReady&&walkToPress)walkToPress();else walk();});
 section.append(title,status,route);
 const keepsake=document.createElement('section');
 keepsake.className='depths-journal';keepsake.dataset.ciderKeepsake='';
 const art=document.createElement('img');art.src=CIDER_PRINT.art;art.alt=CIDER_PRINT.alt;
 const printTitle=document.createElement('h3');printTitle.textContent=CIDER_PRINT.name;
 keepsake.append(art,printTitle,paragraph('Display it using Keepsake display inside your home.'));
 const origin=itemOrigin(CIDER_PRINT.id);
 if(origin)keepsake.append(originLabel(origin));
 const render=()=>{
  if(!marker.isConnected)return;
  if(pressing()){
   if(!keepsake.isConnected)marker.before(keepsake);
  }else keepsake.remove();
  const order=read();
  if(!order){section.remove();return;}
  const heading=VALLEY_GRAFTS[order.variety].name+' graft';
  const established=graftReady(order,Math.floor(now()));
  pressReady=established&&!!walkToPress&&!pressing();
  const detail=pressReady?'First Pressing ready at the Cider court.':
   established?'Established at the grafting house.':'Growing beside the grafting house.';
  const destination=pressReady?'Walk to the Cider court':walkLabel;
  if(route.textContent!==destination)route.textContent=destination;
  if(title.textContent!==heading)title.textContent=heading;
  if(status.textContent!==detail)status.textContent=detail;
  if(!section.isConnected)marker.before(section);
 };
 render();
 return render;
}


type PressHost={
 read:()=>{order:ValleyGraft|null;owned:boolean};
 now:()=>number;
 walk:()=>void;
 pull:(present:()=>boolean)=>Promise<{ok:boolean;message:string}>;
};

export function showFirstPressing(body:HTMLElement,host:PressHost){
 const area=document.createElement('section');area.className='valley-graft';
 body.append(area);
 let busy=false,message='';
 const present=()=>area.isConnected;
 function paint(focus=false){
  if(!present()||busy)return;
  const {order,owned}=host.read();
  area.replaceChildren();
  if(owned){
   const print=document.createElement('img');
   print.src=CIDER_PRINT.art;print.alt=CIDER_PRINT.alt;print.width=120;print.height=96;
   const title=document.createElement('h3');title.textContent=CIDER_PRINT.name;
   area.append(print,title,paragraph('Keep it in the Journal or display it inside your home.'),
    paragraph('Pattern learned · Mabel’s Orchard Trellis. Make it at the workshop bench.'));
  }else if(!order){
   area.append(paragraph('Establish a graft at Mabel’s house before your first pressing.'),action('Walk to the grafting house',host.walk));
  }else if(!graftReady(order,Math.floor(host.now()))){
   area.append(paragraph(VALLEY_GRAFTS[order.variety].name+' is still growing. Come back when it has established.'));
  }else{
   const pull=action('Pull a First Pressing print',()=>void press(pull));pull.classList.add('primary');
   area.append(paragraph(VALLEY_GRAFTS[order.variety].name+' is ready. Pull one illustrated print for your collection.'),pull);
  }
  if(message){
   const status=paragraph(message);status.role='status';status.tabIndex=-1;
   area.append(status);
   if(focus)status.focus({preventScroll:true});
  }
 }
 async function press(control:HTMLButtonElement){
  if(busy||!present())return;
  busy=true;control.disabled=true;
  try{message=(await host.pull(present)).message;}
  catch{message='The press did not confirm the print. Check the current record.';}
  finally{busy=false;paint(true);}
 }
 paint();
 return paint;
}
