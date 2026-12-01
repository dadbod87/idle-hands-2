import assert from 'node:assert/strict';
import {realpathSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import type {Pool} from 'pg';

export function explicitTestFixture(target:string|undefined,name:'ih2_test'|'ih2_http_test'){
 let url:URL;
 try{url=new URL(target??'');}
 catch{throw new Error('Set an explicit disposable '+name+' database target.');}
 if(!['postgres:','postgresql:'].includes(url.protocol)||!['127.0.0.1','localhost'].includes(url.hostname)||
   !url.port||url.port==='55432'||url.pathname!=='/'+name||url.search||url.hash)
  throw new Error('The '+name+' database target must be an explicit disposable loopback fixture.');
 return url;
}

export function isDisposableNative(url:URL,data=process.env.IH2_GLASSHOUSE_TEMP_DATA){
 return url.hostname==='127.0.0.1'&&url.port==='56371'&&
   /^\/(?:private\/)?tmp\/ih2-new-db\.[A-Za-z0-9]+\/data$/.test(data??'');
}

export async function verifyDisposableNative(pool:Pool,target:string|undefined,name:string){
 const url=new URL(target!);
 if(url.port!=='56371')return;
 assert.ok(isDisposableNative(url),'The database target is outside the native fixture boundary.');
 const {rows:[scope]}=await pool.query(
   "select current_setting('data_directory') as directory,current_database() as name",
 );
 assert.equal(scope.name,name);
 assert.equal(realpathSync(scope.directory),realpathSync(process.env.IH2_GLASSHOUSE_TEMP_DATA!));
}

/** Round-trip already verified databases against the local archive tools. */
export function nativeSqlRoundTrip(source:string,destination:string,schemas?:readonly string[]){
 const input=new URL(source),output=new URL(destination);
 assert.ok(isDisposableNative(input)&&isDisposableNative(output)&&input.host===output.host&&
   input.pathname!==output.pathname&&!input.search&&!output.search&&!input.hash&&!output.hash);
 const tools=process.env.IH2_PG_BIN;
 assert.ok(tools,'Point IH2_PG_BIN at the matching PostgreSQL 16 archive tools.');
 const execute=(tool:'pg_dump'|'pg_restore',args:string[],archive?:Buffer)=>{
  try{
   return execFileSync(join(tools,tool),args,{input:archive,maxBuffer:10*1024*1024,stdio:['pipe','pipe','pipe']});
  }catch{
   throw new Error('The disposable PostgreSQL archive round-trip failed.');
  }
 };
 const flags=['--no-owner','--no-acl'];
 const archive=execute('pg_dump',['--dbname',source,'--format=custom',...flags,...(schemas??[]).flatMap(schema=>['--schema',schema])]);
 execute('pg_restore',['--dbname',destination,'--exit-on-error',...flags],archive);
 return execute('pg_restore',['--file=-',...flags],archive).toString('utf8');
}
