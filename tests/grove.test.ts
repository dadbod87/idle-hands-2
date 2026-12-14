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

test('the town meadow reproduces locally with the same extent as the original square',()=>{
 const temp=mkdtempSync(join(tmpdir(),'ih2-meadow-'));
 try{
  mkdirSync(join(temp,'tools'));
  mkdirSync(join(temp,'public/art/variety'),{recursive:true});
  const generator='tools/create-town-terrain.py',terrain='public/art/variety/town-terrain.svg';
  copyFileSync(generator,join(temp,generator));
  execFileSync('python3',[generator],{cwd:temp});
  const svg=readFileSync(terrain,'utf8');
  assert.equal(readFileSync(join(temp,terrain),'utf8'),svg);
  assert.match(svg,/width="1536" height="1536" viewBox="0 0 1536 1536"/);
  assert.doesNotMatch(svg,/<script|<image|<foreignObject|href="(?!#)/i);
  const manifest=JSON.parse(readFileSync('licenses/asset-provenance.json','utf8'));
  const row=manifest.original.find((r:{path:string})=>r.path===terrain);
  assert.equal(row.source,generator);
  assert.equal(row.sha256,createHash('sha256').update(svg).digest('hex'));
 }finally{rmSync(temp,{recursive:true,force:true});}
});
