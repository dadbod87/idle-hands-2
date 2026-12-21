import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const cwd=fileURLToPath(new URL('..',import.meta.url));
const env={...process.env};
for(const key of Object.keys(env))if(/^IH2_/.test(key))delete env[key];
function run(...args){
 const child=spawnSync(process.execPath,args,{cwd,env,stdio:'inherit'});
 if(child.error)throw child.error;
 if(child.status!==0)process.exit(child.status??1);
}
const suites=readdirSync(new URL('../tests/',import.meta.url))
 .filter(f=>/\.test\.(ts|mjs)$/.test(f))
 .filter(f=>!f.startsWith('server-')&&!/^(carpentry-store|collection-grant|commission-store|garden-store)\.test\.ts$/.test(f))
 .sort().map(f=>'tests/'+f);
if(!suites.length)throw Error('No offline tests found.');
console.log('Offline checks exclude PostgreSQL, live server and browser suites.');
run('--experimental-strip-types','--test','--test-concurrency=2',...suites);
run('tools/check-production.mjs');
run('tools/package-drowned-path.mjs');
run('tools/check-drowned-preview.mjs');
run('--experimental-strip-types','tools/mill-proof.mjs');
run('--experimental-strip-types','tools/package-ferry.mjs');
