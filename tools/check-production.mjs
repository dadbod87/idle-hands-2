import {readFileSync,accessSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../docs/idle-hands-2/',import.meta.url);
const doc=readFileSync(new URL('PRODUCTION.md',root),'utf8');
const {tasks}=JSON.parse(readFileSync(new URL('ROADMAP.json',root),'utf8'));
const ids=new Set(tasks.map(t=>t.id));
const linked=new Set();
let total=0,verified=0;
const sections=doc.split(/^## (?=[A-D]\d+ · )/m).slice(1);
assert(sections.length>=16);
for(const section of sections){
 const items=section.match(/^- \[[ x]\] .+$/gm)??[];
 assert(items.length>=4);
 const done=items.filter(line=>line.startsWith('- [x]'));
 for(const line of done)assert(line.includes(']('),'Add evidence to '+line);
 for(const [line] of section.matchAll(/^Related IH2 tasks .+$/gm)){
  for(const id of line.match(/\d{3}/g)??[]){
   assert(ids.has('IH2-'+id),'Unknown task '+id);
   linked.add('IH2-'+id);
  }
 }
 total+=items.length;
 verified+=done.length;
 console.log(section.split('\n')[0],done.length+'/'+items.length);
}
for(const task of tasks)if(task.status!=='done')assert(linked.has(task.id),'Assign '+task.id+' to a production section');
for(const [,link] of doc.matchAll(/\]\(([^)]+)\)/g))if(!link.startsWith('https://'))accessSync(new URL(link,root));
console.log({sections:sections.length,total,verified,remaining:total-verified,linked:linked.size});
