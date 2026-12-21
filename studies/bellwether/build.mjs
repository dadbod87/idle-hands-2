import {rolldown} from 'rolldown';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const bundle=await rolldown({input:'main.ts',platform:'browser'});
const {output}=await bundle.generate({format:'iife'});
await bundle.close();
const actor=await readFile('../../public/art/travelers/resident-devon.svg');
const css=await readFile('style.css','utf8');
let html=(await readFile('index.html','utf8')).replace('ACTOR',actor.toString('base64')).replace('/* STYLE */',()=>css).replace('/* CODE */',()=>output[0].code);
if(process.argv.includes('--package')){
 html=html.replace('img-src data:',"img-src data: 'self'").replace('<body>','<body data-packaged>');
}
await writeFile(process.argv[2]||'../../.local/Idle-Hands-2-Bellwether.html',html);
