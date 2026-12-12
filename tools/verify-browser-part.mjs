import {readFileSync} from 'node:fs';
import {browserShards} from './run-browser-shard.mjs';
import {browserPart,verifyBrowserPart} from './browser-parts.mjs';

const [shard,part]=process.argv.slice(2);
const files=browserPart(browserShards(),shard,part);
const read=name=>JSON.parse(readFileSync(name,'utf8'));
const count=verifyBrowserPart(files,read('browser-collection.json'),read('browser-results.json'));
console.log('Verified '+count+' unique passes across '+files.length+' files in '+shard+' '+part+'.');
