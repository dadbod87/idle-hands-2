// The only stored scores are short, completed sequences of real moves.
// A blocked storage API still permits a match until this page closes.
const players=['Pip','Rue'];
const key='ih2:card:v1:';
const memory=new Map();
let local=true;
function read(k){
 if(memory.has(k))return memory.get(k);
 try{return window.sessionStorage.getItem(k);}catch{local=false;return null;}
}
function write(k,v){
 memory.set(k,v);
 try{window.sessionStorage.setItem(k,v);}catch{local=false;}
}
const sessionStorage={getItem:read,setItem:write};
const original=POOLS.slice();
let high=read(key+'tide')==='high';
const course=()=>high?'high':'low';
let player=read(key+'seat')==='Rue'?'Rue':'Pip';
const select=q=>document.querySelector(q);
const sheet=select('dialog'),turn=select('#turn'),body=select('#panel-body');
const scoreKey=(who,i)=>key+course()+':'+who+':'+i;
function best(who,i){
 const run=resumePool(read(scoreKey(who,i)));
 return run.round===i&&!run.state.left.length?run.state.moves:null;
}
function finished(i,path){
 if(path.length<=512&&path.length<(best(player,i)??Infinity))write(scoreKey(player,i),i+':'+path);
}
function row(name,par,values){
 const tr=document.createElement('tr');
 const th=document.createElement('th');
 th.scope='row';th.textContent=name;tr.append(th);
 for(const n of [par,...values]){
  const cell=document.createElement('td');
  cell.textContent=n??'–';
  if(n===par&&tr.children.length>1)cell.className='perfect';
  tr.append(cell);
 }
 return tr;
}
function ledger(){
 select('#title').textContent=high?'High tide':'Low tide';
 select('#tide').textContent=high?'Low tide · Easier':'High tide · Harder';
 const alt=players.find(p=>p!==player);
 const scores=players.map(who=>POOLS.map((_,i)=>best(who,i)));
 const totals=scores.map(column=>column.every(Boolean)?column.reduce((a,b)=>a+b):null);
 select('tbody').replaceChildren(...POOLS.map((p,i)=>row(p.name,p.par,scores.map(column=>column[i]))));
 select('tfoot').replaceChildren(row('Best total',POOLS.reduce((n,p)=>n+p.par,0),totals));
 select('#verdict').textContent=totals.every(Boolean)?
  (totals[0]===totals[1]?'A tie! Split the last tomato.':players[Number(totals[1]<totals[0])]+' wins the last tomato!'):
  totals.some(Boolean)?players[totals.findIndex(Boolean)]+' finished! The other seal is still at sea.':
  'Finish all five pools. Your best moves count. Lowest total wins.';
 select('#storage').textContent=local?'This tab keeps both turns. Pass the device to switch players.':'Storage is off. Reloading clears both turns.';
 select('#resume').textContent='Keep playing · '+player;
 select('#pass').textContent='Pass to '+alt;
 select('#pass').onclick=()=>{
  player=alt;write(key+'seat',player);
  sheet.close();play();
 };
 sheet.showModal();
}
select('#tide').onclick=()=>{
 high=!high;write(key+'tide',course());
 sheet.close();play();
};
turn.onclick=ledger;
select('#resume').onclick=()=>sheet.close();
function play(){
 POOLS.splice(0,POOLS.length,...(high?HIGH:original));
 select('h1').textContent=high?'High tide':'Lunch break';
 turn.textContent=player+' ▾';
 turn.setAttribute('aria-label',player+' · Open lunch ledger');
 body.replaceChildren();
 lunchBreak({body,owner:'card-'+course()+'-'+player,open(){},note(){},back:ledger,returnLabel:'Scorecard · Pass the seal',finished});
}
play();
