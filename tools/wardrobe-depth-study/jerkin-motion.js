const actor=document.querySelector('#jerkin-actor');
const rig=document.querySelector('#jerkin-rig');
const facing=document.querySelector('#jerkin-facing');
const walk=document.querySelector('#jerkin-walk');
const notice=document.querySelector('#jerkin-note');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let timer=0;

function draw(pose=0){
 const remaining=Number(facing.value)*7+pose;
 actor.style.backgroundImage='url(./art/jerkin-poses.svg),url(/art/variety/resident-'+rig.value.toLowerCase()+'.svg)';
 actor.style.backgroundPositionX=-remaining*128+'px';
 actor.dataset.frame=String(remaining);
 actor.setAttribute('aria-label',rig.value+' in Hedgehide Jerkin · '+facing.selectedOptions[0].textContent);
}
function reset(){
 clearInterval(timer);
 timer=0;
 notice.textContent='';
 draw();
}
rig.onchange=facing.onchange=reset;
walk.onclick=()=>{
 reset();
 if(motion.matches){notice.textContent='Still pose shown for reduced motion.';return;}
 let pose=1;
 notice.textContent='Walking.';
 draw(pose);
 timer=setInterval(()=>{
  pose++;
  if(pose<=6)draw(pose);
  else{
   reset();
   notice.textContent='Walk complete.';
  }
 },115);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
motion.addEventListener('change',reset);
draw();
