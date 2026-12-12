import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {cargo,svg} from './cargo-art.mjs';
const out=resolve('.local','Bellwether-Art');
mkdirSync(out,{recursive:true});
const manifest={artist:'Idle Hands II · Bellwether',source:'studies/bellwether/cargo-art.mjs',size:64,items:[]};
assert.equal(new Set(cargo.map(([id])=>id)).size,24);
assert.equal(new Set(cargo.map(item=>item[3])).size,24);
let cards='';
for(const item of cargo){
 const [id,name,group]=item,data=svg(item);
 assert.match(id,/^[a-z]+$/);
 assert(!/NaN|undefined|<script|href=|<foreignObject/.test(data));
 const path=id+'.svg';
 writeFileSync(join(out,path),data);
 manifest.items.push({id,name,group,path,sha256:createHash('sha256').update(data).digest('hex')});
 cards+='<article><small>'+group+'</small><div>'+data+'</div><strong>'+name+'</strong></article>';
}
writeFileSync(join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
writeFileSync(join(out,'Catalog.html'),`<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bellwether · Goods and fittings</title>
<style>
*{box-sizing:border-box}body{background:#142e32;color:#f7ebc8;margin:auto;font:16px system-ui;padding:26px;max-width:1050px}small{letter-spacing:.12em;text-transform:uppercase;font-size:11px;font-weight:bold;color:#ffcc7a}h1,strong{font-family:Georgia,serif}h1{margin:5px 0}header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:0 0 20px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}article{padding:14px 7px;background:#204345;border:1px solid #4a6963;border-radius:9px;text-align:center}article div{display:flex;align-items:center;justify-content:center;height:100px}svg{width:var(--size,72px);height:auto}body:has(#paper:checked) article{color:#283737;background:#f2e5bf}body:has(#paper:checked) article small{color:#86502d}select,input{accent-color:#cb833e;font:inherit}select{padding:9px;border-radius:6px}footer{margin-top:18px;color:#c4dbca;font-size:14px}@media(max-width:420px){body{padding:10px}main{grid-template-columns:1fr 1fr}}
</style><header><div><small>Idle Hands II · Bellwether Quay</small><h1>Goods and fittings</h1></div><label><input id="paper" type="checkbox"> Paper</label><label>Scale <select onchange="document.body.style.setProperty('--size',this.value+'px')"><option value="24">24</option><option>32</option><option>48</option><option selected>72</option><option>96</option></select></label></header><main>${cards}</main><footer>24 original SVG assets · The collection includes concepts for later outings. Availability varies by playtest.</footer></html>`);
