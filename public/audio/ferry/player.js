// Only explicitly authored story passages can be spoken. Never read form fields or chat.
const dir=new URL('./',import.meta.url);
const score=await fetch(new URL('score.json',dir)).then(r=>r.json()).catch(()=>null);
const sound=new Audio();
sound.preload='none';
const narrating=active=>document.dispatchEvent(new CustomEvent('ih2-narrating',{detail:active}));
sound.addEventListener('playing',()=>narrating(true));
sound.addEventListener('pause',()=>{if(!current||current.play.textContent==='▶ Resume')narrating(false);});
let current;
// Decode once, keeping every sample. One media clock drives all four takes and their captions.
const clipUrl=clip=>new URL(clip.name+'.mp3',dir).href;
let crossing;
async function prepareCrossing(){
 const rate=44100,decoder=new OfflineAudioContext(1,1,rate);
 const takes=[...score.bell,...score.wax];
 const buffers=await Promise.all(takes.map(async take=>{
  const bytes=await (await fetch(clipUrl(take))).arrayBuffer();
  return decoder.decodeAudioData(bytes);
 }));
 const times=[],parts=[];
 let frames=reduced.matches?0:rate*3;
 buffers.forEach((buffer,i)=>{
  if(i)frames+=Math.round(rate*(i===score.bell.length?.48:.27));
  times.push(...takes[i].times.map(t=>t+frames*1000/rate));
  parts.push([frames,buffer.getChannelData(0)]);
  frames+=buffer.length;
 });
 const bytes=new ArrayBuffer(44+frames*2),view=new DataView(bytes);
 const label=(offset,text)=>[...text].forEach((s,i)=>view.setUint8(offset+i,s.charCodeAt(0)));
 const u32=(offset,n)=>view.setUint32(offset,n,true);
 label(0,'RIFF');u32(4,bytes.byteLength-8);label(8,'WAVEfmt ');u32(16,16);
 u32(20,0x00010001);u32(24,rate);u32(28,rate*2);u32(32,0x00100002);
 label(36,'data');u32(40,frames*2);
 for(const [offset,samples] of parts){
  for(let i=0;i<samples.length;i++){
   view.setInt16(44+2*(offset+i),Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
  }
 }
 crossing={times,url:URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))};
}
const words=s=>Array.from(s.matchAll(/\S+/gu),m=>m[0]);
const deviceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reduced={get matches(){return deviceMotion.matches||!!document.documentElement?.hasAttribute('data-reduce-motion');}};
const style=document.createElement('style');
style.textContent=`
.voice-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 14px}
.voice-controls button{font:600 14px/1.2 system-ui;width:auto;min-height:40px;padding:9px 14px;border-radius:24px;color:inherit;border:1px solid currentColor;background:transparent;cursor:pointer}
.voice-controls button:hover{box-shadow:inset 0 0 0 1px currentColor}
.voice-controls button[hidden]{display:none}
.voice-controls button:focus-visible{outline:3px solid #cc974e;outline-offset:3px}
.voice-controls small{font:14px/1.3 system-ui;letter-spacing:normal;text-transform:none;color:inherit}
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
// A single feathered reveal follows the recording through spaces and line breaks.
function prepareSweep(clip){
 const letters=[],starts=[];
 clip.nodes.forEach((node,i)=>{
  const glyphs=Array.from(node.textContent);
  const start=clip.times[i],span=Math.min(680,(clip.times[i+1]??start+510)-start);
  node.style.opacity='1';
  node.replaceChildren(...glyphs.map((ch,j)=>{
   const el=document.createElement('span');el.textContent=ch;el.style.opacity='0';
   letters.push(el);starts.push(start+span*(j+.5)/glyphs.length);
   return el;
  }));
 });
 // Smooth the pace across adjacent syllables while preserving deliberate pauses.
 return letters.map((el,i)=>{
  let sum=0,weight=0;
  for(let j=Math.max(0,i-9);j<=Math.min(i+9,letters.length-1);j++){
   const w=Math.exp(-((j-i)**2)/25);
   sum+=w*starts[j];weight+=w;
  }
  return {el,center:sum/weight-215};
 });
}
function fadeOpening(c,clip,time){
 if(reduced.matches&&!c.readable){
  c.readable=true;
  for(const take of [clip,...c.clips])for(const node of take.nodes){
   node.style.visibility='visible';node.style.opacity='1';
   for(const ch of node.children??[])ch.style.opacity='1';
  }
 }
 if(c.readable)return;
 clip.sweep??=prepareSweep(clip);
 for(let i=c.settled;i<clip.sweep.length;i++){
  const {el,center}=clip.sweep[i];
  const t=Math.min(1,(time-center+490)/980);
  if(t<=0)break;
  el.parentElement?.style.setProperty('visibility','visible');
  el.style.opacity=String(t*t*(3-2*t));
  if(t===1)c.settled=i+1;
 }
}
// Let neighboring words overlap. The recording clock controls both opacity
// and the spoken marker, so pausing mid-word freezes the fade as well.
function fadeWords(c,clip,time){
 if(reduced.matches&&!c.readable){
  c.readable=true;
  for(const take of [clip,...c.clips])for(const node of take.nodes){
   node.style.visibility='visible';
   node.style.opacity='1';
  }
 }
 if(c.readable)return;
 for(let i=c.settled;i<clip.times.length;i++){
  const cue=clip.times[i],start=Math.max(0,cue-260);
  if(time<start)break;
  const t=Math.min(1,(time-start)/(cue+220-start));
  const node=clip.nodes[i];
  node.style.visibility='visible';
  node.style.opacity=String(t*t*(3-2*t));
  if(t===1)c.settled=i+1;
 }
}
function reveal(c,clip){
 if(current!==c||c.clip!==clip)return;
 const time=sound.currentTime*1000;
 // A paused player still listens for a reduced-motion change, without
 // rewriting a half-visible word every display frame.
 if(c.previousTime===time&&(!reduced.matches||c.readable)){
  c.frame=requestAnimationFrame(()=>reveal(c,clip));return;
 }
 c.previousTime=time;
 if(c.opening)fadeOpening(c,clip,time);
 else fadeWords(c,clip,time);
 while(c.at<clip.times.length&&time>=clip.times[c.at]){
  const token=clip.nodes[c.at++];
  c.last?.classList.remove('voice-now');
  if(c.opening||!reduced.matches)token.classList.add('voice-now');
  c.last=token;
 }
 c.frame=requestAnimationFrame(()=>reveal(c,clip));
}
function playClip(c){
 const clip=c.clips.shift();
 if(!clip){finish();return;}
 c.clip=clip;c.at=0;c.settled=0;c.previousTime=undefined;
 const fail=error=>{
  if(current!==c||c.clip!==clip)return;
  finish('Audio unavailable. Read the full passage above.');
 };
 sound.onerror=fail;
 sound.onended=()=>{
  if(current!==c||c.clip!==clip)return;
  cancelAnimationFrame(c.frame);
  for(const ch of clip.sweep??[])ch.el.style.opacity='1';
  for(const node of clip.nodes){
   node.style.visibility='visible';
   node.style.opacity='1';
  }
  playClip(c);
 };
 sound.src=clip.url??clipUrl(clip);
 sound.play().catch(fail);
 reveal(c,clip);
}
function start(c){
 finish();c.play.hidden=false;current=c;c.restore=[];c.clips=[];c.last=null;c.readable=reduced.matches;
 c.play.textContent='Ⅱ Pause';c.skip.hidden=false;c.status.textContent='';
 for(const p of c.paragraphs){
  const original=[...p.childNodes];
  const accessible=document.createElement('span');accessible.className='voice-transcript';accessible.textContent=p.textContent;
  const line=document.createElement('span');line.setAttribute('aria-hidden','true');
  c.restore.push([p,original]);p.replaceChildren(accessible,line);
  for(const take of score[p.dataset.spoken]){
   const nodes=words(take.line).map(word=>{
    const token=document.createElement('span');token.textContent=word;
    if(take.name==='wax-1')token.style.fontStyle='italic';
    if(!c.readable){
     token.style.visibility='hidden';
     token.style.opacity='0';
    }
    if(line.firstChild)line.append(' ');
    line.append(token);return token;
   });
   c.clips.push({...take,nodes});
  }
 }
 if(c.opening&&crossing){
  c.clips=[{...crossing,nodes:c.clips.flatMap(t=>t.nodes)}];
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
 if(c.opening){
  document.addEventListener('ferry-begin',()=>start(c),{once:true});
 }
}
function scan(){
 if(current&&(!current.play.isConnected||current.play.closest('dialog:not([open])')))finish();
 document.querySelectorAll('[data-spoken]').forEach(attach);
}
if(score){
 new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 scan();
 window.addEventListener('pagehide',()=>finish());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden||!current)return;
  if(!current.opening)return finish();
  sound.pause();current.play.textContent='▶ Resume';narrating(false);});
}

if(document.getElementById('departure')){
 const ready=()=>document.dispatchEvent(new Event('ferry-ready'));
 if(score)prepareCrossing().catch(()=>{}).finally(ready);
 else ready();
}
