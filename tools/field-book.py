"""Build a self-contained field book from reviewed screenshots, without game access."""
from pathlib import Path
from base64 import b64encode
from html import escape
from struct import unpack

source = Path('docs/evidence/IH2-248')
book = Path('.local/Field-Book.html')
book.parent.mkdir(exist_ok=True)
chapters = [
 ('Briar Hollow', 'Mind the paws', 'Open Briar-Hollow.html. Choose Practice for a pause. For a standard controller, switch Controller on, press a button and release. Left bumper steps, right hits. Bottom hits and right steps. Swap them in Practice if you prefer. Start opens Practice. To learn just one move, open Footwork school. Each attempt starts with Step ready and leaves your real score alone. Try the four-question Pop quiz. Dodge both kinds of attack twice in a surprise order. With a friend, try Paw court. Pass the device when the first bout ends. You both get the same attacks and speed. Fewer hits break a tie on counters, then the court checks your oatcake.', [
  ('667-sidestep', 'Read the shoulders', 'The Bailiff has lowered his shoulders. Two chalk marks flank the lane.',
   'Leaves rustle and the shoulders drop. Move across the stripe. Tap a footprint, then Step. On keyboard hold a direction and press Q. You can still get caught halfway.',
   'Running straight back keeps you in the lane. Turn sideways. For a raised paw and two swishes, circle behind or clear the whole fan.'),
  ('rush-count', 'Wait for the opening', 'Chevrons count down over a rush.',
   'The chevrons disappear as the attack approaches. Stay clear through impact. Listen for two rising notes, get close and tap Hit or press Space. R eats your oatcake.',
   'In Paw shuffle the Bailiff attacks twice before each opening. You owe him two dodges. His office does not accept partial payments.'),
  ('retry-route', 'Appeal a decision', 'Last hit shows the original route and the retry at the same instant.',
   'In Last hit, jump to the last safe spot or first movement. Choose Practice last dodge. Try a different way out. In Last hit, drag the slider to compare your white dot with the gold ring from your retry.',
   'Turn on Step preview for a held direction. Ring means clear, X means danger and two bars mean retreat. Try 70% speed in Practice. A tap on Step up to 140 milliseconds before it is ready can carry through. Picking another destination cancels the request.'),
  ('gold-mark', 'Qualify as a nut accountant', 'One footprint bears a gold acorn.',
   'In Practice, open the Bailiff’s casebook for six fixed challenges. Start Court Day to try all six with one appeal. A retreat is voluntary. Choose Back into the ring under Practice to return. Choose Keep seals on this browser if you want to continue later. After a win, Race my trail shows your fastest run at that pace. The violet trail lasts one visit and hides with reduced motion. For a single random challenge, select Acorn audit. Be on the gold mark when the attack lands. Collect four and win. Check the Woodland press for a souvenir before your next victory.',
   'Try Center footprint taps in Practice. It aims near misses inside a chalk circle at its center. You still have to arrive in time. Leaving the ring returns the acorns to their legal owners.')]),
 ('Pumpworks', 'The Dry Socks Society', 'Extract the entire solo ZIP and open Play.html in Chrome. Keep the same folder and browser profile for your save. Follow the field guide to the locker. Fit a sounding rod and test the bell on the safe bank.', [
  ('hopper-step', 'Cross the bridge', 'The traveler has stepped out of the Hopper’s lunge.',
   'Sidestep a lunge. When Queue hit appears, tap Strike once and stay in reach. The words Hit queued confirm the input. Against a splash, run beyond the circle.',
   'Follow the chalk mark out of the splash. Step from danger as the gold edge appears and clear the attack without bracing to get Step back immediately. This is called a Skim. During a warning, Step accepts presses up to 140 ms early. Look for Queued.'),
  ('socks-recap', 'Get a clean stamp', 'The rematch report records contacts and counters.',
   'After reporting, return to the dry bench. Win a rematch using counters alone and take no hits. Check the Journal for a stamp or the reason you missed it.',
   'A braced hit still counts as wet socks. Check the report before reloading. Try Overtime at the dry bench for a bell instead. Sidestep the rush, run clear of the splash and come back for one counter. Stay untouched for a Silent bell. Either bell unlocks Double Time. Two croaks warn of the second rush. Cross two rushes, run out of the splash, then counter. A spotless card earns Foreman of Puddles.'),
  ('dry-socks-room', 'Exhibit the evidence', 'The workshop displays a framed pair of socks.',
   'Your first stamp unlocks The last dry pair. Preview it under Dry Socks Society in Journal, then choose Display print. Find Under the bridge in Workshop rugs.',
   'Earn all four stamps for Royal laundry. Crown not included. The monarchy is going through a delicate spin cycle.')]),
 ('Workshop', 'Measure twice', 'Begin with a planter. Find the material depots under Places and bring the supplies to the bench. Pin a recipe to get directions to the next ingredient. In Journal, open Skills & town progress. Harvest rested crops for double Gardening XP. Deliver hampers or collect easels for Carpentry. Serve three café tastings to become Knight of the Round Ladle. Wear a mastered trade title on your portrait.', [
  ('bench-plan', 'Price a project', 'The planner totals materials for several jobs.',
   'Add jobs to the bench plan. Check space and supplies before ordering. The plan spends nothing. Start and collect each job yourself.',
   'Remove the entry when you finish a job. The list lasts this visit. A finished planter unlocks the Marigold field rug. Place the planter, harvest a radish and serve a tasting at the café. Then check the Journal for a mouse with a legal complaint. Follow the directions there for each hearing.'),
  ('room-comparison', 'Try the other corner', 'The room before and after a proposed change.',
   'Preview a pinned furniture recipe in an empty nook. Find the finished piece in Bag and compare the rooms before committing.',
   'In your workshop, save up to three arrangements under Furniture plans in Journal. Compare a saved plan with the current room and confirm each move. Open Materials to see what you still need to gather. Below your three plans, try The night reader. Your first visitor opens a mystery about a missing biscuit tin. Match all six nooks and invite Pip. Six different guests sign the book for Keeper of Spare Keys. The chairs have requested advance notice.'),
  ('museum', 'Curate a collection', 'Workshop prints groups the unlocked and missing pictures.',
   'Open Workshop prints in Journal after your first print. Browse three collections for clues. Preview an earned picture in the room before hanging it.',
   'Save up to three errands in Journal for quick return trips. The curator is paid by the frame.')]),
 ('Character', 'Court attire', 'Name up to three checklists under Saved gear sets in Bag. Save what you are wearing and check which pieces you still need. Preview saved training compares your stats without spending points. Inspect an item before changing your outfit. In Journal, open Title office to review your deeds and wear an earned title in Bag. Titles change no stats.', [
  ('fitting', 'Compare two outfits', 'The fitting mirror compares kept and equipped gear.',
   'Enlarge your portrait and choose Keep outfit to compare. Change gear and come back to compare the portraits and the stats that changed.',
   'The mirror remembers the old look during this visit. It does not put the clothes back on you. This distinction has come up in court.'),
  ('field-honor', 'Check your progress', 'The character panel shows an earned field honor.',
   'Open Field skills. Check your current rank and the next milestone. Look for the honor on your equipped portrait when you reach rank four.',
   'In solo, the survey, first stamp and first bell each earn a point. Open Training and Compare builds. At the workshop bench, choose Strength for health, Dexterity for faster attacks or Intelligence for faster Step recovery. The Bailiff insists that posing is not a defensive stance.')])
]

def picture(key, alt):
    raw=(source/(key+'.png')).read_bytes()
    assert raw.startswith(b'\x89PNG')
    w,h=unpack('>II',raw[16:24])
    return f'<img loading="lazy" width="{w}" height="{h}" alt="{escape(alt)}" src="data:image/png;base64,{b64encode(raw).decode()}">'

html = '''<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>Idle Hands 2 · Field book</title>
<style>
*{box-sizing:border-box;overflow-wrap:anywhere}body{margin:0;background:#f9f0da;color:#193b33;font:1.05rem/1.55 system-ui,sans-serif}
header{background:#153d34;color:#fff4d8;border-bottom:5px solid #ca8b43}
.wrap{max-width:60rem;margin:auto;padding:clamp(1rem,4vw,3rem)}
h1,h2,h3{font:700 2rem/1.07 Georgia,serif;text-wrap:balance;margin:.45em 0}
h1{font-size:clamp(2.4rem,8vw,5rem);margin:.2em 0}
h2{font-size:clamp(2rem,6vw,3.3rem)}h3{font-size:1.7rem}
p{max-width:62ch;margin:.65em 0 1em}
small{font:bold .8rem/1.5 system-ui;letter-spacing:.12em;text-transform:uppercase;color:#92431e}
header small{color:#ffd898}
nav{display:flex;flex-wrap:wrap;gap:.4rem 1.35rem}a,summary{color:#85401e;display:inline-block;font-weight:650;padding:.7rem 0;text-underline-offset:.25em}
nav a{color:#ffe0ab}summary{display:list-item;cursor:pointer}
article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,18rem);gap:2rem;border-top:1px solid #bcb393;padding:2rem 0;align-items:start}
img{height:auto;width:100%;border-radius:7px;border:2px solid #28473a}
section{padding-top:1.2rem;margin-bottom:2rem}section+section{border-top:4px double #997846}
label{display:block;padding:.7rem 0;font-weight:650;cursor:pointer}input{width:1.3rem;height:1.3rem;vertical-align:middle;accent-color:#125b43}
label:has(:checked){color:#126045;text-decoration:line-through}details{border-block:1px dashed #bcb393}
:focus-visible{outline:3px solid #c67629;outline-offset:3px}
@media(max-width:42rem){article{display:block}img{display:block;max-width:20rem;margin:1rem auto}}
@media print{header{background:white;color:#17372d}header small{color:#17372d}nav,section>a{display:none}section+section{break-before:page}article{break-inside:avoid;grid-template-columns:1fr 11rem;display:grid}body{font-size:11pt}img{max-height:19rem;object-fit:contain;border:none}}
</style><header id="top"><div class="wrap"><small>Idle Hands 2 &nbsp; / &nbsp; Traveler’s edition</small>
<h1>Field book</h1><p>A short course in dodging, decorating and keeping your socks dry. Tick off a deed as you go. Marks are just for this page and never change your game.</p><nav aria-label="Chapters">'''
for i,(name,*_) in enumerate(chapters,1):
    html+=f'<a href="#part{i}">{name}</a>'
html+='</nav></div></header><main class="wrap">'
for i,(name,title,lead,steps) in enumerate(chapters,1):
    html+=f'<section id="part{i}"><small>0{i} &nbsp; / &nbsp; {name}</small><h2>{title}</h2><p>{lead}</p>'
    for key,label,alt,body,hint in steps:
        html+=f'<article><div><h3>{label}</h3><p>{body}</p><details><summary>One more hint</summary><p>{hint}</p></details><label><input type="checkbox" aria-label="{label} complete"> Done</label></div>{picture(key,alt)}</article>'
    html+='<a href="#top">Back to chapters ↑</a></section>'
book.write_text(html+'</main></html>',encoding='utf-8')
print(book,book.stat().st_size)
