import {build} from 'vite';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const read=path=>readFileSync(path,'utf8');
const src='data:image/svg+xml;base64,'+readFileSync('public/art/travelers/resident-devon.svg').toString('base64');
const result=await build({configFile:false,publicDir:false,logLevel:'error',define:{TRAVELER:JSON.stringify(src)},
 build:{write:false,rolldownOptions:{input:resolve('tools/briar/play.ts'),output:{codeSplitting:false,format:'iife'}}}});
const chunks=result.output.filter(f=>f.type==='chunk');
assert.equal(chunks.length,1);
const js=chunks[0].code.replace(/<\/script/gi,'<\\/script');
const stick=read('src/ui/field-touch-ring.css');
const html=read('tools/briar/play.html').replace('/*HUD*/',()=>read('src/ui/briar-controls.css'))
 .replace('/*STICK*/',()=>stick).replace('/*PLAY*/',()=>js)+'\n<!-- Phaser\n'+read('node_modules/phaser/LICENSE.md')+'\n-->';
assert(html.includes(src));
assert.equal(html.match(/<\/script>/gi)?.length,1);
assert(!/<(?:script|link|img)\s+[^>]*(?:href|src)=["']https?:/i.test(html));
new Function(js);
mkdirSync('.local',{recursive:true});
writeFileSync('.local/Briar-Hollow.html',html);
console.log('Standalone Briar Hollow',Buffer.byteLength(html),'bytes');
