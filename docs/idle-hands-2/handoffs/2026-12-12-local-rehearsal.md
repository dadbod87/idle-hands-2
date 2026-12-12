# December 12 · Tested local playtest

Start from the local branch `feat/gear-readability-245`, commit `a73fe0f41c55bf1d421535164b1e862131ca503d`. The combined evidence and comparison tools live on `docs/overnight-game-review`, which contains that game commit. Main at ffd41f50 remains the accepted fallback. The remote scenery backup, feat/market-grove, predates the final Gear comparison and updated artwork test. Automatic approval review declined publishing the later Gear commit. Do not infer that every local change can be recovered from GitHub.

## Playable now

Follow the [prebuilt instructions](../../../README.md#prebuilt-local-playtest). Use an ordinary browser profile dedicated to testing. The ZIP is local solo play, with no automatic save transfer to a coworker's device. Visiting other residents needs the isolated practice town. No invitations, hosting, spending changes or hosted checks for the playtest.

* [Playable rehearsal](../../evidence/IH2-247/REHEARSAL.md) covers the new character, market, kit comparison, hopper and an upgrade–rollback–upgrade path with a pending job.
* [Full browser coverage](../../evidence/IH2-247/browser-summary.json) has 387 clean cases. The local game and PostgreSQL run passed 796 tests with no skips, including restart proof. The earlier activity-art fixture failure is fixed. Preserve both old and current URL interception.
* [Measurements](../../evidence/IH2-247/PERFORMANCE.md) cover desktop rendering, the remaining software-renderer gap and 20 fictional people. These results apply to the local game commit, not to future PRs or a hosted installation.

## Continue here

Read [December playability](../DECEMBER_PLAYABILITY.md) and the [build and loot proposal](../design/BUILD_AND_LOOT.md). Keep IH2-244 in progress until the player review and required acceptance checks are complete. The files named PLAN.md inside evidence folders 244–246 belong to earlier woodland and pond work. Follow the specific current evidence paths in ROADMAP.json. Preserve the historical files.

For the next review use local synthetic fixtures. First reproduce a fresh player's biggest hesitation. If the current loop reads clearly, test one reversible fitting with a meaningful tradeoff and one maker alternative in a separate design study. Keep acquisition, migration, shared validation and duplicate receipts in scope before enabling either. Avoid parallel map expansion. No need to rerun unrelated hosted tests during iteration.
