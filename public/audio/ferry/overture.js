// Let the first intentional interaction unlock playback. The account form works without audio.
const theme=document.getElementById('overture');
const control=document.getElementById('overture-control');
let enabled=true,voice=false,level=.45,starting=false,fade;
try{
 enabled=localStorage.getItem('ih2:company-music')!=='off';
 const saved=localStorage.getItem('ih2:music-volume');
 if(saved!==null&&Number(saved)>=0&&Number(saved)<=1)level=Number(saved);
}catch{}
function paint(){
 const on=!theme.paused;
 control.textContent=on?'Pause music':'Play music';
 control.setAttribute('aria-pressed',String(on));
}
function mix(){
 cancelAnimationFrame(fade);
 const target=level*(voice?.2:.84),from=theme.volume,begin=performance.now();
 function tick(){
  const t=Math.min(1,Math.max(0,(performance.now()-begin)/(voice?125:560)));
  theme.volume=from*(1-t)+target*t;
  if(t<1)fade=requestAnimationFrame(tick);
 }
 tick();
}
async function begin(){
 if(!enabled||starting||!theme.paused||document.hidden||!level)return;
 starting=true;
 try{theme.volume=0;await theme.play();mix();}
 catch{control.title='Select Play music to retry.';}
 finally{starting=false;paint();}
}
function unlock(event){
 if(event.target!==control&&event.isTrusted)void begin();
}
for(const kind of ['click','keydown','pointerdown'])document.addEventListener(kind,unlock,true);
control.onclick=()=>{
 enabled=theme.paused;
 if(enabled&&level===0){
  level=.45;
  try{localStorage.setItem('ih2:music-volume',String(level));}catch{}
 }
 try{localStorage.setItem('ih2:company-music',enabled?'on':'off');}catch{}
 if(enabled)void begin();else theme.pause();
 paint();
};
document.addEventListener('ih2-narrating',event=>{
 voice=event.detail===true;
 document.body.classList.toggle('telling',voice);
 mix();
});
function quiet(){theme.pause();cancelAnimationFrame(fade);paint();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();});
window.addEventListener('pagehide',quiet);
paint();
