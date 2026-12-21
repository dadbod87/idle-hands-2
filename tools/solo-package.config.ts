import {defineConfig} from '@playwright/test';
import {resolve} from 'node:path';

const root=process.env.IH2_SOLO_EXTRACTED;
if(!root)throw new Error('Set IH2_SOLO_EXTRACTED to the extracted Idle-Hands-2 folder.');
const baseURL='http://127.0.0.1:4289';
export default defineConfig({
 testDir:'../tests',
 testMatch:['pilot.spec.ts','first-morning.spec.ts','pumpworks.spec.ts','town-variety.spec.ts','bag.spec.ts'],
 grep:/walk, collision, UI lock|optional opening wakes|denied wake|fresh touch resident can follow|Muted reduced-motion Pumpworks|Closer outdoor view|paper doll gear previews|maker pocket pins|move the real hand saw/,
 workers:1,
 timeout:90000,
 outputDir:'../.local/package-check',
 use:{baseURL,channel:'chrome',headless:true,screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'node start.mjs --no-open',cwd:resolve(root),url:baseURL,reuseExistingServer:false,timeout:20000},
 reporter:'list',
});
