import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
import {renderCrossing} from '../src/audio/crossing-score.ts';
import {wav} from '../src/design/audio-sketch.ts';

const dir='public/audio/ferry/';
const source=read('server/arrival.html','utf8');
const data=(type,bytes)=>'data:audio/'+type+';base64,'+Buffer.from(bytes).toString('base64');
const overture=read(dir+'overture.js','utf8').replaceAll('ih2:company-music','ih2:preview-music').replaceAll('ih2:music-volume','ih2:preview-volume');
const {bell,wax}=JSON.parse(read(dir+'score.json','utf8'));
const clips=Object.fromEntries([...bell,...wax].map(c=>[c.name,data('mpeg',read(dir+c.name+'.mp3'))]));
const player=read(dir+'player.js','utf8').replace(/const dir=.*\nconst score=.*\n/,'const clips='+JSON.stringify(clips)+';const score='+JSON.stringify({bell,wax})+';\n')
 .replace("new URL(clip.name+'.mp3',dir).href",'clips[clip.name]')
 .replace('await (await fetch(clipUrl(take))).arrayBuffer()', "Uint8Array.from(atob(clipUrl(take).split(',')[1]),c=>c.charCodeAt(0)).buffer");
const choose=`
const swap=document.getElementById('swap');
const intro=theme.src;
const combat="${data('wav',wav(renderCrossing(true)))}";
let fighting=false;
swap.onclick=()=>{
 fighting=!fighting;
 theme.pause();theme.src=fighting?combat:intro;
 swap.textContent=fighting?'Return to the ferry':'Hear the combat theme';
 enabled=true;if(!level)level=.45;
 void begin();
};`;
new Script(overture+choose);
new Script(player);
const html=source.slice(0,source.indexOf('<article>'))
 .replace(/<link rel="icon"[^>]+>/,'')
 .replace('/audio/ferry/Last-Ferry.wav',data('wav',read(dir+'Last-Ferry.wav')))
 .replace('<script type="module" src="/audio/ferry/overture.js"></script>','')
 +`<article><small>Score preview</small><h2>The brass watch</h2><p>Listen to the ferryman, then hear his tune return when the fighting begins.</p><button type="button" id="swap">Hear the combat theme</button></article></main>
<script type="module">${overture+choose}</script><script type="module">${player}</script></body></html>`;
assert(!/<form|<input|fetch\(|\/api\/|src="\//.test(html));
mkdirSync('.local',{recursive:true});
writeFileSync('.local/The-Last-Ferry.html',html);
console.log('Offline opening with',Object.keys(clips).length,'voice clips and two scores, no form or service requests.');
