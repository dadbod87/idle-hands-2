// Run from the repository root with the same pinned Node as the game.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {HIGH} from './high-tide.mjs';
import {inlineDrawing} from '../portable-svg.mjs';

const read=file=>readFileSync(file,'utf8');
const art=Object.fromEntries(['pool','paddler','lunch','reef','secretary','citation'].map(name=>
 [name,inlineDrawing(read('public/art/quay/'+name+'.svg'))]));
const logic=read('src/game/lunch-break.ts').replace(/^export /gm,'');
const game=read('src/ui/lunch-break.ts').replace(/^import .*$/gm,'').replace(/^export /gm,'');
function replaceOnce(source,match,replacement){
 if(source.split(match).length!==2)throw Error('Review lunch card adapter for '+match);
 return source.replace(match,()=>replacement);
}
// Keep the actual game and its tab bookmark. Observe a win at the same
// point as the in-town medal. Apply this observer only to the standalone copy.
const observed=replaceOnce(game,'const done=!state.left.length;',
 'const done=!state.left.length;if(done)h.finished(round,path);');
const intro=replaceOnce(observed,
 'Tap an arrow to swim straight to it. Pick up every sandwich along the way.',
 'Tap an arrow. Glide to a rock or shore. Catch every sandwich on the way.');
const ui=replaceOnce(intro,"'/art/quay/'+piece+'.svg'","art[piece]");
const css=read('src/ui/lunch-break.css')+'\n'+read('tools/lunch/card.css');
const script='const HIGH='+JSON.stringify(HIGH)+';const art='+JSON.stringify(art)+';\n'+stripTypeScriptTypes(logic+'\n'+ui)+'\n'+read('tools/lunch/card.js');
const html=replaceOnce(replaceOnce(read('tools/lunch/card.html'),'/*style*/',css),'/*script*/',script)
 .replaceAll(/\/art\/quay\/(\w+)\.svg/g,(_,name)=>{
  if(!art[name])throw Error('Missing '+name);
  return art[name];
 });
mkdirSync('.local/lunch',{recursive:true});
writeFileSync('.local/lunch/Lunch break.html',html);
console.log('Wrote '+Buffer.byteLength(html)+' bytes');
