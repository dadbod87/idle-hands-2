// Embed only known game captures. Never include launcher output or private seat URLs.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {chances} from './policy.ts';
import {DIAL_DROP_CHANCE,DIAL_INTERVAL_MS,GUARANTEED_WIN} from '../../src/game/collector-dial.ts';
import {boats} from './procession.ts';
import {BUILD_MS} from './ferry.ts';
import {friends,portrait} from './companions.ts';
import {kits,kitArt} from './dive-kit.ts';
const folder=resolve(process.argv[2]??'.local');
const crew=resolve(process.argv[4]??folder);
const forest=resolve(process.argv[5]??'.local');
const src=id=>'data:image/png;base64,'+readFileSync(resolve((id.startsWith('moss-')||id.startsWith('pair-market')||id.startsWith('fair-')||id.startsWith('ward-')||id.startsWith('skyline-'))?forest:['bellwatch','bellclear','land-office','island-estates'].includes(id)?crew:folder,id+'.png')).toString('base64');
function shot(id,alt,caption=''){
 return `<figure><img src="${src(id)}" alt="${alt}" loading="lazy">${caption?'<figcaption>'+caption+'</figcaption>':''}</figure>`;
}
const scenes=[
 ['kiln390','A gold star in a five by five grid','02 · Fire a panel','Match each row and column total. Your design can differ from the original. Pick a tint and check the price before firing. Look for your glass at home and on the pier.'],
 ['fleet-hold320','The four marked groups of cargo crates','03 · Pack a boat','Each ledger from the third funds one voyage. Fill out each letter into a group of three connected by edges. Help me load leaves you the final square.'],
 ['fleet-boat320','The Madder Swallow with its lanterns lit','04 · Launch','Choose one supply to bring home. The camera cuts to the boat, then returns to the bench. You can keep working from where you stood.'],
 ['fleet-sails320','Two unlocked rig designs in the collection','05 · Change sails','The first '+boats+' voyages each unlock a sail. Bring back an old favorite for free or clear the mooring. Later voyages keep paying a supply of your choice.']
];
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>Idle Hands 2 · From the square to the sound</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#173a36;background:#f6efd9;font:17px/1.55 system-ui,sans-serif}
main,nav,header>div,footer>div{max-width:1140px;margin:auto;padding:0 clamp(18px,4vw,54px)}
header,footer{background:#103e3c;color:#fff3ce;padding:36px 0}
nav{display:flex;flex-wrap:wrap;gap:6px 26px;margin-top:16px;margin-bottom:18px}
a{color:inherit;font-weight:650;text-underline-offset:5px;padding:9px 0}
h1,h2,h3{font-family:Georgia,serif;font-weight:normal;line-height:1.08;margin:12px 0}
h1{font-size:clamp(36px,6vw,76px);letter-spacing:-.03em}h2{font-size:clamp(30px,4vw,50px)}h3{font-size:26px}
p{margin:10px 0;max-width:69ch}small{font:bold 13px/1.6 system-ui;text-transform:uppercase;letter-spacing:.12em;color:#835126}
header small,footer small{color:#f5cb82}
section{border-top:1px solid #bcaa80;padding:34px 0}
figure{margin:0}img{display:block;width:100%;border-radius:8px}
figcaption{font-size:14px;margin-top:9px}
.pair,.tour,.cards{display:grid;gap:26px;align-items:start;margin:22px 0}
.pair{grid-template-columns:repeat(2,minmax(0,1fr))}
.tour{grid-template-columns:1.7fr 1fr;align-items:center}
.cards{grid-template-columns:repeat(4,minmax(0,1fr))}
.cards img{height:clamp(282px,32vw,390px);object-fit:contain}
.cards p{font-size:16px}
aside{background:#e4e7cc;border-left:4px solid #26695d;padding:14px 20px;margin:22px 0}
details{border-bottom:1px solid #bca978;padding:12px 0}
summary{cursor:pointer;font-weight:bold;min-height:36px}
@media(max-width:840px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.tour{grid-template-columns:1fr}}
@media(max-width:600px){.pair,.cards{grid-template-columns:1fr}.cards img{height:380px}.cards article{border-bottom:1px solid #cabc94;padding:12px 0}}
@media print{section,figure,article{break-inside:avoid}nav{display:none}}
.collection{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,206px),1fr));gap:16px}.collection article{padding:14px;background:#efe3c4;border-radius:8px}.collection svg{width:72px;height:62px}.collection p{font-size:15px}.collection h3{font-size:22px}
</style></head><body id="top">
<header><div><small>Idle Hands II &nbsp; / &nbsp; December 12 playtest</small>
<h1>From the square to the sound</h1>
<p>Grow a radish, put a handmade window on the pier, or enlist a second captain to recover a stolen bell.</p></div></header>
<nav><a href="#square">First morning</a><a href="#quay">Bellwether</a><a href="#friends">Companions</a><a href="#guild">Guilds &amp; diving</a><a href="#forest">Mossbank</a><a href="#market">Farm &amp; market</a><a href="#crew">Two captains</a><a href="#river">Riverbank</a><a href="#land">Homes</a><a href="#rewards">Loot rules</a></nav>
<main><section id="square"><small>Solo · Offline edition</small><h2>Leave something growing</h2>
<div class="tour">${shot('portable-start1440','The town square, with depots, resident and Places control')}<div>
<p>Extract the entire offline ZIP. Keep its folder in one place. Open <b>Play.html</b> in a regular Chrome window.</p>
<p>Choose <b>Bag → Gear</b> and fit a seed pocket. Open your Journal and follow its shortcut. Plant a radish. The first one takes five real minutes and waits for you.</p></div></div>
<p>Visit the three material depots in Places. Back at the workbench, make an Optimistic planter. Open your bag to choose a spot. Set another job running and fit the joiner’s pocket to follow it.</p>
<aside>Use one tab, one browser profile and the same file location. Save data stays in that browser. Moving the folder or clearing site data can leave you starting over. The Node kit has a separate save.</aside>
</section>
<section id="quay"><small>Solo · A trip from Places</small><h2>Make your mark on Bellwether</h2>
${shot('arrival1440','A map of the three coastal estates, the bench and the vault','Start at the gold markers. The low-water chart returns with you to the neighborhood Journal.')}
<h3>01 · Bind a ledger</h3>
<p>Search for Quay in Places. Survey the Breakwater, Old mooring and Beacon. Choose a home, then visit Iona. Make and deliver lenses, hinges and wicks. Bind the ledger and pick a garden design.</p>
<p>The sorting rack supplies materials without a fight. In the Tide vault, leave enough air to collect two seals and reach the exit. Take a charter for an extra challenge. The coast has its own accelerated crafting, supplies and estates.</p>
<div class="cards">${scenes.map(([id,alt,title,desc])=>'<article>'+shot(id,alt)+'<h3>'+title+'</h3><p>'+desc+'</p></article>').join('')}</div>
</section>
<section id="friends"><small>Solo · Coastal companions</small><h2>Who’s following you home?</h2>
${shot('sky1440','Wet cobbles and lit windows on the quay','Night drizzle shown with a weather preview. The sky changes as you play. Weather leaves your timers and loot odds alone.')}
<div class="cards">${shot('friends320','Companions listed in the harbor log','Open Logbook → Companions after surveying the coast.')}${shot('portable-pair320','Pipkin in town','Pick Pipkin and return to the square.')}${shot('portable-garden-pair320','Pipkin follows in the garden','Take a walk to your garden or workshop.')}${shot('guild-home320','A banner at a coastal house','Fly your colors at your estate.')}</div>
<details><summary>How to meet all seven companions</summary><div class="collection">${friends.map(([name,goal,story],i)=>`<article><svg viewBox="-26 -21 52 42" aria-hidden="true">${portrait(i)}</svg><h3>${name}</h3><b>${goal}</b><p>${story}</p></article>`).join('')}</div></details></section>
<section id="guild"><small>Solo · Repeatable orders</small><h2>Raise your own banner</h2>
<p>Take bound ledgers to the Chandlers, fired panels to the Glaziers or vault points to the Sounders. Open Logbook → Guild orders to claim credit for earlier work. Choose a supply before signing. Seals stay with you when you change designs.</p>
<div class="cards">${shot('guild-orders320','Guild order progress','Keep signing orders for supplies even after the last unlock.')}${shot('guild-design320','Banner designer','At 18 seals, mix eight dyes, eight crests and three cuts.')}${shot('locker320','Diving equipment','You can earn every kit through guild work.')}${shot('dive320','Tide vault','Check the trip back before detouring for a cache.')}</div>
<h3>Choose your trade-off</h3><div class="collection">${kits.map((k,i)=>`<article>${kitArt(i)}<h3>${k.name}</h3><p>${k.note}</p><b>${k.source}</b></article>`).join('')}</div></section>
<section id="forest"><small>Woodland expedition · Market editions</small><h2>Follow the fog into Mossbank</h2>
<aside>Choose Idle-Hands-2-Market.zip for the solo neighborhood, quay and woodland. Extract it separately and keep using the same Play.html for that save. The Riverbank Kit includes a Node version of this solo trip and the separate two-seat Bellwatch rehearsal.</aside>
<div class="tour">${shot('moss-map1440','A forest map showing the mill, two marked stops and the nursery','The mill is in the northwest. The nursery is in the southeast. The two gold stars move between trips.')}<div>
<h3>One ledger opens the road</h3><p>Survey the quay and bind a ledger at Iona’s bench. Choose your design, then open Logbook → Mossbank. Reach both stars and deliver the seeds to the nursery.</p>
<p>Tap a neighboring stop with a gold border. Its number is the light you’ll spend. Fog moves every step. Undo and Hint are free.</p></div></div>
<div class="cards">${shot('moss-map320','The first route on a small phone','On the first trip, try Bracken and the Old oak. Look for the owl in the bark.')}${shot('moss-prize320','First delivery receipt','Your first delivery plants a Copper maple at your coastal home. Open Nursery to switch trees.')}${shot('moss-notes320','Completed field notes on a narrow screen','Visit pencil marks and deliver to save the sketches. All ten earn a carved owl.')}<article><h3>Perfect or curious?</h3><p>Match the lowest possible light cost for a 50% seed chance. A longer trip gives you 25% and a chance to spot more wildlife. After three misses your next missing tree is guaranteed.</p><p>Collect six trees. Return for supplies even after the nursery is full.</p></article></div>
<details><summary>What moves with my home?</summary><div class="cards">${shot('moss-estate320','Pearwater Croft with a maple and carved owl','Pearwater Croft')}${shot('moss-moved320','Heron Lodge with the same maple, owl and fountain','Heron Lodge')}<article><h3>Keep your garden</h3><p>Your tree, owl and fountain come with you. Use Nursery to swap trees or Field notes to put the owl away.</p></article></div></details></section>
<section id="market"><small>Mossbank · Solo</small><h2>A berry patch can pay for a stall</h2>
<p>After binding a ledger, open Farm &amp; market in the coastal Logbook. Plant Brambleberry for free. On your first trip walk from the mill to Bracken, Old oak, Hollow, Falls and the nursery. The fee is two crowns. Back at the market, harvest your berries.</p>
<div class="cards">${shot('moss-farm320','A berry bed with its growth deadline','Crops finish by elapsed time or deliveries, whichever comes first.')}${shot('moss-counter320','A farm with a second bed','Fill Mira’s order for eleven crowns. Sell one pear for four. The second bed costs fourteen.')}<article><h3>Short trips</h3><p>Brambleberry yields three after five minutes or one delivery. Mint yields six after half an hour or three deliveries.</p></article><article><h3>Long trips</h3><p>Gold pears yield nine after four hours or six deliveries. The fifth order in each set of five pays ten extra crowns. The recipe size stops growing after twelve orders.</p></article></div>
<h2>Two stalls, one delivery</h2><small>Bellwatch · Two browser seats</small>
<div class="tour">${shot('pair-market0','Bellwatch Quay market with private crop beds, partner progress and order board','The count of completed orders is shared. Stock and balances belong to each grower.')}<div><p>Visit Tide steps. Plant a crop, then each use your welcome crate to fill Mira’s order. Each player earns eleven crowns for the order and six more when both finish.</p><p>Orders can be hours apart. You can grow by real time or shared reef wins. Exchange eighteen crowns for one cargo. Six cargo pays for a first home.</p></div></div>
<h3>Light the Night fair</h3>
${shot('fair-view','Lanterns, flower boats, kites and stars at Tide steps','A completed fair in the two-seat browser test. The last gift came from Finn. Earlier gifts were set up with simulated farm visits.')}
<p>Plant berries for the lanterns, mint for the kite pavilion and pears for the flower barges. Save more berries for the sky display. Split the costs however you like. The whole first fair takes 680 crowns and 36 crops between you. Decorations stay up for the next round, when colors and crops change.</p>
<aside>Solo and Bellwatch keep separate saves and balances. The offline ZIP is single player. For two seats use Bellwatch in the Riverbank Kit on one computer.</aside></section>
<section id="crew"><small>Bellwatch · Local kit with Node.js 24</small><h2>Read the wave together</h2>
<p>In the kit’s Bellwatch folder, run Play.command on Mac or Play.cmd on Windows. Open both private seat links in separate windows on the same computer. Keep the links private. This rehearsal has its own saves.</p>
<div class="pair">${shot('bellwatch','The crew faces a crushing wave at Bell reef','One guards while the other strikes. Trade places on the next wave. A repeated guard only blocks two.')}${shot('bellclear','A recovered bell and a private hold ready for collection','Use Tune against armor. Strike together when the shell opens. Collect your own finds at the reef, even after a rematch.')}</div>
<h3>Bring home a crew medal</h3><p>Win with seven hull to spare, finish within three rounds, or each contribute in two different ways. Your best depth determines the medal color for each challenge. You can earn all three on separate runs. The medals appear on the boat and leave personal loot unchanged.</p>
</section>
<section id="river"><small>Bellwatch · Shared town restoration</small><h2>Bring the riverbank back to life</h2>
<p>At Tide steps, choose Riverbank. You can restore either building first. Work at the mill if you want cargo for a home. Restore the conservatory to earn crowns pressing syrup. Both buildings serve the whole town.</p>
<div class="cards">${shot('ward-0-320','A broken wheel and cracked glass dome','01 · One player has cleared rubble. The other can help immediately.')}${shot('ward-3-320','Four completed shifts and twelve hours of work remaining','02 · Crews start automatically after the last shift. They keep working while you are away.')}${shot('ward-4-320','The millrace has been cleared','03 · The timber frame needs mint and crowns.')}${shot('ward-10-320','New roof and mill wheel behind scaffolding','04 · Bring pears for the mill’s final stage.')}</div>
<aside>For a first shift, plant a berry at Quay market. Fill the first order with your starter produce. Harvest the new berries after five minutes or one reef victory, then spend one berry and eight crowns on the mill.</aside>
<h3>Watch the shore change</h3>
<div class="pair">${shot('skyline-0','Ruined buildings on the riverbank','The first shift puts up scaffolding beside the broken wheel.')}${shot('skyline-36','A restored mill and winter garden on the shore','The finished waterfront in a test town with simulated prior shifts.')}</div>
<p>At Quay market, Sell surplus keeps ingredients for the current order and one shift at each unfinished building. While crews work it reserves the next stage’s crops. Check the Sell and Keep lines before you commit. Save extra ingredients for fair gifts or production by selling separately.</p>
<h3>Plan a shift</h3><p>Each resident has one shift every six hours across both sites. The whole town shares the repairs. Stockpiling supplies helps, but no one can pay to skip construction. No progress is lost if you miss a day.</p>
<div class="collection"><article><h3>Clear the site</h3>4 shifts at 8 crowns and 1 crop each. Construction takes 12 hours.</article><article><h3>Rebuild the frame</h3>6 shifts at 16 crowns and 2 crops each. Construction takes 24 hours.</article><article><h3>Finish the workshop</h3>8 shifts at 24 crowns and 3 crops each. Construction takes 36 hours.</article></div>
<details><summary>See both workshops after all six stages</summary>${shot('ward-36-1280','Completed mill and domed conservatory with the cargo and syrup recipes','Test profiles used simulated prior shifts to reach this point. The mill makes one cargo per ration batch. Each syrup batch pays 38 crowns.')}<p>Each building takes 320 crowns and 40 crops. With enough supplies and perfectly timed visits, one building takes at least 4 days 12 hours together or 6 days 18 hours alone.</p></details></section>
<section id="land"><small>Bellwatch · Land office</small><h2>One deed across both shores</h2>
<div class="pair">${shot('land-office','Three homes on the quay and the ferry project','The first deed costs six cargo. A move releases your old lot and brings your trees and lights.')}${shot('island-estates','Two island properties with stone arches, trees and water','Saltglass Retreat and Mistwater Hall after the crossing. This capture used a simulated completed ferry.')}</div>
<p>Contribute six timber and four brass together. The crossing opens ${BUILD_MS/3600000} hours after the final delivery. Board at Tide steps and sketch the island. A free room on each discovered shore records lodging rights. Rooms add no production or land.</p>
<p>These five properties are illustrated deed previews. The shared practice town has its own one-plot-per-player rule and starter homes.</p>
</section>
<section id="rewards"><small>Reward rules</small><h2>Who gets the drop?</h2>
<details open><summary>Bellwatch · Both players helped</summary><p>Each contributor earns three cargo on a win. Pearl chances are ${chances.map(n=>n+'%').join(', ')} by depth. Both may win a pearl, one may win, or neither may win. Collecting first never changes your partner’s result. A special sail dye also costs fifteen cargo, so five paid victories cover it without a pearl if you save up.</p></details>
<details open><summary>Shared practice town · Collector rematches</summary><p>The dial has a personal ${DIAL_DROP_CHANCE*100}% chance per eligible rematch win. Wait ${DIAL_INTERVAL_MS/3600000} hours between eligible wins. After ${GUARANTEED_WIN} misses, redeem your notes at the salvage tray. Other residents cannot take your dial. This requires the separate development server.</p></details>
<details><summary>What about a third player?</summary><p>The design credits damage, effective defense, support and objectives once per participant. Standing nearby earns nothing. Three-player reward logic has rule tests. The playable Bellwatch rehearsal has two seats.</p></details>
</section></main>
<footer><div><small>What to notice</small><p>Where did you need directions? What did you leave running? Which thing did you want to show someone else?</p><a href="#top">Back to the square ↑</a></div></footer></body></html>`;
writeFileSync(resolve(process.argv[3]??'.local/Field-Guide.html'),html);
