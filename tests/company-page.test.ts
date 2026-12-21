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

import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

test('the ferry switches an interrupted registration to sign-in and never resends the invitation',async()=>{
 const html=await readFile('server/arrival.html','utf8');
 const source=html.split('<script>').at(-1)!.split('</script>')[0];
 const submit={disabled:false},toggle={disabled:false,onclick:()=>{}};
 const box={hidden:true},message={textContent:''},invite={disabled:true,value:''};
 const form={
  elements:{invite,password:{autocomplete:''}},
  querySelector:(name:string)=>name==='button'?submit:{append(){}},
  onsubmit:async(_event:unknown)=>{},
 };
 const parts:Record<string,unknown>={form,'#switch':toggle,'#message':message,'#new':box,h2:{}};
 const requests:Record<string,string>[]=[];
 let target='';
 runInNewContext(source,{
  document:{querySelector:(id:string)=>parts[id],createElement:()=>({})},
  FormData:class extends Map<string,string>{
   constructor(){super([['name','Hazel'],['password','test-resident'],['look','bea']]);if(!invite.disabled)this.set('invite',invite.value);}
  },
  location:{replace:(url:string)=>{target=url;}},AbortSignal,
  fetch:async(path:string,init:{body:string})=>{
   if(path.endsWith('/atlas'))return {ok:false};
   requests.push(JSON.parse(init.body));
   if(requests.length===1)throw Error('offline');
   return {ok:true,status:200,json:async()=>({snapshot:{}})};
  }
 });
 toggle.onclick();invite.value='test-invitation';
 const event={preventDefault(){}};
 await Promise.all([form.onsubmit(event),form.onsubmit(event)]);
 assert.equal(requests.length,1);
 assert.equal(requests[0].look,'bea');
 assert.equal(requests[0].invite,'test-invitation');
 assert.equal(target,'');
 assert.ok(box.hidden&&invite.disabled&&!submit.disabled&&!toggle.disabled);
 assert.equal(invite.value,'');
 assert.match(message.textContent,/Sign in with the same name/);
 await form.onsubmit(event);
 assert.deepEqual(Object.keys(requests[1]).sort(),['name','password']);
 assert.equal(target,'/play?town&company&arrival');
});

import {FACINGS,ART} from '../src/art/kit.ts';
test('the fitting view follows the in-game sheet and adds no field to enrollment',async()=>{
 const html=await readFile('server/arrival.html','utf8');
 const width=64,step=(ART.frames+1)*width;
 for(const [i,facing] of FACINGS.entries()){
  assert.ok(html.includes('<option value="'+facing+'">'));
  if(i)assert.ok(html.includes('option[value="'+facing+'"]:checked){--pose:-'+step*i+'px}'));
 }
 assert.ok(html.includes('steps('+ART.frames+',end)'));
 assert.ok(html.includes('prefers-reduced-motion:no-preference'));
 assert.ok(html.includes('<select aria-label="Traveler view">'));
 for(const look of ['bea','aster','casey','devon']){
  const svg=await readFile('public/art/travelers/resident-'+look+'.svg','utf8');
  assert.ok(svg.includes('width="'+step*FACINGS.length+'" height="80"'));
 }
});
