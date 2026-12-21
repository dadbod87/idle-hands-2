import {DIRECTIONS,POOLS,SIZE,lunchHint,resumePool,startSwim,swim,type Direction} from '../game/lunch-break.ts';
import './lunch-break.css';

const arrows={left:'←',right:'→',up:'↑',down:'↓'};
const image=(piece:string)=>'/art/quay/'+piece+'.svg';
const label=(d:Direction)=>d[0].toUpperCase()+d.slice(1);
type Host={owner:string;body:HTMLElement;open:(heading:string)=>void;back:()=>void;returnLabel:string;note:(n:number)=>void};

export function lunchBreak(h:Host){
 h.open('Lunch break');
 const root=document.createElement('section');
 root.className='lunch-break';
 const board=document.createElement('div');
 board.setAttribute('role','group');
 board.tabIndex=0;board.className='lunch-pool';
 const seal=document.createElement('img');
 seal.alt='';seal.src=image('paddler');seal.className='lunch-seal';seal.draggable=false;
 const cells=Array.from({length:SIZE*SIZE},(_,i)=>{
  const cell=document.createElement('div');
  cell.className='pool-tile';
  cell.style.gridColumn=String(i%SIZE+1);cell.style.gridRow=String(Math.floor(i/SIZE)+1);
  board.append(cell);return cell;
 });
 const panel=document.createElement('div');
 panel.className='pool-instructions';
 const heading=document.createElement('h3'),status=document.createElement('p'),guide=document.createElement('p');
 status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const controls=document.createElement('div');controls.className='pool-tools';
 function button(name:string,action:()=>void){
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=action;return b;
 }
 const bookmark='ih2:lunch:v1:'+h.owner;
 let saved:string|null=null;
 try{saved=sessionStorage.getItem(bookmark);}catch{/* Play without a bookmark. */}
 let {round,path,state,history}=resumePool(saved);
 let pool=POOLS[round],lastMove=0;
 function remember(){
  // A very long detour reopens at this pool's shore.
  try{sessionStorage.setItem(bookmark,round+':'+(path.length<=512?path:''));}catch{/* Optional tab memory. */}
 }
 function reset(index:number){
  round=index;pool=POOLS[index];state=startSwim(pool);
  history.length=0;lastMove=0;path='';remember();
  seal.classList.add('reset-swim');paint();board.focus({preventScroll:true});
 }
 const undo=button('Undo',()=>{
  const last=history.pop();if(!last)return;
  state=last;path=path.slice(0,-1);lastMove=0;remember();paint();
  if(undo.disabled)board.focus({preventScroll:true});
 });
 const restart=button('Retry',()=>reset(round));
 const hint=button('Hint',()=>{
  const d=lunchHint(pool,state);
  status.textContent=d?'Try '+label(d)+' '+arrows[d]+'.':'Stuck behind the rocks. Undo or retry.';
  if(d)buttons.get(d)!.dataset.hint='';
 });
 const next=button('',()=>reset((round+1)%POOLS.length));
 const back=button(h.returnLabel,h.back);
 const buttons=new Map<Direction,HTMLButtonElement>();
 function move(d:Direction){
  const after=swim(pool,state,d);
  if(!after||performance.now()<lastMove)return;
  lastMove=performance.now()+180;
  const ate=after.left.length<state.left.length;
  history.push(state);
  if(history.length>64)history.shift();
  state=after;path+=d[0];remember();h.note(!state.left.length?2:ate?1:0);
  paint();(state.left.length?board:next).focus({preventScroll:true});
 }
 for(const d of DIRECTIONS){
  const b=button(arrows[d],()=>move(d));
  b.className='swim';b.dataset.swim=d;
  buttons.set(d,b);board.append(b);
 }
 root.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  const d=DIRECTIONS.find(direction=>'Arrow'+label(direction)===e.key);
  if(!d)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)move(d);
 });
 function paint(){
  const done=!state.left.length;
  medal.hidden=!(done&&round===POOLS.length-1);
  root.dataset.round=String(round+1);
  root.dataset.done=String(done);
  heading.textContent=(round+1)+'/'+POOLS.length+' · '+pool.name;
  guide.textContent=done?pool.reply:'Tap an arrow to swim straight to it. Pick up every sandwich along the way.';
  const count=state.moves+(state.moves===1?' move':' moves');
  status.textContent=done?(state.moves<=pool.par?'Perfect! ':'Lunch saved! ')+count+' · Par '+pool.par:
   (pool.lunch.length-state.left.length)+'/'+pool.lunch.length+' caught · '+count+' · Par '+pool.par;
  board.setAttribute('aria-label','Seal at row '+(Math.floor(state.at/SIZE)+1)+', column '+(state.at%SIZE+1)+
   '. Sandwiches left at '+(state.left.map(i=>'row '+(Math.floor(i/SIZE)+1)+', column '+(i%SIZE+1)).join(' and ')||'none')+'. Use arrow keys or choose a direction.');
  for(const [i,cell] of cells.entries()){
   const piece=pool.rocks.includes(i)?'reef':state.left.includes(i)?'lunch':'';
   if(cell.dataset.piece!==piece){
    cell.dataset.piece=piece;cell.style.backgroundImage=piece?'url('+image(piece)+')':'';
   }
  }
  seal.style.transform='translate('+(state.at%SIZE*100)+'%,'+(Math.floor(state.at/SIZE)*100)+'%)';
  if(seal.classList.contains('reset-swim')){
   seal.getBoundingClientRect();seal.classList.remove('reset-swim');
  }
  for(const [d,b] of buttons){
   delete b.dataset.hint;
   const arrival=swim(pool,state,d);
   b.hidden=!arrival;
   if(!arrival)continue;
   const food=state.left.length-arrival.left.length;
   b.style.gridColumn=String(arrival.at%SIZE+1);b.style.gridRow=String(Math.floor(arrival.at/SIZE)+1);
   b.dataset.food=String(state.left.includes(arrival.at));
   b.setAttribute('aria-label',label(d)+', swim to row '+(Math.floor(arrival.at/SIZE)+1)+', column '+(arrival.at%SIZE+1)+
    (food?', catch '+food:''));
  }
  undo.disabled=!history.length;undo.hidden=hint.hidden=done;
  next.hidden=!done;next.textContent=round===POOLS.length-1?'Play again':'Next pool';
 }
 const medal=document.createElement('div');
 medal.className='lunch-medal';
 medal.setAttribute('role','img');
 medal.setAttribute('aria-label','Secretary of Meals · five pools cleared');
 const guest=document.createElement('img');
 guest.alt='';guest.src=image('secretary');
 medal.append(guest);
 board.append(seal,medal);
 controls.append(undo,hint,restart,next,back);
 panel.append(heading,status,guide,controls);root.append(board,panel);h.body.append(root);
 seal.classList.add('reset-swim');paint();board.focus({preventScroll:true});
}
