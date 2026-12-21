import type {OutingState} from '../game/outing.ts';
import {markerStage,paintWaymarker} from '../art/waymarker.ts';

type Run=NonNullable<OutingState['active']>;
const work=[
 {x:24,y:25,label:'Straighten the west arrow',glyph:'↶'},
 {x:50,y:37,label:'Seat the pin in the joint',glyph:'●'},
 {x:50,y:60,label:'Bind the post',glyph:'⌁'}
];

// Both the diagram and the text controls submit through the same command.
// Only the newly confirmed state can start an animation. No timer advances a job.
export function repairDiagram(run:Run,animate:boolean,action?:HTMLButtonElement){
 const view=document.createElement('div');
 view.className='outing-assembly';
 view.dataset.stage=markerStage(run.stage);
 view.dataset.tool=run.tool;
 const canvas=document.createElement('canvas');
 canvas.width=400;canvas.height=360;
 canvas.setAttribute('role','img');
 canvas.setAttribute('aria-label',[
  'The town arrow is hanging loose.',
  'The west arrow hangs crooked on a timber post.',
  'The arrow points west. The brass pin is missing.',
  'The brass pin is in place. The post still needs support.',
  'The west arrow is fixed with the brass pin and '+run.tool+'.'
 ][run.stage]);
 view.append(canvas);
 const c=canvas.getContext('2d');
 if(c){
  c.scale(2,2);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(animate&&!reduced.matches&&!document.hidden){
   const start=performance.now();
   const frame=(now:number)=>{
    if(!view.isConnected)return;
    const progress=reduced.matches||document.hidden||!view.closest('dialog[open]')?1:Math.max(0,(now-start)/520);
    paintWaymarker(c,run.stage,run.tool,progress);
    if(progress<1)requestAnimationFrame(frame);
    else view.classList.remove('seating');
   };
   view.classList.add('seating');
   paintWaymarker(c,run.stage,run.tool,0);
   requestAnimationFrame(frame);
  }else paintWaymarker(c,run.stage,run.tool);
 }else canvas.replaceWith(canvas.getAttribute('aria-label')!);
 const part=work[run.stage-1];
 if(part&&action&&c){
  const target=document.createElement('button');
  target.type='button';target.className='joint-target';target.textContent=part.glyph;
  target.setAttribute('aria-label',part.label);target.title=part.label;
  target.style.left=part.x+'%';target.style.top=part.y+'%';
  target.disabled=action.disabled;
  target.onclick=()=>{if(view.isConnected&&action.isConnected)action.click();};
  view.append(target);
 }
 return view;
}
