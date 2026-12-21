import {MARKS,TIDE_MARKS,type Mark} from '../game/quay.ts';
import './tide-walk.css';

type Walk=(mark:Mark)=>void;
type Glass={title:()=>string;open:()=>void};
type Visit={
 glass:Glass;
 body:HTMLElement;
 marks:()=>readonly Mark[];
 walk:Walk;
 home:()=>void;
 beach:()=>void;
 print:()=>void;
 record:(present:()=>boolean)=>Promise<{ok:boolean;message:string}>;
};

function action(label:string,click:()=>void){
 const button=document.createElement('button');
 button.type='button';button.className='destination';button.textContent=label;
 button.onclick=click;return button;
}
function line(text:string){
 const p=document.createElement('p');p.textContent=text;return p;
}
const direction={wall:'West · red line',rope:'East · mooring',lamp:'Middle · Iona'};
const farLight='Three bells answer from the bay. Iona grins. “That’s my apprentice. He’s been trying to signal us with a sandwich.”';
function nextWalk(host:HTMLElement,saved:readonly Mark[],walk:Walk){
 for(const mark of MARKS){
  if(!saved.includes(mark))host.append(action(direction[mark],()=>walk(mark)));
 }
}
export function tideEntry(body:HTMLElement,saved:readonly Mark[],walk:Walk,beach:()=>void,print:()=>void,home?:()=>void,working=false,glass?:Glass){
 const entry=document.createElement('details');
 entry.className='journal-progress tide-entry';
 entry.dataset.tideEntry='';
 const title=document.createElement('summary');
 title.textContent='Bellwether Quay · '+(saved.length===3?'Lamp lit':saved.length+'/3 tide marks');
 entry.append(title);
 const notes=saved.map(mark=>line('✓ '+TIDE_MARKS[mark].name+' · '+TIDE_MARKS[mark].text));
 if(home){
  entry.open=true;
  entry.dataset.onShore='';
  if(working){
   const clock=line('');
   clock.dataset.job='';
   entry.append(clock);
  }
  if(saved.length<3)entry.append(line('Help Iona aim the light. Check the marks in any order.'));
 }else{
  entry.append(line(saved.length===3?farLight:'Help Iona aim the shore light. Check the three marks in any order. The safe road branches off at Mossbank.'),...notes);
 }
 nextWalk(entry,saved,walk);
 if(saved.length===3)entry.append(action('View print · Three bells at dusk',print),action('Visit Iona',()=>walk('lamp')));
 if(saved.length===3&&glass)entry.append(action(glass.title(),glass.open));
 entry.append(action('Walk to Signal beach',beach));
 if(home)entry.append(action('Walk to the work bench',home));
 entry.append(line('Trade waves on Signal beach to call the Secretary of Seals.'));
 if(home)entry.append(...notes);
 body.append(entry);
}
export function inspectTide(mark:Mark,h:Visit){
 const section=document.createElement('section');
 section.dataset.tideMark=mark;
 section.className='tide-entry';
 const picture=document.createElement('img');
 picture.src='/art/quay/'+({wall:'flood',rope:'bollard',lamp:'iona'}[mark])+'.svg';
 picture.alt='';
 const status=line('');status.role='status';
 const controls=document.createElement('div');
 section.append(picture,line(TIDE_MARKS[mark].text),status,controls);
 h.body.append(section);
 function saved(){
  const marks=h.marks();
  controls.replaceChildren();
  status.textContent=marks.length===3?'Lamp lit! '+farLight:marks.length+'/3 saved · '+(marks.length===1?'Two marks left.':'One mark left.');
  if(marks.length===3)controls.append(action('See the light',h.beach),action('View print · Three bells at dusk',h.print));
  if(marks.length===3)controls.append(action(h.glass.title(),h.glass.open));
  nextWalk(controls,marks,h.walk);
  controls.append(action('Walk to the work bench',h.home));
 }
 if(h.marks().includes(mark)){saved();return;}
 status.textContent=h.marks().length+'/3 · Light Iona’s lamp to earn a print for your home.';
 const record=action('Record tide mark',async()=>{
  if(record.disabled)return;
  record.disabled=true;
  status.textContent='Saving to your Journal…';
  try{
   const result=await h.record(()=>section.isConnected);
   if(!section.isConnected)return;
   if(h.marks().includes(mark)){saved();return;}
   status.textContent=result.message;
  }catch{status.textContent='Save unconfirmed. Check your Journal before trying again.';}
  record.disabled=false;
 });
 controls.append(record);
}

export function quayRoad(marks:readonly Mark[],walk:()=>void){
 const road=document.createElement('section');
 road.className='tide-entry';road.dataset.quayRoad='';
 const progress=marks.length===MARKS.length?'Lamp lit · Wave together at Signal beach.':
  marks.length?marks.length+' of 3 tide marks · Help Iona light the lamp.':'Find three tide marks to light Iona’s lamp.';
 road.append(action('Walk to Bellwether Quay',walk),line('Via Inkwood and Mossbank. '+progress));
 return road;
}
