import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const browser=await chromium.launch();
try{
 const p=await browser.newPage({viewport:{width:568,height:250},hasTouch:true,offline:true});
 await p.goto(pathToFileURL('.local/lunch/Lunch break.html').href);
 p.setDefaultTimeout(3500);
 await p.tap('#turn');
 const ledger=p.locator('dialog');
 assert(await ledger.evaluate(d=>d.scrollHeight>d.clientHeight));
 await p.tap('#pass');
 assert.match(await p.innerText('#turn'),/Rue/);
 await p.tap('button:has-text("Scorecard")');
 await p.tap('#tide');
 assert.equal(await p.innerText('h1'),'High tide');
 await p.tap('#turn');
 await p.tap('#resume');
 assert(!await ledger.isVisible());
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),568);
 console.log('Short landscape with 250 CSS pixels of height. Ledger scrolls, both seats and tide switch reachable.');
}finally{await browser.close();}
