import {angle,aligned,GLASS_STOP,START_ANGLES,type GlassStep,type GlassProgress} from '../game/salt-glass.ts';
import type {Mark} from '../game/quay.ts';
import './salt-glass.css';

export function glassLabel(p:GlassProgress){
 if(p.made)return 'View my salt-glass shade';
 if(p.amber&&p.sea)return 'Fit the glass with Iona';
 if(p.amber||p.sea)return 'Find the last piece of glass';
 return 'Make a salt-glass shade';
}
type Host={
 body:HTMLElement;
 progress:()=>GlassProgress;
 here:()=>Mark|undefined;
 walk:(mark:Mark)=>void;
 home:()=>void;
 save:(step:GlassStep,turns:readonly number[]|undefined,present:()=>boolean)=>Promise<{ok:boolean;message:string}>;
};
export function showGlass(h:Host){
 const view=document.createElement('section');
 view.className='salt-glass';
 h.body.append(view);
 const pane=document.createElement('div');
 const actions=document.createElement('div');
 const status=document.createElement('p');
 status.setAttribute('role','status');
 view.append(pane,actions);
 function button(name:string,fn:()=>void,root:HTMLElement=actions){
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.onclick=fn;root.append(b);return b;
 }
 function image(id:string,alt:string){
  const picture=document.createElement('img');
  picture.src='/art/quay/'+id+'.svg';picture.alt=alt;
  pane.append(picture);
 }
 function note(words:string){
  const p=document.createElement('p');p.textContent=words;actions.append(p);
 }
 let busy=false;
 async function save(step:GlassStep,turns?:readonly number[]){
  if(busy||!view.isConnected)return;
  busy=true;status.textContent='Saving…';
  view.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   const result=await h.save(step,turns,()=>view.isConnected);
   if(!view.isConnected)return;
   if(result.ok){
    paint();
    actions.querySelector('button')?.focus({preventScroll:true});
    return;
   }
   status.textContent=result.message;
  }catch{
   status.textContent='No reply. Check the Journal before trying again.';
  }finally{
   busy=false;
   if(view.isConnected)view.querySelectorAll('button').forEach(b=>b.disabled=false);
  }
 }
 function puzzle(){
  const turns=START_ANGLES.map<number>(()=>0);
  pane.className='glass-panes';
  pane.role='group';pane.setAttribute('aria-label','Sunrise window');
  const names=['Top left','Top right','Bottom left','Bottom right'];
  const tiles=names.map((name,i)=>{
   const b=button('',()=>{
    if(busy)return;
    turns[i]=(turns[i]+1)%4;
    paintTurns();
   },pane);
   const tile=document.createElement('span');
   tile.setAttribute('aria-hidden','true');
   tile.style.backgroundPosition=(i%2?'right':'left')+' '+(i>1?'bottom':'top');
   b.append(tile);
   return b;
  });
  note('Tap a pane to turn it. Move each dotted triangle to an outer corner.');
  actions.append(status);
  const fit=button('Fit above my bench',()=>{if(aligned(turns))void save('shade',[...turns]);});
  const hint=button('Help · Align one pane',()=>{
   const i=turns.findIndex((turn,n)=>angle(n,turn)!==0);
   if(i===-1||busy)return;
   turns[i]=4-START_ANGLES[i];paintTurns();
   if(aligned(turns))fit.focus();
  });
  function paintTurns(){
   let joined=0;
   tiles.forEach((b,i)=>{
    const a=angle(i,turns[i]);
    const turn=(4-a)%4;
    b.setAttribute('aria-label',names[i]+(turn?', '+turn+' clockwise '+(turn===1?'turn':'turns')+' left':', aligned'));
    b.classList.toggle('aligned',!a);
    if(!a)joined++;
    const art=b.querySelector('span')!;
    art.style.transform='rotate('+a*90+'deg)';
   });
   status.textContent=joined===4?'Sunrise joined! Ready to fit.':joined+'/4 corners in place';
   fit.hidden=joined!==4;hint.hidden=!fit.hidden;
  }
  paintTurns();
 }
 function paint(){
  actions.replaceChildren();pane.replaceChildren();
  pane.removeAttribute('role');pane.removeAttribute('aria-label');
  pane.className='glass-picture';
  status.textContent='';
  const p=h.progress(),here=h.here();
  if(!p.lit){note('Light Iona’s lamp first.');return;}
  if(p.made){
   image('salt-glass','A small boat under the rising sun');
   note('Iona fitted your shade above the work bench. “Sunrise, on the night shift. The union will be in touch.”');
   button('See my workshop light',h.home);
  }else if(p.amber&&p.sea&&here==='lamp')puzzle();
  else{
   image('beach-glass','Amber and green sea glass');
   if(p.amber&&p.sea){
    note('Both pieces saved. Iona has a brass frame ready for your work bench.');
    button('Return to Iona',()=>h.walk('lamp'));
   }else{
    note(p.amber?'Amber glass saved. A crab is guarding the green piece.':p.sea?'Sea glass saved. Look for amber by the barnacles.':'Iona can make a lamp for your workshop. Find two pieces of glass on dry land.');
    const piece=(step:'amber'|'sea',take:string,walk:string)=>{
     if(p[step])return;
     const mark=GLASS_STOP[step];
     if(here===mark)button(take,()=>void save(step));
     else button(walk,()=>h.walk(mark));
    };
    const west=()=>piece('amber','Pick up amber glass','West · glass at the wall');
    const east=()=>piece('sea','Pick up sea glass','East · glass at the mooring');
    if(here==='rope'){east();west();}else{west();east();}
   }
  }
  if(!actions.contains(status))actions.append(status);
 }
 paint();
}
