"""Build an offline comparison player from the local rehearsal recordings."""
import base64
import json
from pathlib import Path
import re
import sys

folder = Path(sys.argv[1])
report = json.loads((folder / 'samples.json').read_text())
source = report['candidate']
if not re.fullmatch('[0-9a-f]{40}', source) or report['mode'] != 'video':
    raise ValueError('Expected the local video rehearsal output')
clips = {}
for shape in ('desktop', 'phone'):
    for scene in ('walk', 'exchange'):
        for build in ('prior', 'current'):
            key = f'{build}-{shape}-{scene}'
            clip = (folder / (key + '.webm')).read_bytes()
            if not clip.startswith(bytes.fromhex('1a45dfa3')):
                raise ValueError('Invalid recording ' + key)
            clips[key] = 'data:video/webm;base64,' + base64.b64encode(clip).decode('ascii')

html = r"""<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>Idle Hands II · Motion review</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#132320;color:#f5efd7;font:16px/1.45 system-ui,sans-serif}
main{max-width:1700px;margin:auto;padding:clamp(12px,2.8vw,42px)}
header,.controls,.row,.choice{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
header{justify-content:space-between;margin-bottom:18px}
h1,h2,p{margin:0}h1{font:600 clamp(24px,3vw,40px) Georgia,serif}small,h2{font:600 12px/1.5 system-ui;letter-spacing:.11em;text-transform:uppercase;color:#e1c38b}
button,select{font:inherit;font-weight:600;border:1px solid #627a69;color:inherit;background:#1d332e;padding:9px 14px;border-radius:6px;min-height:44px;cursor:pointer}
button:hover,select:hover{border-color:#f9db9c}button[aria-pressed=true],#play{color:#142722;background:#edcc90;border-color:#edcc90}
:focus-visible{outline:3px solid #9be1d2;outline-offset:4px}
.choice{gap:5px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2vw;margin:20px auto 12px}
.grid.phone{max-width:min(820px,58vh)}video{display:block;width:100%;aspect-ratio:8/5;background:#071613;object-fit:contain;border-radius:6px}
.phone video{aspect-ratio:390/844}h2{padding:0 0 7px}.controls{padding:12px 0;border-top:1px solid #476156}
input{flex:1;min-width:90px;accent-color:#edcc90;cursor:pointer;height:36px}output{font-variant-numeric:tabular-nums}
#hint{font:normal 19px/1.45 Georgia,serif;color:#fff8df}.note{color:#afc7bb;font-size:14px;margin-top:8px}
@media(max-width:700px){.grid:not(.phone){grid-template-columns:1fr}button,select{padding:8px;font-size:14px}.controls{gap:6px}#seek{order:4;flex-basis:100%}.grid{gap:10px}h2{letter-spacing:.03em}#hint{font-size:17px}}
</style>
<main>
<header><div><small>Idle Hands II &nbsp; / &nbsp; December playtest</small><h1>Movement &amp; combat</h1></div>
<div class="row"><div class="choice" role="group" aria-label="Encounter"><button data-scene="walk" aria-pressed="true">Market walk</button><button data-scene="exchange" aria-pressed="false">Pumpworks</button></div>
<div class="choice" role="group" aria-label="Screen size"><button data-shape="desktop" aria-pressed="true">Desktop</button><button data-shape="phone" aria-pressed="false">Phone</button></div></div></header>
<p id="hint" aria-live="polite"></p>
<div class="grid"><section><h2>Earlier build</h2><video muted playsinline aria-label="Earlier build"></video></section>
<section><h2>New playtest</h2><video muted playsinline aria-label="New playtest"></video></section></div>
<div class="controls">
<button id="play">Play both</button><button id="reset">Restart</button>
<input id="seek" type="range" aria-label="Playback time" value="0" min="0" max="10" step=".01"><output id="clock">0.0 s</output>
<select id="speed" aria-label="Playback speed"><option value="1">1× speed</option><option value=".5">½ speed</option><option value=".25">¼ speed</option></select>
</div>
<p class="note" id="note">Two silent Chromium recordings with the same starting position and inputs. Loading and frame timing vary. Phone view uses emulation.</p>
<p class="note">Local playtest · @SOURCE@</p>
</main>
<script>
const clips=@CLIPS@;
const all=s=>[...document.querySelectorAll(s)],videos=all('video'),get=id=>document.getElementById(id);
const play=get('play'),seek=get('seek'),speed=get('speed');
let scene='walk',shape='desktop',playing=false,frame=0,version=0;
function stop(){playing=false;cancelAnimationFrame(frame);videos.forEach(v=>v.pause());play.textContent='Play both'}
function show(t){seek.value=t;get('clock').textContent=t.toFixed(1)+' s'}
function jump(t){for(const v of videos)v.currentTime=Math.min(t,v.duration||t);show(t)}
function update(){
 if(!playing)return;
 show(Math.max(...videos.map(v=>v.currentTime)));
 if(videos.every(v=>v.ended)){stop();return}
 frame=requestAnimationFrame(update);
}
async function start(){
 if(videos.every(v=>v.ended)||+seek.value>=+seek.max-.02)jump(0);
 const id=version;
 playing=true;play.textContent='Pause';
 try{await Promise.all(videos.filter(v=>!v.ended).map(v=>v.play()));if(id===version&&playing)update()}
 catch(e){if(id!==version||!playing)return;stop();get('note').textContent='Open this file in Chrome to play both WebM clips.'}
}
function load(){
 version++;stop();show(0);
 document.querySelector('.grid').classList.toggle('phone',shape==='phone');
 get('hint').textContent=scene==='walk'?'Watch the shoulder straps and pack as the traveler turns. Look for the change underfoot from grass to stone.':'Watch the shell close, then the guard absorb the rush. Look for the opening before the counter lands.';
 for(const b of all('[data-scene]'))b.setAttribute('aria-pressed',String(b.dataset.scene===scene));
 for(const b of all('[data-shape]'))b.setAttribute('aria-pressed',String(b.dataset.shape===shape));
 videos.forEach((v,i)=>{v.src=clips[(i?'current':'prior')+'-'+shape+'-'+scene];v.playbackRate=+speed.value});
}
for(const v of videos){
 v.onloadedmetadata=()=>{if(videos.every(x=>Number.isFinite(x.duration)))seek.max=Math.max(...videos.map(x=>x.duration))};
 v.onerror=()=>{stop();get('note').textContent='Open this file in Chrome to play both WebM clips.'};
}
play.onclick=()=>playing?stop():start();
get('reset').onclick=()=>{stop();jump(0)};
seek.oninput=()=>{stop();jump(+seek.value)};
speed.onchange=()=>videos.forEach(v=>v.playbackRate=+speed.value);
for(const b of all('[data-scene]'))b.onclick=()=>{scene=b.dataset.scene;load()};
for(const b of all('[data-shape]'))b.onclick=()=>{shape=b.dataset.shape;load()};
load();
</script></html>"""
(folder / 'Idle-Hands-2-Motion.html').write_text(
    html.replace('@SOURCE@', source[:10]).replace('@CLIPS@', json.dumps(clips)),encoding='utf8')
