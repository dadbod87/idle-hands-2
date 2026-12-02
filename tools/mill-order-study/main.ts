import {
  collectMillOrder,millOrderView,MILL_FINISHES,MILL_ORDER_MS,MILL_TIMBER_COST,placeMillOrder,
  type MillFinish,type MillRehearsal,
} from '../../src/design/mossbank-mill-order.ts';

const get=<T extends HTMLElement>(id:string)=>document.querySelector<T>('#'+id)!;
const canvas=document.querySelector('canvas')!;
const art=canvas.getContext('2d')!;
const order=get<HTMLButtonElement>('order'),collect=get<HTMLButtonElement>('collect');
const status=get('progress'),leave=get<HTMLButtonElement>('leave');
const advance=get<HTMLButtonElement>('advance');
const initial:MillRehearsal={surveyDone:true,order:null,timber:3};
let rehearsal=initial,clock=0,atMill=true,finish:MillFinish='honey';

function illustrate(id:MillFinish){
  const look=MILL_FINISHES[id];
  canvas.setAttribute('aria-label',look.name+' letter tray');
  art.clearRect(0,0,280,136);
  art.fillStyle='#69775a33';
  art.beginPath();art.ellipse(140,107,106,10,0,0,2*Math.PI);art.fill();
  function polygon(color:string,points:readonly [number,number][]){
    art.beginPath();art.moveTo(...points[0]!);
    for(const point of points.slice(1))art.lineTo(...point);
    art.closePath();art.fillStyle=color;art.fill();
    art.strokeStyle='#3e3f35';art.lineWidth=2.5;art.stroke();
  }
  polygon(look.rim,[[48,73],[71,36],[209,36],[232,73],[227,105],[53,105]]);
  polygon(look.grain,[[50,71],[71,35],[209,35],[230,71],[214,82],[66,82]]);
  polygon(look.wood,[[69,65],[81,44],[198,44],[213,65],[204,74],[78,74]]);
  art.strokeStyle=look.grain;art.lineWidth=1.5;
  art.beginPath();
  art.moveTo(76,64);art.bezierCurveTo(115,48,154,68,206,55);
  art.moveTo(83,68);art.bezierCurveTo(117,57,148,68,199,62);art.stroke();
  polygon('#f8ebc5',[[117,61],[130,48],[166,48],[178,59],[165,69],[127,69]]);
  art.strokeStyle='#9b7957';art.beginPath();art.moveTo(135,55);art.lineTo(159,55);
  art.moveTo(130,61);art.lineTo(161,61);art.stroke();
}

function render(){
  const state=millOrderView(rehearsal,clock);
  illustrate(rehearsal.order?.finish??finish);
  get('options').hidden=state!=='available';
  get('terms').textContent=MILL_TIMBER_COST+' Timber · Six minutes · '+rehearsal.timber+' Timber in your rehearsal bag';
  order.disabled=!atMill||rehearsal.timber<MILL_TIMBER_COST;
  collect.hidden=state!=='ready';
  collect.disabled=!atMill;
  advance.disabled=state!=='working';
  leave.textContent=atMill?'Step away from Wren':'Return to Wren';
  status.textContent=state==='available'?'Wren can fit one tray around the day’s boards.':
    state==='working'?'Order placed. Try the flume walk while the finish dries.':
    state==='ready'?atMill?'Ready at the sawmill.':'Ready. Return to Wren to collect it.':
    state==='collected'?'Alder letter tray added to the rehearsal bag.':'Finish Wren’s route card first.';
}

for(const radio of document.querySelectorAll<HTMLInputElement>('input[name=finish]')){
  radio.addEventListener('change',()=>{if(radio.checked){finish=radio.value as MillFinish;render();}});
}
order.onclick=()=>{rehearsal=placeMillOrder(rehearsal,finish,clock,atMill);render();status.focus();};
collect.onclick=()=>{rehearsal=collectMillOrder(rehearsal,clock,atMill);render();status.focus();};
advance.onclick=()=>{clock+=MILL_ORDER_MS;render();status.focus();};
leave.onclick=()=>{atMill=!atMill;render();};
get<HTMLButtonElement>('reset').onclick=()=>{
  rehearsal=initial;clock=0;atMill=true;finish='honey';
  document.querySelector<HTMLInputElement>('input[value=honey]')!.checked=true;
  render();order.focus();
};
render();
