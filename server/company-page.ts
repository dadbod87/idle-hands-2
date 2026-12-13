import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';

// Keep the code referenced by this process's HTML available when Vite
// empties dist during the next local build. Art and music stay on disk.
export async function companyPage(root='dist',arrival='server/arrival.html'){
 const voice='<script type="module" src="/audio/ferry/player.js"></script>';
 const entry=(await readFile(join(root,'index.html'),'utf8')).replace('</body>',voice+'</body>');
 const landing=(await readFile(arrival,'utf8')).replace('__SCHEMA__',TOWN_SCHEMA).replace('</body>',voice+'</body>');
 const bundles=new Map<string,Buffer>();
 for(const item of await readdir(join(root,'assets'),{withFileTypes:true})){
  if(!item.isFile()||!/^[-\w.]+\.(css|js)$/.test(item.name))continue;
  bundles.set('/assets/'+item.name,await readFile(join(root,'assets',item.name)));
 }
 for(const [,asset] of entry.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)){
  if(!bundles.has(asset))throw Error('Missing game bundle '+asset+'. Finish the local build before starting the town.');
 }
 return {entry,landing,bundles};
}
