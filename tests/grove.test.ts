import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

test('street tree layers and material depots reproduce from source at the original size',()=>{
 const temp=mkdtempSync(join(tmpdir(),'ih2-grove-'));
 try{
  mkdirSync(join(temp,'tools'));
  copyFileSync('tools/create-grove.py',join(temp,'tools/create-grove.py'));
  execFileSync('python3',['tools/create-grove.py'],{cwd:temp});
  const directory='public/art/grove';
  const original=JSON.parse(readFileSync('licenses/asset-provenance.json','utf8')).original;
  const assets=JSON.parse(readFileSync('src/game/asset-manifest.json','utf8')).assets;
  const files=readdirSync(directory).sort();
  assert.equal(files.length,9);
  assert.deepEqual(readdirSync(join(temp,directory)).sort(),files);
  for(const file of files){
   const path=join(directory,file),svg=readFileSync(path);
   assert.deepEqual(svg,readFileSync(join(temp,path)));
   const study=readFileSync(join('public/art',file.startsWith('tree-')?'variety':'depots',file),'utf8');
   const size=study.match(/width="\d+" height="\d+" viewBox="[^"]+"/)?.[0];
   assert.ok(size&&svg.toString().includes(size),file);
   const id='grove-'+file.slice(0,-4);
   assert.equal(assets.filter((a:{id:string,path:string})=>a.id===id&&a.path==='art/grove/'+file).length,1);
   const record=original.find((a:{id:string})=>a.id===id);
   assert.equal(record.path,path);
   assert.equal(record.license,'project-original');
   assert.equal(record.sha256,createHash('sha256').update(svg).digest('hex'));
  }
 }finally{rmSync(temp,{recursive:true,force:true});}
});
