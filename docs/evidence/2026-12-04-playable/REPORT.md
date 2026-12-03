# December 3–4 playable continuation

## Requested baseline

The complete browser run started from a clean checkout of `653cd25cb3d1ffd3410acf20bf3b44f766fadbd2`. All three configured shards use disposable local PostgreSQL 16 and fictional residents. The earlier native database and restart gate recorded 755 passing checks for this exact revision. Shard 1 passed 117 cases. Shards 2 and 3 are pending.

## New work

| Change | Source | Current evidence |
| --- | --- | --- |
| [Home art reconnect](https://github.com/dadbod87/idle-hands-2/blob/fix/dec04-home-art-reconnect/docs/idle-hands-2/handoffs/2026-12-04-home-art-reconnect.md) | `1037a794` | Chrome and WebKit both passed. The fixture intercepted optional stool and wall-print responses with HTTP 503. A reconnect restored current moved furniture, and the persistently failing print was tried only once more. |
| [Physical guestbook](https://github.com/dadbod87/idle-hands-2/blob/review/dec04-playable-continuation/docs/idle-hands-2/handoffs/2026-12-04-physical-guestbook.md) | `9947e1d0` | Chrome and WebKit both passed with a direct phone tap, keyboard navigation, opening and closing permissions, signing, and reconnect and delayed-entry checks. A previous test caught the game reopening a dismissed guestbook during an update. The final test confirms it remains closed. |
| [Trellis ingredient routes](https://github.com/dadbod87/idle-hands-2/blob/feat/dec04-trellis-material-routes/docs/idle-hands-2/handoffs/2026-12-04-trellis-material-routes.md) | `ee078fa3` | Four crafting-view tests passed. The combined `8ca8ab10` source passed Chrome and WebKit through visiting the allotment, harvesting, returning to the focused recipe, crafting and placing in the yard. A guarded fixture supplied the already mature plant and moved only its own clock for collection. |
| Home and crafting batch | `54dec71a` | Build, design, roadmap, pinned skills and whitespace checks passed. The isolated native gate passed all 756 domain and database cases and the restart proof. |
| [Briar practice post](https://github.com/dadbod87/idle-hands-2/blob/feat/dec04-briar-practice-rematch/docs/idle-hands-2/handoffs/2026-12-04-briar-practice-post.md) | `0411a063` in the combined candidate | Chrome and WebKit passed the final action label, sign placement and rematch with a deliberately lost response. The pure test also confirmed recovery after defeat without recording another victory. |
| [Lower Pumpworks ration readout](https://github.com/dadbod87/idle-hands-2/blob/feat/dec04-field-ration-readout/docs/idle-hands-2/handoffs/2026-12-04-field-ration-readout.md) | `0f5269fe` | Chrome and WebKit passed the focused orchard snack scenario with short landscape at 200% type. The initial two rations were isolated fixture stock. One snack was consumed through the server with a deliberately interrupted reply. |
| Current combined candidate | `review/dec04-playable-continuation` | Batched source adds the two combat follow-ups above the home and crafting batch. Run the exact source gate before requesting hosted checks. |

The first Terra 6.1 pass found that the resident stood in front of the guestbook’s small illustration. Its placement moved to the side of the approach point. Desktop shows the recovered wall print. Terra rechecked the shifted book, 320px signing, desktop visitor note, and short enlarged-text owner layout without a blocking issue. The original phone recovery capture shows the resident and stool, with the wall print outside the camera. Emulated layouts are not physical-device acceptance.

Keep the saved previews and databases stopped. Only guarded disposable fixtures may run. No hosted GitHub Actions runs were triggered for this work, and this checkout has no hosted acceptance or deployment. Inspect existing required checks and batch changes before a pull request.


## GitHub Actions cost

No hosted runs or runner minutes were started or consumed by these updates. The latest two prior successful gates, [45232892583](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) and [45222113854](https://github.com/dadbod87/idle-hands-2/actions/runs/45222113854), took 51:00 and 49:54 of summed job time. Executing the browser cases used 43:58 and 42:49 of those totals. The slowest browser shard changed between the two runs, so there is no stable case for redistributing work yet. Gather per-file duration from the completed local run and keep all three shards and the exact-commit gates. Opening or updating a pull request only after the locally tested batch remains the largest direct saving.
