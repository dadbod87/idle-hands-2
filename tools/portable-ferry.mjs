// The solo prologue uses the actual crossing, audio, timing and playback
// controls. Keep the shared sign-in form and network endpoints out of it.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

export function portableFerry({link=true}={}){
 const path='public/audio/ferry/';
 const read=name=>readFileSync(path+name,'utf8');
 const uri=(file,type)=>'data:'+type+';base64,'+readFileSync(path+file).toString('base64');
 const {bell,wax}=JSON.parse(read('score.json'));
 const recordings=Object.fromEntries([...bell,...wax].map(({name})=>[name,uri(name+'.mp3','audio/mpeg')]));
 const score=JSON.stringify({bell,wax});
 const source=readFileSync('server/arrival.html','utf8');
 const cut=source.indexOf('</section><article>');
 assert(cut>0);
 const html=source.slice(0,cut)
  .replace(/<link rel="icon"[^>]*>/,'<link rel="icon" href="data:,">')
  .replace('/audio/ferry/Last-Ferry.wav',()=>uri('Last-Ferry.wav','audio/wav'))
  .replace('<script type="module" src="/audio/ferry/overture.js"></script>',()=>'<script type="module">'+read('overture.js')+'</script>');
 const player=read('player.js')
  .replace(/const dir=.*\nconst score=.*\n/,()=>`const score=${score};\nconst recordings=${JSON.stringify(recordings)};\n`)
  .replace(/const clipUrl=.*\n/,'const clipUrl=clip=>recordings[clip.name];\n');
 const next=link?'<a class="land" href="./Play.html">Enter Ledgerwick</a>':'';
 const result=html+`<style>
 main{display:block;width:min(100%,34rem);margin:0 auto 13vh}
 main section{background:linear-gradient(155deg,#102732ed,#10242bc9);border:1px solid #c4a26799;border-radius:18px;padding:clamp(15px,3vw,32px)}
 section p{font:clamp(17px,2.3vw,21px)/1.5 Georgia,serif}
 .land{display:inline-block;text-decoration:none;font:bold 17px Georgia;color:#183830;background:#f6d394;border-radius:8px;padding:13px 18px;margin:10px 0 0 6px}
 @media(max-width:740px),(max-height:530px){main{margin:0}section p{font-size:17px}body{padding:12px}h1{font-size:34px}}
 </style>${next}</section></main>
 <script type="module">${player}</script></body></html>`;
 assert(!result.includes('import.meta.url')&&!result.includes('<form')&&!result.includes('/api/'));
 return result;
}
