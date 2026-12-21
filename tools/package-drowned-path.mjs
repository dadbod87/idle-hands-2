import {build} from 'vite';
import {writeFile,mkdir} from 'node:fs/promises';
import {Script} from 'node:vm';
const [{output}]=await build({configFile:false,build:{lib:{entry:'tools/drowned-path-preview.ts',name:'Pond',formats:['iife']},write:false,minify:true}});
const chunks=output.filter(file=>file.type==='chunk');
if(chunks.length!==1||chunks[0].imports.length||chunks[0].dynamicImports.length)throw Error('Expected a standalone preview');
const js=chunks[0].code;
new Script(js);
const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Drowned Path · Idle Hands II</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:22px 16px 48px;max-width:510px;font:16px/1.45 system-ui;background:radial-gradient(ellipse at 30% 20%,#1c4249,#071420 76%);color:#e2f1e6;min-height:100vh}
header,footer{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}header b{letter-spacing:.16em;text-transform:uppercase;font-size:12px;color:#e4bd77}p{margin:10px 0}h3{font:normal clamp(26px,6vw,37px)/1.1 Georgia;margin:0 0 8px}small{color:#adcec5;display:block}
button{cursor:pointer;color:#182932;background:#f2ce89;font:600 15px/1.2 system-ui;border-radius:9px;min-height:42px;border:1px solid #ebcf91;padding:9px 13px}
button:disabled{opacity:.36;cursor:default}button:not(:disabled):hover,button:focus-visible{background:#fff2c4;outline:2px solid white;outline-offset:1px}section>div>button{margin:5px 4px 0 0}header button,footer button{background:#112d35;color:#edcf98;font-size:13px}header button:hover,footer button:hover,button:focus-visible{color:#142733}#stock{color:#e5c782;font-size:13px}main p{font-size:15px}main [role=status]{min-height:44px}
</style></head>
<body><header><b>Idle Hands II · Preview</b><span id="stock"></span><button type="button" aria-pressed="false" id="sound">Sound off</button></header>
<main></main>
<footer><button id="restart" type="button">Restart preview</button><button id="refill" type="button" hidden>Refill preview blooms</button><small id="saved"></small></footer>
<p><small>This solo preview starts at the pond with all three memories and three blooms. Choose a direction or use the arrow keys after selecting a move. Opening the vault unlocks three rotating dives. Finish those, then refill blooms to play the bell songs and unlock The last watch. Progress stays separate from your town account.</small></p>
<script>${js.replaceAll('</script','<\\/script')}</script></body></html>`;
await mkdir('.local',{recursive:true});
await writeFile('.local/The-Drowned-Path.html',page);
console.log('Standalone preview generated',page.length);
