// Only explicitly authored story passages can be spoken. Never read form fields or chat.
const dir=new URL('./',import.meta.url);
const score=await fetch(new URL('score.json',dir)).then(r=>r.json()).catch(()=>null);
const sound=new Audio();
sound.preload='none';
const narrating=active=>document.dispatchEvent(new CustomEvent('ih2-narrating',{detail:active}));
sound.addEventListener('playing',()=>narrating(true));
sound.addEventListener('pause',()=>{if(!current||current.play.textContent==='▶ Resume')narrating(false);});
let current,waiting;
function waitForOpening(c){
 waiting=c;
 c.play.hidden=true;
 c.skip.hidden=true;
}
function unlockOpening(){
 if(!waiting||document.hidden)return;
 const c=waiting;waiting=null;
 if(c.play.isConnected&&!current)start(c);
}
for(const event of ['pointerdown','keydown','click','touchend'])document.addEventListener(event,unlockOpening,true);
const words=s=>Array.from(s.matchAll(/\S+/gu),m=>m[0]);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const style=document.createElement('style');
style.textContent=`
.voice-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 14px}
.voice-controls button{font:600 14px/1.2 system-ui;width:auto;min-height:40px;padding:9px 14px;border-radius:24px;color:inherit;border:1px solid currentColor;background:transparent;cursor:pointer}
.voice-controls button:hover{box-shadow:inset 0 0 0 1px currentColor}
.voice-controls button[hidden]{display:none}
.voice-controls button:focus-visible{outline:3px solid #cc974e;outline-offset:3px}
.voice-controls small{font:14px/1.3 system-ui;letter-spacing:normal;text-transform:none;color:inherit}
.voice-now{background:#edbd6159;border-radius:3px}
.voice-transcript{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;
document.head.append(style);
function finish(message=''){
 const c=current;if(!c)return;
 current=null;narrating(false);
 cancelAnimationFrame(c.frame);
 sound.onended=sound.onerror=null;
 sound.pause();sound.removeAttribute('src');sound.load();
 for(const [p,original] of c.restore)p.replaceChildren(...original);
 c.skip.hidden=true;c.play.textContent='↻ Replay';c.status.textContent=message;
}
function reveal(c,clip){
 if(current!==c||c.clip!==clip)return;
 const time=sound.currentTime*1000;
 while(c.at<clip.times.length&&time>=clip.times[c.at]){
  const token=clip.nodes[c.at++];
  c.last?.classList.remove('voice-now');
  token.style.visibility='visible';token.classList.add('voice-now');c.last=token;
 }
 c.frame=requestAnimationFrame(()=>reveal(c,clip));
}
function playClip(c){
 const clip=c.clips.shift();
 if(!clip){finish();return;}
 c.clip=clip;c.at=0;
 const fail=error=>{
  if(current!==c||c.clip!==clip)return;
  if(c.opening&&error?.name==='NotAllowedError'){
   finish();waitForOpening(c);
  }else finish('Audio unavailable. Read the full passage above.');
 };
 sound.onerror=fail;
 sound.onended=()=>{
  if(current!==c||c.clip!==clip)return;
  cancelAnimationFrame(c.frame);
  for(const node of clip.nodes)node.style.visibility='visible';
  playClip(c);
 };
 sound.src=new URL(clip.name+'.mp3',dir).href;
 sound.play().catch(fail);
 reveal(c,clip);
}
function start(c){
 finish();waiting=null;c.play.hidden=false;current=c;c.restore=[];c.clips=[];c.last=null;
 c.play.textContent='Ⅱ Pause';c.skip.hidden=false;c.status.textContent='';
 for(const p of c.paragraphs){
  const original=[...p.childNodes];
  const accessible=document.createElement('span');accessible.className='voice-transcript';accessible.textContent=p.textContent;
  const line=document.createElement('span');line.setAttribute('aria-hidden','true');
  c.restore.push([p,original]);p.replaceChildren(accessible,line);
  for(const take of score[p.dataset.spoken]){
   const nodes=words(take.line).map(word=>{
    const token=document.createElement('span');token.textContent=word;
    if(!reduced.matches)token.style.visibility='hidden';
    if(line.firstChild)line.append(' ');
    line.append(token);return token;
   });
   c.clips.push({...take,nodes});
  }
 }
 playClip(c);
}
const bound=new WeakSet();
function attach(p){
 if(bound.has(p))return;
 const paragraphs=p.dataset.spoken==='bell'?[p,p.nextElementSibling]:[p];
 if(paragraphs.some(el=>!el||!score[el.dataset.spoken]||score[el.dataset.spoken].map(t=>t.line).join(' ')!==el.textContent))return;
 for(const el of paragraphs)bound.add(el);
 const controls=document.createElement('div');controls.className='voice-controls';
 const play=document.createElement('button'),skip=document.createElement('button'),status=document.createElement('small');
 play.type=skip.type='button';play.textContent='▶ Listen';
 skip.textContent='Show all';skip.hidden=true;status.setAttribute('role','status');
 const c={play,skip,status,paragraphs,opening:p.dataset.spoken==='bell'};
 play.onclick=()=>{
  if(current!==c)return start(c);
  if(sound.paused){play.textContent='Ⅱ Pause';sound.play().catch(()=>{if(current===c)finish();});}
  else{sound.pause();play.textContent='▶ Resume';}
 };
 skip.onclick=()=>{finish();play.focus();};
 controls.append(play,skip,status);paragraphs.at(-1).after(controls);
 if(c.opening){waitForOpening(c);unlockOpening();}
}
function scan(){
 if(current&&(!current.play.isConnected||current.play.closest('dialog:not([open])')))finish();
 document.querySelectorAll('[data-spoken]').forEach(attach);
}
if(score){
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 scan();
 window.addEventListener('pagehide',()=>finish());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&current)finish();else if(!document.hidden)unlockOpening();});
}
