# December 3 playable review

This is the source and disposable validation record for the December 3 session. Owner cutoff is 3 PM Pacific. Keep the saved previews and databases stopped. The original Idle Hands and Game Room are outside this session.

## What has been built

- The Market shirt has a 15-minute sewing order after the Trail kerchief. A player can preview Clay, Moss or Indigo and explicitly wear the shirt. The saved color appears to other residents in town.
- Yard items can move in one save. Mabel’s First Pressing unlocks the Orchard Trellis. A player can walk to a valid yard spot from Bag and review a replacement even if every spot is occupied.
- Both woodland repairs unlock a Hedgehide Jerkin. The light armor wears less on glancing hits and has an ordinary sewing and repair route.
- The Ditch-Keeper’s Pike uses a prepared Pine bundle, a Scrap and a Supply. The Dry-side forge and existing two-hand Gear review own the changes. Landing a thrust takes some space. The practice bell marks the gap on the ground.
- Shared residents can cast and record distinct Riverwalk finds while their other work runs. Records are private. Completing the survey earns an optional wearable Waterline Pin.
- Founders’ Pond has an original swimming moorhen. Reduced motion keeps a still bird. Shared residents can record three shore observations, then preview the earned Pond Watch print privately or choose a home frame that visitors can see.
- The sewing-table follow-up adds Work trousers in a dedicated leg slot. The early pattern opens after the Trail kerchief, costs one Supply and takes 20 minutes. The ordinary bench can run at the same time. Palette choices are Slate, Oat and Brick.
- The Collector’s Overdue Gauge unlocks the Sluicekeeper’s Plate. It cushions heavier contacts and wears faster than the woodland jerkin during ordinary scraps. The forge raises its active order to the first card.
- Water striders and dragonflies give two pond stops distinct visible clues. The existing Effects settings also cover the short cue after a confirmed equip.
- The initial town download leaves tool art until a resident has a reason to use it. The two comparative art studies load their own script and style.

- Scrap, Timber and Supplies needed for the first planter have a visible marker. The workshop also offers a direct walk to a stocked depot when a recipe needs an ordinary ingredient. Returning to the bench shows the next missing material. Collecting and crafting still require deliberate actions.
- The Archive chart unlocks the shorter-range three-shot Hedgerow Repeater. Reload while walking. The confirmed shot counter, the readiness message and the compact buttons remain visible in narrow combat. The Stormglass Caster trades reach for a stronger timed response to pressure.
- The Department Timekeeper is an ordinary 40-minute craft that follows cosmetic town time indoors. Wearer-versus-candidate Armor values appear in Gear’s tooltip and tapped card whenever a packed piece is being considered.

- Briar Hollow connects to Inkwood through a safe trail. A private practice Bailiff patrols, pursues residents who cross the posts, telegraphs its rush, and leaves a chance to counter. Winning enables the leaf press. The first print saves a private collection receipt and can be hung in an owned entry or workroom.
- The shared first-collection receipt offers an optional walk to the next stocked depot and to the workbench. A retry uses the same reserved space, only when needed. Walking cannot collect, craft or claim work.
- Empty homes no longer load the entire wall-art catalog. A pending asset leaves the old wall empty and paints only the latest confirmed display.

## Local checks by source

| Revision | Scope | Evidence status |
| --- | --- | --- |
| `0d49cce` | Bag origin labels baseline | 336 across three complete browser groups. No skips, flakes or unexpected results. |
| `ccdfd71` | Outfit, light armor and yard replacements | 721 game-logic and PostgreSQL checks plus a disposable PostgreSQL process restart. All 339 browser cases passed across three complete groups (106, 106 and 127). Six separate connected checks also passed. Terra checked phone dye and Gear as well as the desktop outfit. |
| `22362a2` | Pike recipe and combat | 723 game-logic and PostgreSQL checks plus a disposable restart. |
| `64cd674` | Pike practice cues | 723 game-logic and PostgreSQL checks plus a disposable restart. The following integrated version verified practical spacing and public outfit inspection after exiting to Willow Meadow. |
| `496c3ca` | Shared Riverwalk | 724 game-logic and PostgreSQL checks plus a disposable restart. Snapshots for residents without a river cast still match their historical shape. |
| `a1fe26a` | Riverwalk Waterline Pin | 724 game-logic and PostgreSQL checks. The later combined source passed native receipt, Gear and outfit checks. |
| `67fe5c5` | Founders’ Pond moorhen | 725 full domain and database checks plus a disposable restart. The later integrated 2K/4K fixture passed a compositor pixel check, motion and reduced-motion behavior. |
| `a4d7477` | Town, water, Pond Watch, and public outfit portrait | 726 full domain and database checks plus a disposable restart. Separate native first-cast, reward and pike checks passed. The browser run was stopped when visual review found the pond picture rasterized black. |
| `57cacf7` | The corrected Pond Watch picture | The focused browser test passes with a pixel sample of the real visitor’s canvas. Browser groups one and two passed 110 and 106 cases in 15.0 and 13.9 minutes. Group three passed 128 cases in 17.6 minutes. Total 344 across all three groups. |
| `a4d56f3` | Work trousers and corrected art provenance | 727 game-logic and database checks plus a disposable PostgreSQL restart. Later actual browser checks in `857149e` verified the desktop outfit and narrow phone action. |
| `8ddcb41` | Sluicekeeper’s Plate | 728 logic and database checks, including the once-paid order, heavy contact, and a durable refit. Also passed the disposable PostgreSQL restart. |
| `572e210` | Plate field review | Browser coverage now includes a real Collector lunge with the plate equipped. The later native contact check observed one point of Health damage and plate condition 72→68 from the actual lunge. |
| `b16b8ae` | Pond insects and active forge order | 729 logic and database checks plus a disposable PostgreSQL restart. |
| `7d85ea2` | Combined outfit, pond, forge and equipment sound | 730 logic and database checks plus the disposable PostgreSQL restart. Connected shirt, pike, real plate contact, Pond Watch and 2K/4K nature cases passed. The first trousers fixture carried a job with an invalid saved timestamp. The first phone plate check exposed a focused button being clipped after text resizing. |
| `84d491f` | First-town download | Build, design contract, roadmap and skill pins passed. Fresh browser comparison on this revision and `7d85ea2` observes 69 → 60 resource requests and 3,030,863 → 2,848,134 decoded bytes at both 360px phone and 2560px desktop. The cold foreground timing samples use loopback and other local checks were running. The later integrated source passed the real first saw lesson, equip, gather and return. Both comparative art studies passed on that source. |
| `14961a4` | Hedgerow Repeater | 734 game and database checks plus process restart. Real field authority applies the Archive pattern, pays/collects once, checks the three-shot magazine and interrupts reload on actual Lower Pumpworks contact. |
| `9f132f9` | Native gameplay and layout corrections | The phone forge and public plate outfit passed. The trousers worked through purchase, preview, optional equip cue and public outfit, then the fixture checked its owner snapshot too early on pack. The next source waits for both real confirmations. |
| `e2a828b` | Combined integrated review | Includes starters’ depot markers and tappable labels, learned forge routes, quiet reload-ready publishing, and Terra’s phone text corrections. 734 game and PostgreSQL logic checks passed. |
| `857149e` | Work trousers and territory routes | Focused native trousers passed. The owner selected Brick and wore it while an ordinary job stayed intact. The other resident saw the worn outfit. Packing was confirmed on both clients and the gear cue fired once. |
| `a1a8bd1` | Narrow repeater controls | 734 game and PostgreSQL checks plus restart proof. The native phone forge and reload passed. The full browser run passed 347 of 348 cases. An old artwork assertion incorrectly expected saw sheets before a resident confirmed their equipment. The revised assertion also checks those sheets still load for the correct active wearer. |
| `a3d42fa` | Stormglass Caster | 737 game and PostgreSQL checks plus restart proof. Its actual server pressure test read Health and Mana after a Collector hit. The native phone Forge and Lower Pumpworks pressure checks passed, along with the saved Repeater’s ready note. |
| `42558f22` | Combined Stormglass and Timekeeper | All 739 game and PostgreSQL checks passed with no skips. The disposable restart passed. The 320px clock route crafted, collected, placed and reloaded on desktop at a later test lighting phase. Terra’s follow-up on `02f8b7e3` confirmed both desktop station signs were clear. On phone, the face, hands and case were legible, with the location plaque covering the tip of the arch at the sampled position. |
| `a4a8b65` | Armor comparison and ingredient directions | The 320px phone with 200% text made the actual depot round trip in an unseeded local game. Opening the depot and walking back did not collect or start a job. Later desktop and phone native Gear checks on `5efbb0c` confirmed the comparison and protected the current stats. The shared ingredient test initially attempted square travel while still in the workshop. The next revision uses the intended round trip for each ingredient. |

| Revision | Scope | December 3 midday evidence |
| --- | --- | --- |
| f0fe5e1 | Playable town baseline | The focused native shared recipe and three depot round trips passed. All 352 browser checks passed across complete groups of 111, 106 and 135. No skips, flakes or unexpected results. |
| fcd90a8 | Connected woodland practice before the print | 748 game and PostgreSQL checks and a disposable database restart passed. A 320px touch emulator at 200% text and a desktop keyboard entered the real Inkwood route, cleared independent combat, and checked the exit. Its intermediate full run was canceled while queued. The combined review carries the same encounter plus the prize and first-craft follow-ups through full browser acceptance. |
| 7ff7719 | Durable woodland prize and visitor display | 749 game and PostgreSQL checks passed. The authority test checks the unique award, refusal before earning, a visitor standing outside, a confirmed visitor inside, and moving between the two private home positions. |
| 81955e5 | On-demand home art | The focused native gallery test passed with two signed-in fictional residents. Zero frame requests in an empty home; only the two selected artworks as hung. A delayed image lands in the new position after the owner moves it. |
| 3738882 | Shared first-craft receipt route | Four local and native browser cases passed using a minimal temporary roster. The full browser fixture uses the secondary café service to respect the primary resident cap. The real 320px phone route starts empty. |
| 3966c1f | Combined review candidate | 749 game and database checks passed and the disposable database restart recovered the housing, outing and signed session. The actual woodland, all four receipt checks and gallery test passed. WebKit also passed the shared first craft and visitor gallery. |
| ed5ef14 | Final combined candidate | Restoring native document visibility before Browser Reload removed the test-only WebKit request error. Chrome and WebKit pass the two-resident woodland, title and reload check. The full browser run follows f0fe5e1, preserving all three groups. |
| 25d2a78 | Persistent first woodland win | Moved the reward eligibility to a private durable first-win receipt. 749 game and database checks, including interruption recovery and unique ownership, passed with a disposable restart. Chrome and WebKit went through a real fight, left, reloaded, returned from the Journal, pulled once and opened the print again. |
| 41ef7a7 | Follow-up batch | Combines the saved win, a reachable counter cue, a ready Journal mark and the lamp. Passed 749 domain and PostgreSQL checks plus the real disposable database restart. The native woodland check passed Chrome and WebKit. Eight native browser cases covered frame stability during resize, 2K and 4K painting, and 320px, 360px and short enlarged-text use. The full browser run is queued behind ed5ef14. |
| 98efffb | Copperwork Gloves | The durable Hands slot opens from the gold edging order. Connected Chrome and WebKit passed the paid order, actual collection, 320px 200-percent text, Plum preview and save, paper doll, desk resident visibility and confirmed pack. A preceding revision with identical gameplay rules passed all 750 database and domain checks and the real database restart. |
| df897dd | Briar fight feedback and return | Native Chrome and WebKit confirmed the private winding rush, two audible hits with Effects enabled, quiet keyboard play with Effects off, workshop return and reload, and the real Journal walk back to the claim. Terra found the numeric Health, small bar and separate combat controls legible. |
| 2d9d698 | Quiet workbench | Native Chrome and WebKit observed zero unrelated recipe or summary changes while the active five-second countdown changed. Both then collected the ready planter and showed the later duration. Source retains three browser groups. |

Use the first run's exact proof when verifying a branch with later test-only edits. Only the final clean revision can pass the repository’s exact-head merge checks. The pending branch reviews have no production deployment or public game data.

The [separate Briar Hollow study](https://github.com/dadbod87/idle-hands-2/tree/design/briar-hollow-encounter/tools/briar-hollow-study) established a safe through-route, a walk-in patrol encounter, and a sidestep/counter loop. It passed four native layouts with a controlled clock and no API. The follow-up local branch connects an actual private practice encounter to Inkwood. Its first 747 database/domain checks passed, including an authenticated native private-stream test. The first actual game browser sample confirmed the shared entry and safe trail but exposed a stale camera tap when switching text size. The next sample starts at the chosen text size and waits for the room graphics before tapping.

## Fixtures

The databases are isolated and fictional. Focused wardrobe, housing and pin captures can start with a paid or earned item and a settled deadline to reach the intended UI. The Riverwalk normal browser scenario starts with an empty notebook and an ordinary foreground countdown. The store tests advance a synthetic clock through exact completion boundaries. A captured phone viewport does not establish physical-device playability.

The Pike browser comparison uses ordinary escape and arrival from Upper Pumpworks before the second resident can inspect the outfit. The earlier hypothesis that the second resident should see it inside was corrected to respect the existing room scope. During isolated restart proofs, the test service deliberately loses its local PostgreSQL connection and reopens it.

## Movement sample

A four-second held ArrowRight foreground walk on `ccdfd71` and `f8faa30` moved about 20 tiles at each comparison size. Foreground callback p95 milliseconds were 16.7 → 16.7 at 2560px, 16.7 → 16.8 at 3840px, and 16.7 → 16.8 at 360px. Neither candidate recorded a 50ms long task during those three walks. These are single loopback samples and measure callbacks, not claimed presentation rate, phone performance or network load.

## Empty gallery transfer sample

The old candidate requested 10 SVGs, 11,746 decoded bytes and 9,689 transferred bytes during a cold expanded-home visit. The combined candidate requested zero keepsake assets, at both 1440 × 900 desktop and 320 × 640 phone. This counts frame artwork only through Resource Timing at the ready room on the same local server. Each shape used a fresh Chromium context and a fictional owner with no frames hung. The visible two-frame visit uses the same native app and real commands. In that test the browser holds only the specified artwork response, then passes its original bytes through.

## Lighting and counter readability

Existing lamps now warm a bounded floor area at dusk and at night. The night capture compares pixels outside the original shade and stand. The phone case moves to the lamp and resizes to 200 percent with reduced motion. Eleven local climate and movement cases passed on the lamp branch plus the focused WebKit placement. Terra reviewed the desktop warmth and spotted a cropped shade in the first static phone sample. The replacement phone evidence is taken after the resident moves into the nook.

A private stored Briar win now survives leaving and a reload before collection. The second visit starts a fresh patrol; it can use the press with the saved win. Paired corners and clear Hit text appear only during an opening within the existing weapon reach. The Journal’s ready cue clears on the actual claim.

## Crafting control comparison

A MutationObserver watched one synthetic-inventory first planter at 320 × 646. By the first observed countdown change, the previous source registered 18 recipe mutations and 20 work-summary mutations. The replacement registered zero on both target groups in Chrome and in WebKit. The countdown still changed, and the ordinary claim and later recipe duration appeared. The snapshots count DOM mutations during this browser sample. They are not a frontend frame-rate or server performance measure.

## Hosted actions

At this checkpoint, zero hosted runs were triggered and zero hosted runner minutes were consumed by the session. Earlier open PRs are [#108](https://github.com/dadbod87/idle-hands-2/pull/108) and draft [#109](https://github.com/dadbod87/idle-hands-2/pull/109), each with a successful run on its exact head. Main remains `168e857`. The previous [#108 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854) used about 49.9 total runner minutes. Browser jobs took between roughly 13½ and 15½ minutes each. The later [#109 run](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) used 51 summed runner minutes. Browser case execution accounted for 43m 58s, each pinned Chromium setup took 20–36 seconds, and the four builds took 12 seconds total. Examine measured slow route specs before changing runner setup. Local timings show Lower Pumpworks, Upper Pumpworks and Mossbank as the longest spec files. Preserve all three groups and the full gates. Batch only after connected cases and final exact checks are collected.

## Short local review routes

- New resident: tap the marked depot labels, collect explicitly, and start the first planter. Each mark should disappear after its resource requirement is met. The saw sheets should start loading after the saw lesson, and the saw should still draw when equipped.
- Tailoring: start and collect Work trousers while the ordinary bench runs. Preview Brick before saving, then wear it with a shirt and boots. A nearby resident should see the trousers only while worn. At twice normal phone text, the dye heading and full Gear action must remain in their cards.
- Field work: compare the longer bow, spaced pike, and three-shot repeater. The Archive chart opens the new recipe and Journal routes to the forge. Check a real reload while walking. Contact and Brace can cancel an unfinished load. The signed server decides every round and deadline.
- Evening visit: record a Riverwalk find or visit the Pond Watch shores while the bench works. A completed print can be previewed in Journal before it is placed in a public home frame.

## Changes found during playtesting

The public portrait now draws the held pike using the same art as Gear. The new Riverwalk reward keeps keyboard focus when a later snapshot arrives. The wall display’s snapshot checks genuine ownership and the visitor’s confirmed room. The print now provides an explicit rasterization size. The browser check samples its blue-green image pixels after confirming the correct texture, so a black rectangle cannot pass. The new fictional test residents use the existing secondary town fixture, which keeps the primary fixture within its current player guard.

## Next checks

Finish the current full browser chain in exact order, then run all three groups on the combined review. Preserve the earlier 344-case painted-town pass as an independent checkpoint. The two existing PRs are ancestors of the newest candidate. #108 is also an ancestor of #109. Their passing exact-head checks are independently available. The follow-up branch is 477 commits ahead of current main, with 38 migration files in that range. Review that inherited history in order before relying on one large merge. Run the hosted gates only on the chosen, authorized final candidate after local proof. Do an ordinary physical-phone walkthrough before drawing conclusions about device performance.
