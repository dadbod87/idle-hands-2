// The departing view stays visible until the first painted arrival. Only
// an unusually slow crossing needs text or an extra control.
export type CrossingSample={
 captureMs:number;restartMs:number;loadMs:number;createMs:number;paintMs:number;
 from:string;to:string;durationMs:number;worstFrameMs:number;retries:number;hidden:boolean;
};
export function watchCrossing(world:HTMLElement,from:string,to:string,started:number,retry:()=>boolean){
 const captured=performance.now();
 let loading=captured,creating=captured,painting=captured;
 // Count retries and their wait in the load phase, starting at first preload.
 let began=false;
 let previous=started,worst=0,frame=0,retries=0,done=false,hidden=document.hidden;
 const sample=(now:number)=>{
  if(done)return;
  worst=Math.max(worst,now-previous);previous=now;frame=requestAnimationFrame(sample);
 };
 frame=requestAnimationFrame(sample);
 const visibility=()=>{hidden=true;};
 document.addEventListener('visibilitychange',visibility);
 const status=document.createElement('div');
 status.className='room-wait';
 const line=document.createElement('span');
 line.setAttribute('role','status');
 const waiting=to==='workshop'?'Opening the workshop…':to==='square'?'Returning to the square…':'Preparing the next view…';
 line.textContent=waiting;
 const button=document.createElement('button');
 button.type='button';button.textContent='Retry artwork';button.hidden=true;
 status.append(line,button);
 let timer=0;
 const offer=()=>{
  line.textContent='Scenery is taking longer than usual.';
  button.hidden=false;
 };
 button.onclick=()=>{
  if(done||button.hidden||!retry())return;
  retries++;button.hidden=true;line.textContent='Trying again…';
  timer=window.setTimeout(offer,3500);
 };
 timer=window.setTimeout(()=>{
  world.append(status);
  timer=window.setTimeout(offer,3000);
 },500);
 function finish():CrossingSample{
  done=true;
  clearTimeout(timer);cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',visibility);
  const focused=status.contains(document.activeElement);
  status.remove();
  if(focused)world.querySelector('canvas')?.focus({preventScroll:true});
  const end=performance.now();
  return {from,to,captureMs:captured-started,restartMs:loading-captured,loadMs:creating-loading,
   createMs:painting-creating,paintMs:end-painting,durationMs:end-started,worstFrameMs:Math.max(worst,end-previous),retries,hidden};
 }
 return {
  preload(){if(!began){began=true;loading=performance.now();}},
  create(){creating=performance.now();},
  reveal(){painting=performance.now();},
  finish,
 };
}
