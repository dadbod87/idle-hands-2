import {preview} from 'vite';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';

// One stable loopback origin for this browser's solo save. No town proxy,
// database setup or automatic fallback to another port and an empty save.
const host='127.0.0.1',port=4289;
const check=process.argv.includes('--check');
const expected=await readFile(resolve('dist/index.html'),'utf8');
const app=await preview({configFile:false,preview:{host,port,strictPort:true,open:!check}});
try{
 const address='http://'+host+':'+port+'/';
 const response=await fetch(address);
 if(!response.ok||await response.text()!==expected)throw Error('The browser build does not match dist/index.html.');
 console.log('Idle Hands 2 · Solo play\n'+address);
 if(!check){
  console.log('Keep this window open during play. Press Control+C to stop.');
 }
} catch(error){
 await app.close();
 throw error;
}
if(check)await app.close();
