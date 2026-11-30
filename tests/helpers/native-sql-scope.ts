import assert from 'node:assert/strict';
import {realpathSync} from 'node:fs';
import type {Pool} from 'pg';

export function isDisposableNative(url:URL){
 return url.hostname==='127.0.0.1'&&url.port==='56371'&&
   /^\/(?:private\/)?tmp\/ih2-new-db\.[A-Za-z0-9]+\/data$/.test(process.env.IH2_GLASSHOUSE_TEMP_DATA??'');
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
