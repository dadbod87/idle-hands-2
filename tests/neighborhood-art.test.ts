import{test}from'node:test';import assert from'node:assert/strict';import{readFileSync,readdirSync}from'node:fs';import{createHash}from'node:crypto';import{execFileSync}from'node:child_process';import{join}from'node:path';
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
test('original neighborhood art reproduces exactly and leaves every prior art file unchanged',()=>{
 const files=(root:string):string[]=>readdirSync(root,{withFileTypes:true}).flatMap(f=>f.isDirectory()?files(join(root,f.name)):[join(root,f.name)]),old=files('public/art').filter(p=>!p.startsWith('public/art/neighborhood/')),before=new Map(old.map(p=>[p,hash(readFileSync(p))])),root='public/art/neighborhood',newFiles=files(root),expected=new Map(newFiles.map(p=>[p,hash(readFileSync(p))]));execFileSync(process.execPath,['--experimental-strip-types','tools/create-neighborhood-art.ts']);for(const[p,h]of before)assert.equal(hash(readFileSync(p)),h,p);for(const[p,h]of expected)assert.equal(hash(readFileSync(p)),h,p);
 const catalog=JSON.parse(readFileSync(root+'/catalog.json','utf8')),manifest=JSON.parse(readFileSync('src/game/asset-manifest.json','utf8')),provenance=JSON.parse(readFileSync('licenses/asset-provenance.json','utf8'));assert.equal(catalog.assets.length,4);assert.equal(catalog.generatorSha256,hash(readFileSync(catalog.generator)));for(const a of catalog.assets){const path='public/'+manifest.assets.find((m:any)=>m.id===a.id).path;assert.equal(hash(readFileSync(path)),a.sha256);assert.equal(provenance.original.find((p:any)=>p.id===a.id).sha256,a.sha256);assert.equal(provenance.original.find((p:any)=>p.id===a.id).license,'project-original');}
});
test('vacant versus occupied site art stays distinct and only real building windows can glow',()=>{
 const root='public/art/neighborhood',catalog=JSON.parse(readFileSync(root+'/catalog.json','utf8'));for(const a of catalog.assets){const svg=readFileSync(root+'/'+a.file,'utf8');assert.ok(svg.includes(`viewBox="0 0 ${a.width} ${a.height}"`));for(const rect of svg.matchAll(/<rect\s[^>]*>/g)){const n=(key:string)=>Number(new RegExp('\\b'+key+'="([\\d.]+)"').exec(rect[0])?.[1]??0);assert.ok(n('x')+n('width')<=a.width,rect[0]);assert.ok(n('y')+n('height')<=a.height,rect[0]);}if(a.id!=='neighborhood-ground')assert.deepEqual(a.foot,{x:104,y:240});}
 const vacant=catalog.assets.find((a:any)=>a.id==='future-home-site'),boundary=catalog.assets.find((a:any)=>a.id==='home-site-boundary'),registry=catalog.assets.find((a:any)=>a.id==='housing-registry');assert.deepEqual(vacant.lightingWindows,[]);assert.deepEqual(boundary.lightingWindows,[]);assert.equal(registry.lightingWindows.length,2);assert.match(readFileSync(root+'/'+vacant.file,'utf8'),/FUTURE HOME/);assert.doesNotMatch(readFileSync(root+'/'+boundary.file,'utf8'),/FUTURE HOME/);assert.match(readFileSync(root+'/'+registry.file,'utf8'),/HOUSING REGISTRY/);
});

test('connected street surfaces are reproducible and retain their own runtime artwork',()=>{
 const street='public/art/neighborhood/connected-streets.svg';
 const original=readFileSync('public/art/neighborhood/neighborhood-ground.svg');
 const expected=readFileSync(street);
 execFileSync(process.execPath,['--experimental-strip-types','tools/create-neighborhood-streets.ts']);
 assert.deepEqual(readFileSync(street),expected);
 assert.deepEqual(readFileSync('public/art/neighborhood/neighborhood-ground.svg'),original);
 for(const surface of ['court-setts','copper-setts','birch-gravel','larkspur-track'])assert.ok(expected.includes('url(#'+surface+')'));
 const manifest=JSON.parse(readFileSync('src/game/asset-manifest.json','utf8'));
 const provenance=JSON.parse(readFileSync('licenses/asset-provenance.json','utf8'));
 assert.ok(manifest.assets.some((asset:any)=>asset.id==='connected-streets'&&asset.path===street.replace('public/','')));
 assert.equal(provenance.original.find((asset:any)=>asset.id==='connected-streets').sha256,hash(expected));
});
