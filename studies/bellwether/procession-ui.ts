import {boats,colors,layout,name,packed,sponsors,vessel} from './procession.ts';
import {materials,type State,type Move} from './coast.ts';
const letters='ABCD';
export function dock(){
 let round=-1,group=0,bonus=0,cells:number[]=[],fixed:number[]=[],answer:number[]=[],note='';
 const button=(action:string,i:number,label:string,other='')=>`<button data-action="${action}" data-id="${i}" ${other}>${label}</button>`;
 const drawing=(n:number)=>`<svg aria-hidden="true" viewBox="-84 -107 168 134">${vessel(n)}</svg>`;
 function form(s:State){
  const f=s.fleet,left=sponsors(s.book,f);
  if(round!==f.launched){
   round=f.launched;
   const plan=layout(round);
   fixed=plan.clues;answer=plan.answer;cells=[...fixed];group=0;note='';
  }
  const complete=packed(round,cells);
  const palette=colors.map(([,ink],i)=>button('paint',i,letters[i]+' '+cells.filter(x=>x===i).length+'/3',
    `aria-pressed="${group===i}" style="background:${ink}"`)).join('');
  const grid=cells.map((v,i)=>{
   const printed=fixed[i]!==-1;
   const desc=v===-2?'Mast':v===-1?'Empty':(printed?'Fixed ':'')+letters[v];
   return button('stow',i,v===-2?'×':v===-1?'·':letters[v],
    `aria-label="Row ${1+(i>>2)}, column ${1+i%4}, ${desc}" ${printed?'disabled':''} style="background:${v===-2?'#534838':v===-1?'#fffbee':colors[v][1]};color:${v===-1?'#353730':'white'}"`);
  }).join('');
  const prize=materials.map((m,i)=>button('cargo',i,m,`aria-pressed="${bonus===i}"`)).join('');
  const gallery=Array.from({length:Math.min(boats,round)},(_,i)=>button('moor',i,drawing(i)+name(i),i===f.moored?'disabled':'')).join('');
  return `<div class="fleet"><p>Each ledger from your third funds one launch. You have ${left} available.</p>
   ${left?`<div class="row">${drawing(round)}<strong>${name(round)}<br>${round<boats?'New sail':'Return voyage'}</strong></div>
   <p>Pick a letter and add two crates. Connect all three by their edges. Tap the same letter again to clear a crate. Avoid masts (×).</p>
   <div class="crews">${palette}</div><div class="hold">${grid}</div>
   <p role="status">${complete?'Loaded. Pick a supply to bring home.':note||'Any connected arrangement works.'}</p>
   <div class="pair">${button('assist',0,'Help me load')}${button('clearhold',0,'Clear')}</div>
   <h3>Bring back one</h3><div class="cargo">${prize}</div>
   ${button('launch',0,'Launch · 1 ledger credit',complete?'class="primary"':'disabled')}`:'<p>Bind another ledger at the bench for a fresh loading plan.</p>'}
   <h3>Sail collection · ${Math.min(boats,round)} / ${boats}</h3>
   <div class="pair">${gallery}</div>${f.moored!==null?button('moor',-1,'Clear the mooring'):''}
   ${button('site',0,'Back to orders')}</div>`;
 }
 function update(type:string,i:number){
  note='';
  if(type==='paint')group=i;
  if(type==='cargo')bonus=i;
  if(type==='clearhold')cells=[...fixed];
  if(type==='assist'){
   cells=[...answer];
   cells[cells.findIndex((_,n)=>fixed[n]===-1)]=-1;
   group=answer[cells.indexOf(-1)];
   note='One spot left. Tap it to finish.';
  }
  if(type==='stow'&&fixed[i]===-1){
   if(cells[i]===group)cells[i]=-1;
   else if(cells.filter(x=>x===group).length===3)note='That set is full. Pick another letter.';
   else cells[i]=group;
  }
  if(!cells.includes(-1)&&!packed(round,cells))note='Check the edges. Diagonal corners do not connect.';
 }
 return {form,update,action:():Move=>({type:'launch',round,cells:[...cells],bonus})};
}
