import {browserPart} from './browser-parts.mjs';
import {lstatSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {basename,dirname,resolve} from 'node:path';
import {spawn,spawnSync} from 'node:child_process';

// Explicit file groups keep the ordered shared-town fixture together while
// balancing measured browser work. New files must be assigned deliberately.
export function browserShards(root=resolve(fileURLToPath(new URL('..',import.meta.url)))) {
 const groups=JSON.parse(readFileSync(resolve(root,'tools/browser-shards.json'),'utf8'));
 return validateBrowserShards(groups,readdirSync(resolve(root,'tests')));
}

export function validateBrowserShards(groups,files){
 const actual=files.filter(f=>f.endsWith('.spec.ts')).sort();
 const assigned=Object.values(groups).flat();
 if(Object.keys(groups).sort().join()!=='1,2,3'||!Object.values(groups).every(g=>Array.isArray(g)&&g.length>0)||new Set(assigned).size!==assigned.length||JSON.stringify([...assigned].sort())!==JSON.stringify(actual))throw Error('Three browser shards must cover every spec file exactly once.');
 const ordered=['shared-town.spec.ts','starter-homes.spec.ts','trail.spec.ts','z-first-visit.spec.ts'];
 if(!ordered.every(f=>groups['2'].includes(f))||JSON.stringify(groups['2'])!==JSON.stringify([...groups['2']].sort()))throw Error('Preserve the ordered shared-town fixture in shard2.');
 return groups;
}

const escapePattern=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

export function browserFocus(file,title,groups=browserShards()){
 if(typeof file!=='string'||!Object.values(groups).flat().some(name=>file==='tests/'+name))
  throw Error('Choose one assigned browser spec by its exact tests/ path.');
 if(title!==undefined&&(typeof title!=='string'||!title.trim()||title.length>180))
  throw Error('Choose a short literal test-title fragment.');
 return [escapePattern(file)+'$',...(title?['--grep='+escapePattern(title)]:[])];
}

export function nativeShardOutput(shard,value){
 if(!value)return [];
 const output=resolve(value),parent=dirname(output);
 if(basename(output)!=='shard-'+shard||!/^run\.[a-zA-Z0-9]+$/.test(basename(parent))||
   !lstatSync(parent,{throwIfNoEntry:false})?.isDirectory()||lstatSync(output,{throwIfNoEntry:false}))
  throw Error('Native browser evidence requires a fresh shard directory inside its allocated run.');
 return ['--output',output];
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const [shard,...flags]=process.argv.slice(2);
 const groups=browserShards();
 const focus=shard==='focus';
 if(focus?flags.length<1||flags.length>2||!process.env.IH2_NATIVE_BROWSER_CASES:
    !['1','2','3'].includes(shard)||flags.some(f=>!['--list','--reporter=json'].includes(f)))
  throw Error('Use shard 1, 2 or 3. Focused mode is for the disposable local runner.');
 const part=process.env.IH2_BROWSER_PART;
 if(part!==undefined&&focus)throw Error('A browser part cannot run a focused case.');
 const files=part===undefined?groups[shard]:browserPart(groups,shard,part);
 const patterns=focus?browserFocus(flags[0],flags[1],groups):files.map(f=>'tests/'+escapePattern(f)+'$');
 const output=nativeShardOutput(shard,process.env.IH2_NATIVE_BROWSER_CASES);
 const reporter=focus?['--reporter=json']:flags;
 const args=['node_modules/@playwright/test/cli.js','test',...patterns,...reporter,...output];
 if(!output.length){
  const result=spawnSync(process.execPath,args,{stdio:'inherit'});
  if(result.error)throw result.error;
  process.exit(result.status??1);
 }
 const child=spawn(process.execPath,args,{stdio:'inherit',detached:true});
 const signalGroup=signal=>{
  if(!child.pid)return;
  try{process.kill(-child.pid,signal);}
  catch(error){if(error.code!=='ESRCH')throw error;}
 };
 let shutdown;
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{
  if(shutdown)return;
  // Let Playwright shut down the web servers it launched in their own groups.
  child.kill('SIGINT');
  shutdown=setTimeout(()=>signalGroup('SIGKILL'),10000);
  shutdown.unref();
 });
 child.on('error',error=>{console.error(error.message);process.exitCode=1;});
 child.on('close',code=>{clearTimeout(shutdown);process.exitCode=code??1;});
}
