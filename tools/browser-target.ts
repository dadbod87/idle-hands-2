import {realpathSync} from 'node:fs';
import type {Pool} from 'pg';
import {database} from '../server/db.ts';

const NATIVE_BROWSER_PORT='56373';
const disposablePath=/^\/(?:private\/)?tmp\/ih2-browser-db\.[a-zA-Z0-9]+\/data$/;
const refused=()=>Error('Browser fixtures require an explicit matching disposable local or CI target. Protected practice databases are refused.');

export function isNativeBrowserTarget(url:URL,nativeData:string|undefined){
  return url.port===NATIVE_BROWSER_PORT&&url.hostname==='127.0.0.1'&&url.username==='ih2'&&
    disposablePath.test(nativeData??'');
}

export async function confirmNativeBrowserTarget(pool:Pool,url:URL,nativeData:string){
  const confirmed=(await pool.query(
    "select current_setting('data_directory') as directory, current_database() as name, current_user as role",
  )).rows[0];
  const directory=realpathSync(confirmed.directory);
  if(!isNativeBrowserTarget(url,nativeData)||confirmed.name!==url.pathname.slice(1)||confirmed.role!=='ih2'||
    !disposablePath.test(directory)||directory!==realpathSync(nativeData))throw refused();
}

/** Destructive fixtures require an explicit target before a Pool or socket exists. */
export function browserTarget(value: string | undefined, options: {ci?: string; container?: string; nativeData?:string},
  destination: 'ih2_browser' | 'ih2_cafe_browser' | 'ih2_neighborhood_browser' | 'ih2_housing_browser' | 'ih2_housing_review' = 'ih2_browser') {
  let url: URL;
  try { if (!value) throw refused(); url = new URL(value); } catch { throw refused(); }
  const local = url.port === '55434' && options.container === 'idle-hands-2-cafe-candidate-pg';
  const ci = options.ci === 'true' && url.port === '5432' && /^[a-f0-9]{12,64}$/.test(options.container ?? '');
  const native=isNativeBrowserTarget(url,options.nativeData);
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !['127.0.0.1', 'localhost'].includes(url.hostname) ||
    !['/ih2_browser', ...(destination === 'ih2_neighborhood_browser' ? ['/ih2_neighborhood_browser'] : [])].includes(url.pathname) ||
    url.search || url.hash || (!local && !ci && !native)) throw refused();
  url.pathname = '/' + destination;
  return url.href;
}

export async function openBrowserDatabase(destination?: Parameters<typeof browserTarget>[2], source=process.env.IH2_BROWSER_DATABASE_URL) {
  const nativeData=process.env.IH2_BROWSER_NATIVE_DATA;
  const url=browserTarget(source,{ci:process.env.CI,container:process.env.IH2_PG_CONTAINER,nativeData},destination);
  const target=new URL(url),pool=database(url);
  if(target.port===NATIVE_BROWSER_PORT){
    try{
      await confirmNativeBrowserTarget(pool,target,nativeData!);
    }catch{
      await pool.end();
      throw refused();
    }
  }
  return {url,pool};
}
