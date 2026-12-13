import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {companyPage} from '../server/company-page.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';

test('the actual ferry signs residents in and retains the matching game after a rebuild',async t=>{
 const root=await mkdtemp(join(tmpdir(),'ih2-entry-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const assets=join(root,'assets');
 await mkdir(assets);
 await writeFile(join(root,'index.html'),'<body><script src="/assets/town.js"></script><link href="/assets/ink.css"></body>');
 await writeFile(join(assets,'town.js'),'town 1');
 await assert.rejects(companyPage(root),/Missing game bundle/);
 await writeFile(join(assets,'ink.css'),'ink 1');
 await writeFile(join(assets,'private.map'),'skip me');
 const a=await companyPage(root);
 await rm(assets,{recursive:true});
 assert.equal(a.bundles.get('/assets/town.js')?.toString(),'town 1');
 assert.equal(a.bundles.get('/assets/ink.css')?.toString(),'ink 1');
 assert.equal(a.bundles.size,2);
 assert.ok(a.landing.includes(TOWN_SCHEMA));
 assert.ok(a.landing.includes('/api/town/login'));
 assert.ok(a.landing.includes('Create a resident'));
 assert.doesNotMatch(a.landing,/Score preview|Hear the combat theme|__SCHEMA__/);
 for(const page of [a.entry,a.landing])assert.equal(page.match(/ferry\/player.js/g)?.length,1);
});
