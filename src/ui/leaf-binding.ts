import {binding,sewLeaf,stitches} from '../game/leaf-binding.ts';
import './leaf-binding.css';
type Host={store:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;open:(title:string)=>void;
 atPress:()=>boolean;stitch:()=>void;finish:()=>void;leave:()=>void;hint:()=>string};

export function bindAtPress(h:Host){
 const state=binding(h.store);
 if(!state)return;
 const action=document.createElement('button');
 action.type='button';action.className='destination';
 action.textContent=state==='bound'?'Read the leaf guide':'Bind a tracking guide';
 action.onclick=()=>{
  if(!h.atPress())return;
  h.open('The loose-leaf guide');
  const note=document.createElement('p'),cover=document.createElement('div'),status=document.createElement('p');
  status.setAttribute('role','status');cover.className='leaf-bind';
  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=320;canvas.setAttribute('aria-hidden','true');
  cover.append(canvas);
  const ink=canvas.getContext('2d')!;
  ink.scale(2,2);ink.lineCap='round';ink.lineJoin='round';
  const holes=Array.from({length:6},(_,i)=>({x:55+105*(i%3),y:i<3?40:120}));
  const thread:number[]=[];
  function draw(){
   ink.clearRect(0,0,320,160);
   for(const side of [0,1]){
    ink.save();ink.translate(side*320,0);ink.scale(side?-1:1,1);
    for(const y of [16,144]){
     ink.save();ink.translate(16,y);ink.scale(1,y===16?1:-1);
     ink.fillStyle='#483421';ink.fill(new Path2D('M-8 -9 L26 -9 L-8 25Z'));
     ink.fillStyle='#d4a75f';ink.fill(new Path2D('M-7 -8 L23 -8 L-7 22Z'));
     ink.fillStyle='#735135';ink.beginPath();ink.arc(0,0,3,0,Math.PI*2);ink.fill();ink.restore();
    }
    ink.restore();
   }
   ink.strokeStyle='#bd955b';ink.lineWidth=1.5;ink.strokeRect(16,14,288,132);
   for(const x of [80,185]){
    ink.save();ink.translate(x,79);ink.rotate(-.3);
    ink.fillStyle='#aa8142';ink.fill(new Path2D('M0 15 Q-18 -3 12 -16 Q24 10 0 15'));
    ink.strokeStyle='#f9d180';ink.stroke(new Path2D('M-4 20 L8 -10 M3 3 l9 -3 M0 9 l-4 -10'));ink.restore();
   }
   for(const [i,id] of thread.entries()){
    if(!i)continue;
    const a=holes[thread[i-1]],b=holes[id];
    ink.save();ink.translate(0,3);ink.strokeStyle='#111e20aa';ink.lineWidth=9;
    ink.beginPath();ink.moveTo(a.x,a.y);ink.lineTo(b.x,b.y);ink.stroke();ink.restore();
    for(const [width,color] of [[8,'#162c2c'],[5,'#d89c49'],[2,'#ffedac']] as const){
     ink.lineWidth=width;ink.strokeStyle=color;
     ink.beginPath();ink.moveTo(a.x,a.y);ink.lineTo(b.x,b.y);ink.stroke();
    }
   }
   holes.forEach(({x,y},i)=>{
    const next=stitches[thread.length]===i,done=thread.includes(i);
    for(const [radius,color] of [[next?20:15,next?'#fff5ba':'#251f1c'],[13,next?'#8ff4d8':'#d8a45c'],[9,done?'#fce6a1':'#163530']] as const){
     ink.fillStyle=color;ink.beginPath();ink.arc(x,y,radius,0,7);ink.fill();
    }
    if(next){ink.fillStyle='#fff7d5';ink.font='bold 14px serif';ink.textAlign='center';ink.fillText(String(thread.length+1),x,y+5);}
   });
  }
  h.body.append(note,cover,status);
  const finish=()=>{
   note.textContent='Tracking guide bound. The Bailiff has asked that you stop referring to him as a specimen.';
   status.textContent=h.hint();
   const out=document.createElement('button');out.type='button';out.className='destination';
   out.textContent='Walk to the Inkwood exit';out.onclick=h.leave;h.body.append(out);
  };
  if(binding(h.store)==='bound'){thread.push(...stitches);draw();finish();return;}
  note.textContent='Trace the lit eyelets or tap each in turn. Bind a copy of the print to reveal tracks in Inkwood. Your framed leaf stays yours.';
  const buttons=holes.map(({x,y},i)=>{
   const b=document.createElement('button');b.type='button';
   b.style.left=x/3.2+'%';b.style.top=y/1.6+'%';
   b.setAttribute('aria-label','Eyelet '+(i+1));b.onclick=()=>stitch(i);
   cover.append(b);return b;
  });
  function update(){
   draw();
   buttons.forEach((b,i)=>{b.disabled=i!==stitches[thread.length];});
   status.textContent='Stitch '+(thread.length+1)+' of 6 · '+(stitches[thread.length]<3?'top':'bottom')+
    [' left',' middle',' right'][stitches[thread.length]%3];
  }
  function stitch(i:number){
   if(i!==stitches[thread.length]||!cover.isConnected||!h.atPress())return;
   const keyboard=document.activeElement===buttons[i];
   thread.push(i);
   if(thread.length<stitches.length){
    update();h.stitch();if(keyboard)buttons[stitches[thread.length]].focus({preventScroll:true});
    return;
   }
   if(!sewLeaf(h.store,thread)&&binding(h.store)!=='bound'){
    thread.pop();update();status.textContent='Could not bind the guide. Check storage and retry the last stitch.';return;
   }
   buttons.forEach(b=>b.remove());draw();h.finish();finish();
  }
  const trace=(e:PointerEvent)=>{
   if(!e.isPrimary||!e.buttons)return;
   const i=stitches[thread.length];
   if(i===undefined)return;
   const r=buttons[i].getBoundingClientRect();
   if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=23)stitch(i);
  };
  cover.onpointerdown=e=>{if(e.isPrimary)cover.setPointerCapture(e.pointerId);trace(e);};
  cover.onpointermove=trace;update();
 };
 h.body.append(action);
}
