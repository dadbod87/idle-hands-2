import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cpSync,mkdtempSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {homeItemArt,carpentryDirectory} from '../src/art/joinery.ts';

test('the playable Bag and workshop share reproducible art with the accepted item dimensions',t=>{
 const temp=mkdtempSync(join(tmpdir(),'ih2-joinery-'));
 t.after(()=>rmSync(temp,{recursive:true,force:true}));
 for(const path of ['tools/create-joinery-art.py','public/art/homes','public/art/carpentry']){
  cpSync(path,join(temp,path),{recursive:true});
 }
 execFileSync('python3',['tools/create-joinery-art.py'],{cwd:temp});
 const out='public/art/joinery';
 const files=readdirSync(out).sort();
 assert.equal(files.length,20);
 assert.deepEqual(readdirSync(join(temp,out)).sort(),files);
 const provenance=JSON.parse(readFileSync('licenses/asset-provenance.json','utf8')).original;
 for(const file of files){
  const path=out+'/'+file;
  const key=file.slice(0,-4);
  const home=key.startsWith('home-');
  const url=home?homeItemArt(key):'/art/'+carpentryDirectory(key)+'/'+file;
  assert.equal('public'+url,path);
  const old=readFileSync('public/art/'+(home?'homes':'carpentry')+'/'+file,'utf8');
  const svg=readFileSync(path,'utf8');
  assert.equal(svg,readFileSync(join(temp,path),'utf8'));
  assert.equal(svg.split('>')[0],old.split('>')[0]);
  assert.notEqual(svg,old);
  assert.equal(provenance.find((a:{path:string})=>a.path===path)?.sha256,createHash('sha256').update(svg).digest('hex'));
 }
 assert.equal(homeItemArt('home-apothecary-cabinet-world'),'/art/homes/home-apothecary-cabinet-world.svg');
 assert.equal(carpentryDirectory('finishing-rack-empty'),'carpentry');
});
