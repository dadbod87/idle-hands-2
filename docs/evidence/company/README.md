# Ledgerwick · Company of Ten

December 12, 2026 · Local browser playtest. [Production checklist](../../idle-hands-2/PRODUCTION.md)

![Ten separate browser residents in the same square, with a gold ring around the local character](arrivals.png)

![Walking across Ledgerwick from the workshop toward the Market Shelter](ledgerwick.png)

![After the investigation and the fairground survey, the map still hides unvisited sectors](atlas.png)

## Follow the blue thread

New residents receive one illustrated clue at a time. Follow the guided walk or explore freely and use Atlas to catch up. Steer away during a walk to stop and use **Resume** in Field notes to continue. After Riverwalk, follow the thunder to South meadow or plant your first grave bloom in Willow meadow.

## The Last Ferry · spoken stories

![Moonlit ferry and sign-in screen](ferry.png)

Choose **Begin your adventure** to part the mist and start the narrated crossing. Choose **Listen** beside a letter or passage in Atlas. The recording drives the word reveal. Pause, resume, replay or choose **Show all** to end narration and read immediately. Reduced motion keeps the text visible while highlighting the current word. [Phone registration with reduced motion](ferry-phone.png).

The Ferry letters section in Atlas stores completed chapters in order and each distinct lantern memory once. Select a letter to read or replay the performance. Exploring ahead does not reveal unearned chapters.

Twenty prerecorded clips cover the opening, five main clues, the ending, the first planter lesson and three lantern memories. See [cast](../../../public/audio/ferry/CREDITS.txt). These are synthetic performances. No service key is shipped to the browser. Record once, then serve the clips locally. The player ignores passages that no longer match the recording. Add a new authored passage by setting its data-spoken attribute to a unique score key, then supplying the matching ordered recordings, exact text and per-word starts in milliseconds. No chat or names are read aloud.

Run `node tools/check-company-voice.mjs` against the running synthetic company on port 4298 after enrollment. Chrome decoded each MP3, checked all cue ranges and exercised speaker changes, pause, resume, replay, skip, mobile reduced motion and Atlas dismissal. No credits are used by this check.

## What ran

The private host serves the built Phaser browser game and the existing online town from one loopback origin. Ten separate Chrome contexts registered against an isolated PostgreSQL database. Each received nine other names over the presence stream. An eleventh account, the old practice identity form and a wrong password were refused. A new resident reached the bench from the opening.

After stopping and restarting the Node host, the resident signed in again and retained the bench clue. The guided route reached the Market Shelter, orchard, pond and Riverwalk, then the two meadows and East Commons. The chart in this run recorded 100 of 192 sectors. A signed-out cookie was refused. A fresh browser recovered the identical discovery set. All ten users subsequently signed back in and each received nine other names again.

This validates one local machine and the scripted paths. It does not establish internet capacity, ten human playtesters, every save field across devices or a production service. Personal workshops and private interiors have separate visibility rules. The riverbank activity study still runs separately.

## The keeper’s garden

![Grave blooms beside the path in Willow meadow](bloom.png)

![The bound lantern after lighting the first crossing at Founders’ pond](lantern.png)

Visit Willow meadow and inspect the sign or scroll to the garden in Atlas. A personal bloom grows for 45 minutes and never spoils. Bind the first flower into a lantern at the workshop. Subsequent flowers reveal memories at the pond, orchard and Riverwalk. Three color changes mark the first three memories. Repeats currently cycle these stories. Three memories unlock the Drowned Path in Atlas at Founders’ pond. This chart puzzle is personal and saved at each step. Ring the three bells in any order and reach the northeast vault to learn the tide lily. One 90-minute lily yields two flowers.

Chrome completed two cycles using simulated elapsed time in an isolated test database. An early harvest was refused. Of two simultaneous cuts at the same revision, one succeeded and one was refused. The bench consumed the first bloom. The second lit the pond memory. Four domain tests cover all ten arrivals and four appearances, fog boundaries, growth and the repeating memory sequence.

The optional **A window for Mara** lesson in Atlas guided a different test resident through the three depots, the first planter recipe, collection and workshop placement. A separate browser signed into that account and recovered the furnished nook. Wrong invites, case-insensitive duplicate names, anonymous map access and roster access were also refused.

## Local setup

On the prepared Mac, run `tools/Company.command` to reopen the local server after it stops. The launcher starts the prepared database if needed. It never initializes a replacement save. For a new checkout, follow the setup below.

1. Use Node 24, PostgreSQL 16, a dedicated empty database named `ih2_company` on loopback and a role that owns the database and can run the existing migrations. Keep it separate from test, practice and solo data.
2. Install the lockfile dependencies with `npm ci` and run `npm run build`. Set `IH2_DATABASE_URL` privately for that database. Supply `IH2_INVITE` through the host environment or a user-readable-only `.local/club-invite` file. Never commit credentials.
3. Run `npm run town:company` from the repository root. Open [the local entrance](http://127.0.0.1:4297/). Create a resident with an original handle, appearance and separate password. Only registration needs the invitation. Ten **registered** seats exist. Signing out keeps the seat. Replacing a login invalidates its previous session. Host restart requires signing back in.
4. Atlas opens the chart, active investigation, optional survey and sign out. The shared town stores the workshop on the server. Solo browser saves are separate. Room transitions checkpoint position. Exact walking coordinates can roll back to the last checkpoint.
5. Keep this host on loopback. Before remote use, complete the hosting checks in the production list. A future HTTPS proxy must preserve Origin, rewrite Host to the loopback upstream, stream events without buffering and set `IH2_PUBLIC_ORIGIN` to the exact external HTTPS origin on the server. Run only one town process. No external URL has been deployed.

## Repeatable proof

For a fresh local run, build first and execute `bash tools/check-company-local.sh` with `IH2_NATIVE_PG_BIN` and `IH2_NATIVE_CREATEDB` set. This creates a disposable cluster, saves local evidence and stops both services. To reproduce the steps manually, use a fresh disposable `ih2_company_test` database with synthetic credentials and installed Chrome. Set the test environment for both the server and scripts with `IH2_DATABASE_URL`, `IH2_PORT=4298`, a test-only `IH2_INVITE` and a test-only `IH2_TEST_PASSWORD` of at least ten characters. Start the host. Run each script with Node 24 and `--experimental-strip-types`.

1. `tools/check-company.mjs` registers all ten synthetic accounts and reaches the first clue.
2. Stop and restart the host using the same test database. Run `tools/check-company-story.mjs` to complete the walks, log out and verify progress.
3. Run `tools/check-company.mjs --return` for ten returning accounts.
4. Run `tools/check-company-wick.mjs` and `tools/check-company-lesson.mjs` on the disposable database only. The wick test changes that test resident’s crop deadline to simulate elapsed time. Screenshots are written under the ignored local proof folder.
5. Run `node --experimental-strip-types --test tests/company-garden.test.ts` for the four isolated rules checks.

## Shared repair and final seat

Run `bash tools/check-company-local.sh --bridge` for the separate HTTP and PostgreSQL concurrency check. Nine residents enrolled first. Of two simultaneous requests for the remaining seat, one succeeded. A new login replaced the first session and the old cookie was refused. The test placed each account at the committee with one test kit after a restart. Ten simultaneous pledges paid for the three required kits. Seven stayed in their original inventories. Retrying a winning command returned its previous receipt.

All ten accounts observed construction one millisecond before the deadline and opening at the deadline using a controlled server clock. The test then advanced beyond session expiry and the server refused the old cookie. This proves accounting and timing. Ten people still need to play the complete gathering, construction and opening sequence without prepared kits.

## Six-hour ferry study

The separate `studies/bellwether/ferry-clock.mjs` rehearsal remained in construction after 21,540,010 ms and opened at 21,600,001 ms. Its assertions checked both directions, an invalid location, missing access and contribution replay. The live town still needs the project and physical dock integrated.


## Drowned Path verification

Run `node --experimental-strip-types --test tests/company-garden.test.ts tests/drowned-path-controls.test.mjs` locally. The rules explore 189 distinct position and bell combinations and verify a route from each. The element-tree test simulates the controls and duplicate clicks along a 22-step path with a reopen. Three replay charts add 115, 130 and 189 reachable states, bringing the total to 623. Each paid dive uses one flower and keeps its own best step count. Finishing the Ember kiln, Salt mirrors and Pearl archive unlocks Ember, Sea glass and Orchid respectively. Players can switch back to earlier shades. Neither test renders a browser. The dedicated Chrome and PostgreSQL run is pending. Use `bash tools/check-company-local.sh --path` with the native PostgreSQL environment described above.

The older clean baseline at 0417c2226d completed all 388 browser cases across groups of 141, 119 and 128 with zero failures, skips or flaky cases. This result predates the Company changes.

## Offline puzzle preview

Run `node tools/package-drowned-path.mjs` then `node tools/check-drowned-preview.mjs`. The resulting `.local/The-Drowned-Path.html` runs off disk with no server or account. The preview supplies three flowers and a refill so all four boards can be played without advancing a real character. It uses the same puzzle renderer, movements and reward rules as the game with its own local storage key. The bundle test exercises the actual compiled handlers in a minimal element tree, including reopens on every chart, replenishment and changing lantern glass. It does not measure browser rendering.

## Riverwalk mill

The Atlas and Riverwalk sign lead to three rotating freight routes. Each shift has two pickups and a delivery. Cargo is separate from workshop supplies and survives a full stage. Each player can finish one run every six hours. Six loads start a 24-hour build. After the third build everyone can plant faster crops. Existing timers keep their dates. Late arrivals can still earn personal credit.

The [four-stage drawing study](Riverwalk-Mill.svg) comes from the game graphics calls. Run `node tools/mill-proof.mjs` to verify 19 distinct load totals, motion preferences and cleanup. This proof omits terrain, actors and camera placement. The [rules tests](../../../tests/river-mill.test.ts) simulate earliest opening with one, three and ten punctual contributors at 162, 90 and 72 hours respectively. These figures exclude walking time.

Pending live checks include the two-browser route in `tools/check-company-local.sh`, actual bank placement, reconnect across a deadline, and growth times in a restored town.

## Night post and maker rewards

After three lantern memories the Atlas offers Night post. A bloom can fund a dive, light another crossing or become one keepsake at the workshop bench. The player can store six cards across visits. Market Shelter accepts two cards for two seals or six for eight. Unspent seals persist. Six seals buy permanent garden lights. One at Willow meadow warms a future planting, saving five minutes per bloom or ten per lily. The bonus stacks once with mill compost and leaves any current crop alone.

The [commission tests](../../../tests/night-post.test.ts) serialize after each action and retry stale requests. [Garden tests](../../../tests/wick-growth.test.ts) check four visual phases and unchanged harvest times. [Pack tests](../../../tests/pack-pins.test.ts) check the copper rivet, silver pennant and gilded wheel across builds and directions. Pins come from one, three and six Riverwalk deliveries. Live multiplayer placement and saves for this batch need a fresh server and browser pass.

### Real elapsed garden return · December 12, 2026

The isolated Company database test planted at 23:44:57.423 UTC and closed its connection pool. An early harvest failed. At the December 13 00:29:57.423 UTC deadline the same Node process opened a new pool and Company instance, authenticated again, matched the stored garden, then submitted two simultaneous cuts for the same revision. Exactly one succeeded. The reread balance was one bloom at 2,700,122 ms elapsed. No time override. This run used the code loaded at planting and predates warm soil and the new phase artwork. Browser and process restart remain separate checks.

Run the disposable browser route with `tools/check-company-local.sh --path` to exercise the vault, lily harvest, card pressing, panel reopen, delivery and stale payout. It moves the test lily deadline for speed. The extended route is pending browser execution.

## The last watch

After three repeat dives, choose an ordinary dive or spend the same single bloom on a bell song. Cross bells in the indicated order. Out-of-order bells stay silent and remain walkable. Hints respect the next required note. The first three songs reveal the ferryman’s last watch and crown the player's lantern. Normal records and records for each chart and melody stay separate.

The [song state test](../../../tests/bell-songs.test.ts) checks all 1,592 reachable position and bell states across 18 chart and song pairs. The standalone preview check reopens mid-song and finishes three songs. Those checks do not verify sound output, server persistence or rendered crown placement.

## Ferry and combat score

The Last Ferry is an original 36-second opening in six. The Brass Watch answers in four over 24 seconds. Both use one melodic theme. Run `node tools/render-ferry.mjs` to print audio metrics and reproduce the WAV. Run `node tools/package-ferry.mjs` for an offline opening with the four original recorded clips, music and a manual combat switch in place of login.

Company starts music on interaction and remembers explicit pauses. The opening and the world are separate documents. Interact in the world to unlock its audio. Narration lowers the music. Pumpworks pursuit, lower encounters and active Briar Hollow fights take priority over regional music. A 2.4-second hold smooths short pauses. Changing rooms cancels that hold. The field effects and rain controls stay independent.

The [score tests](../../../tests/crossing-score.test.ts) run without speakers. The isolated Company browser suite includes a voice and music pass. Actual playback on desktop and phone remains pending for the new score.

### Company host restart and harvest · December 12, 2026 Pacific

[Garden return check](../../../tools/check-garden-return.mjs) reached the December 13 03:26:07.911 UTC crop deadline with 2,700,224 ms elapsed on a real clock. An authenticated synthetic character planted via HTTP. Early collection failed, the game server stopped during growth, and a fresh login after server restart returned the original garden. Two concurrent cuts gave one HTTP 200 and one 409. A second game-server restart and login preserved exactly one flower and refused a late replay. PostgreSQL remained available during the exercise. This tests a game-server restart separately from database process recovery.
