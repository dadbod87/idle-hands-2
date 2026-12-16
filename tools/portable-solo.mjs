import {inlineDrawing} from './portable-svg.mjs';
import {portableFerry} from './portable-ferry.mjs';
// Build a file:// edition. No file server, browser extensions or runtime dependencies.
// All adaptations are scoped to this build, leaving the ordinary game loader intact.

import {build} from 'vite';
import {readdirSync,readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const output=resolve('.local/Portable');
mkdirSync(output,{recursive:true});
execFileSync(process.execPath,['tools/briar/build.mjs']);
cpSync('.local/Briar-Hollow.html',output+'/Briar-Hollow.html');
cpSync('tools/OFFLINE.txt',output+'/Readme.txt');
const data={};
for(const path of readdirSync('public/art',{recursive:true})){
 if(path.endsWith('.svg'))data['./art/'+path]=inlineDrawing(readFileSync('public/art/'+path,'utf8'));
}
assert(Object.keys(data).length>390);
const shore=resolve('.local/trip.html');
execFileSync(process.execPath,['studies/bellwether/build.mjs',shore,'--package']);
const coast=readFileSync(shore,'utf8').replace('location.hash.slice(1)','document.body.dataset.outfit').replace('<body data-packaged>','<body data-packaged data-outfit="OUTFIT_TOKEN">')
 .replaceAll('/art/','./art/').replace("img-src data: 'self'","img-src data: file:");
assert(!coast.includes('"/art/'));
assert(coast.includes('document.body.dataset.outfit'));
function adapt(code,from,to){
 assert.equal(code.split(from).length,2,'Expected one match for '+from);
 return code.replace(from,()=>to);
}
function resolveSvg(code){
 const count=code.split('this.load.svg(').length-1;
 assert.equal(count,22); // OrchardCart draws the packing station without a separate SVG request.
 return code.replaceAll('this.load.svg(','portableSvg(this.load,');
}
const transform={
 name:'ih2-portable',enforce:'pre',
 transform(code,id){
  if(!id.startsWith(resolve('src')+'/')||!id.endsWith('.ts'))return;
  if(id.endsWith('/phaser/WorldScene.ts'))code=adapt(resolveSvg(code,id),'preview.src=url;','preview.src=sheets[url]??url;');
  // File URLs have distinct opaque origins. Read pixels only from embedded art.
  if(id.endsWith('/ui/portrait-editor.ts')){
   code=adapt(code,"'/art/travelers/resident-'+rig()+'.svg'","sheets['./art/travelers/resident-'+rig()+'.svg']");
   code=adapt(code,"'/art/headwear/'+headwear.value+'.svg'","sheets['./art/headwear/'+headwear.value+'.svg']");
  }
  if(id.endsWith('/ui/traveler-style.ts')){
   code=adapt(code,"'/art/travelers/resident-'+rig+'.svg'","sheets['./art/travelers/resident-'+rig+'.svg']");
  }
  if(id.endsWith('/main.ts')){
   code=adapt(code,"const townMode=launchParams.has('town');","const townMode=false;");
   code=adapt(code,"enter.textContent='Open shared practice town';","enter.disabled=true;enter.textContent='Shared practice needs a local server';");
  }
  if(id.endsWith('/audio/place-music.ts')){
   code="import MusicWorker from './score-worker.ts?worker&inline';\n"+adapt(code,
    "new Worker(new URL('./score-worker.ts', import.meta.url), { type: 'module' })","new MusicWorker()");
  }
  if(id.endsWith('/ui/coastal-trip.ts')){
   code=adapt(code,"frame.src='/assets/bellwether.html#'+residentArt(rig)+'/'+(hat??'');",
    "frame.srcdoc=portableShore.replace('OUTFIT_TOKEN',residentArt(rig)+'/'+(hat??''));");
   code=adapt(code,"chart.src='/assets/low-water.svg';","chart.src='./low-water.svg';");
  }
  return {code:code.replaceAll('url(/art/','url(./art/').replace(/(["'\x60])\/art\//g,'$1./art/'),map:null};
 }
};
const built=await build({configFile:false,plugins:[transform],base:'./',publicDir:false,logLevel:'error',
 build:{write:false,cssCodeSplit:false,rolldownOptions:{input:resolve('src/main.ts'),output:{codeSplitting:false,format:'iife'}}}});
const chunks=built.output.filter(f=>f.type==='chunk');
assert.equal(chunks.length,1);
const css=built.output.filter(f=>f.fileName.endsWith('.css')).map(f=>f.source).join('\n').replaceAll('url(/art/','url(./art/');
assert(css.length>1000);
const script=chunks[0].code;
assert(script.includes('portableSvg(')&&script.includes('portableShore'));
const startup='const sheets='+JSON.stringify(data)+';function portableSvg(loader,id,key,...args){return loader.svg(id,sheets[key]??key,...args)};const portableShore='+JSON.stringify(coast)+';';
let html=readFileSync('index.html','utf8').replace('href="/art/','href="./art/')
 .replace('<head>',()=>'<head><meta name="ih2-coast" content="1"><meta name="ih2-briar-practice" content="1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob: file:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; worker-src blob:; frame-src \'self\' about:; media-src blob: data:"><style>'+css+'</style>');
// Preserve module scoping in the classic file:// script. In sloppy mode
// block functions can overwrite unrelated minified bindings (including Zod).
html=adapt(html,'<script type="module" src="/src/main.ts"></script>','<script>"use strict";'+(startup+script).replace(/<\/script/gi,'<\\/script')+'</script>');
assert(!/(?<!\.)\/art\//.test(html),'An absolute artwork URL survived the offline build');
assert(html.includes('Briar-Hollow.html')&&html.includes('ih2-briar-practice'));
writeFileSync(output+'/Play.html',html);
writeFileSync(output+'/The-Last-Ferry.html',portableFerry());
cpSync('public/audio/ferry/CREDITS.txt',output+'/Ferry-Credits.txt');
cpSync('public/art',output+'/art',{recursive:true});
cpSync('public/licenses',output+'/licenses',{recursive:true});
cpSync('studies/bellwether/low-water.svg',output+'/low-water.svg');
console.log('Portable build',html.length,'characters',Object.keys(data).length,'inline scene sources');
