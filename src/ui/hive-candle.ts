import {candleState,lightTaper} from '../game/hive-candle.ts';
import type {PanHost} from './preserves.ts';

function roll(c:CanvasRenderingContext2D,n:number,lit:boolean){
 const x=43+n*32;
 c.save();
 c.clearRect(0,0,280,162);
 const wood=c.createLinearGradient(0,0,0,162);
 wood.addColorStop(0,'#204d47');wood.addColorStop(1,'#102e31');
 c.fillStyle=wood;c.fillRect(0,0,280,162);
 const oval=(x:number,y:number,rx:number,ry:number,col:string)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();
 };
 oval(140,134,116,11,'#11232a');
 if(n<6){
  c.save();c.beginPath();c.rect(x,38,235-x,92);c.clip();
  c.fillStyle='#edb453';c.fillRect(x,38,235-x,92);
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
   c.beginPath();
   for(let a=0;a<=6;a++)c.lineTo(43+i*13.5+Math.cos(a*Math.PI/3)*8,43+16*j+(i%2)*8+Math.sin(a*Math.PI/3)*8);
   c.fillStyle=(i*5+j)%3===0?'#c17b30':'#db912c';c.fill();
   c.strokeStyle='#ffe68c';c.lineWidth=2;c.stroke();
  }
  c.restore();
 }
 c.translate(lit?140:x,0);
 const r=10+n*1.5;
 c.fillStyle='#533126';c.fillRect(-2,16,4,32);
 const wax=c.createLinearGradient(-r,0,r,0);
 for(const [pos,color] of [[0,'#b26521'],[.25,'#ffe68c'],[.6,'#ffbf4f'],[1,'#ac581b']] as const)wax.addColorStop(pos,color);
 oval(0,132,r+3,7,'#62371c');
 c.fillStyle=wax;c.fillRect(-r,39,r*2,93);oval(0,132,r,5,'#cc8126');
 oval(0,39,r,6,'#fff09b');oval(0,39,r*.68,3,'#cb842e');
 c.fillStyle='#4a3127';c.fillRect(-2,24,4,16);
 for(let i=0;i<5;i++)oval(-r+5,55+15*i,1.6,2.6,'#fff7b5');
 if(lit){
  c.shadowColor='#ffad37';c.shadowBlur=21;
  oval(0,17,8,14,'#ffac29');oval(0,20,5,10,'#fffcca');
 }
 c.restore();
}

export function candleLink(h:PanHost){
 const from=candleState(h.storage);
 if(!from)return;
 const b=document.createElement('button');b.type='button';b.className='destination';
 b.textContent=!h.atBench()?'Walk to the bench for beeswax':from==='comb'?'Roll a beeswax candle':from==='lit'?'Snuff beeswax candle':'Relight beeswax candle';
 const info=document.createElement('p');
 info.textContent=from==='comb'?'Wild comb · Roll a candle for the workshop. The Bailiff disputes the extraction method.':
  from==='lit'?'Candle lit · A honey moth visits your bench. Look for its kin above ripe fruit in the Hollow.':'Wick cool · Relight to call the honey moths.';
 h.body.append(info,b);
 b.onclick=()=>{
  if(!b.isConnected||candleState(h.storage)!==from)return;
  if(!h.atBench()){h.home();return;}
  const apply=(n:number)=>{
   if(!h.atBench()||!lightTaper(h.storage,from,n))return false;
   h.sound(from==='lit'?'snuff':'strike-match');h.changed();return true;
  };
  if(from!=='comb'){
   if(apply(0)){b.remove();info.remove();candleLink(h);(h.body.lastElementChild as HTMLElement)?.focus();}
   else info.textContent='The wick changed or could not be saved. Reopen the bench.';
   return;
  }
  h.open('Wild beeswax');
  const pot=document.createElement('section');pot.className='preserve-pan';
  const c=document.createElement('canvas');c.width=560;c.height=324;
  const g=c.getContext('2d')!;g.scale(2,2);
  c.style.cssText='width:100%;height:auto;touch-action:none;border-radius:8px';
  c.setAttribute('aria-hidden','true');
  const note=document.createElement('p');note.setAttribute('role','status');
  const action=document.createElement('button');action.type='button';action.className='destination';
  let n=0,drag:number|null=null,start=0,initial=0;
  const paint=()=>{
   roll(g,n,false);
   note.textContent=n===6?'The seam is sealed. Light the wick to finish.':'Roll the wax to the right, or turn it by hand. '+n+' of 6 turns.';
   action.textContent=n===6?'Light the wick':'Turn the wax';
  };
  const turn=(value:number)=>{
   if(!pot.isConnected||!h.atBench()||value<=n||n===6)return;
   n=Math.min(6,value);paint();h.sound('wooden-spoon');
  };
  c.onpointerdown=e=>{
   if(drag!==null||!e.isPrimary||e.button!==0||n===6)return;
   drag=e.pointerId;start=e.clientX;initial=n;c.setPointerCapture(drag);
  };
  c.onpointermove=e=>{
   if(e.pointerId===drag)turn(initial+Math.floor((e.clientX-start)*9/c.getBoundingClientRect().width));
  };
  c.onlostpointercapture=()=>{drag=null;};
  action.onclick=()=>{
   if(!pot.isConnected||!h.atBench())return;
   if(n<6){turn(n+1);return;}
   const ok=apply(n);
   action.remove();
   if(ok){
    roll(g,n,true);
    if(h.nell){
     const link=document.createElement('button');link.type='button';
     link.textContent='Visit Nell · Weave a waxed cuff for the field bow';
     link.onclick=h.nell;controls.append(link);
    }
   }
   note.textContent=ok?'Honey moths visit your bench and mark ripe fruit in Briar Hollow. One has requested a salary.':'Check the shelf and reopen the bench. No extra candle was made.';
   note.tabIndex=-1;note.focus();
  };
  const controls=document.createElement("div");controls.append(note,action);
  paint();pot.append(c,controls);h.body.append(pot);action.focus();
 };
}
