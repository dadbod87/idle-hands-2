import {build} from 'vite';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
const result=await build({configFile:false,publicDir:false,build:{write:false,lib:{entry:'tools/storm-practice.mjs',name:'StormPractice',formats:['iife']}}});
const code=(Array.isArray(result)?result[0]:result).output[0].code;
new Script(code);
const page=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>Stormhart · Idle Hands II</title>
<style>
*{box-sizing:border-box}body{color:#d5ebe5;background:radial-gradient(ellipse at 50% 5%,#204653,#071420 70%) fixed;margin:0;padding:24px 12px 40px;font:16px/1.4 system-ui}header,footer{text-align:center}header small{font-size:11px;letter-spacing:.25em;color:#a6d4c6}h1,h2{font:normal 54px/1 Georgia;color:#ffe5a3;margin:10px 0}h2{font-size:26px;text-align:center}header p{max-width:670px;margin:10px auto}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:1060px;margin:24px auto 14px;gap:18px}dialog[open]{position:static;width:100%;max-width:none;padding:0;background:none;border:0;margin:0}dialog .ih2-storm{margin:0;padding:16px;box-shadow:0 14px 38px #02081155}button{border:0;border-radius:7px;padding:10px 15px;color:#102838;background:#ffe1a1;font:600 15px system-ui;cursor:pointer}button:disabled{cursor:default;opacity:.55}button:focus-visible,summary:focus-visible{outline:3px solid #f9c167;outline-offset:2px}footer{color:#abcbc8;font-size:14px}footer button{margin:0 4px 12px}
@media(max-width:760px){main{grid-template-columns:1fr}h1{font-size:42px}dialog .ih2-storm{padding:10px}}
</style>
<header><small>IDLE HANDS II · SOUTH MEADOW</small><h1>Stormhart</h1><p>Control both travelers. Open with Hazel’s Echo, then use Pippin’s Spark. When the antlers turn gold, choose Shelter for both.</p></header>
<main><section><h2>Hazel</h2><dialog open aria-label="Hazel"></dialog></section><section><h2>Pippin</h2><dialog open aria-label="Pippin"></dialog></section></main>
<footer><button id="again" disabled>Skip rest</button><button onclick="location.reload()">Reset practice</button><br>Offline practice · Simulated party · Rewards stay here until you reload.</footer>
<script>${code.replaceAll('</script','<\\/script')}</script></html>`;
mkdirSync('.local',{recursive:true});writeFileSync('.local/Stormhart.html',page);
