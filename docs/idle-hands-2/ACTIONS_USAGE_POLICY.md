# GitHub Actions usage and release rules

Owner direction, November 13, 2026: conserve Actions usage and put the rules in the repository so a newly synced chat follows them. This policy applies to the sequel repository, made public at the owner’s explicit request on November13,2026. It does not change the original game, GitHub billing, or required merge checks.

## Read at every startup

Read this file together with AGENTS.md, CURRENT_SESSION.md and the latest handoff before opening/updating a PR, manually dispatching or rerunning Actions, or merging. Fetch current branches and inspect active PRs/runs first. Branch backup is separate from acceptance: a feature-branch push without an open PR does not currently trigger this repository's workflow; verify the workflow before relying on that behavior. A push to a branch with an open PR can trigger a full run.

## November 20 — $0 paid GitHub usage

Use standard free public Ubuntu runners for required checks. Iterate locally and batch closely related source, focused tests and documentation before opening or updating a PR. Inspect existing runs and let the automatic exact-head check finish. Reserve dispatches and retries for a documented need. If a step requires paid use, record the blocker and keep progressing locally. Preserve the full database suite, all three browser groups and exact final PR and main checks. Billing, budgets and visibility stay as they are.

A confirmed transient failure can justify one failed-job-only retry on the same commit. If the same setup problem repeats, retain both logs and investigate the failing step before triggering another run. An isolated recovery PR can correct a diagnosed check or infrastructure defect against the affected main. Gameplay merges wait for the recovery candidate and its exact new main to pass every gate. Keep both the failed and recovered revisions in the handoff.

For a browser setup timeout, inspect the runner image, package mirror, transferred bytes, setup duration and number of completed tests against recent successful jobs. Run `python3 tools/check-ci-chromium-mirrors.py` locally after any installer change. Keep signed Ubuntu packages, pinned Chromium, coverage and job caps in place.

At closeout distinguish unique workflow runs, retries and duplicate runs. Sum observed job durations across attempts, count inherited successful jobs only once, and cite recent timings for any proposed workflow change. Runner time and actual billing are separate measurements.

## Current public-source status — supersedes the private billing hold

On November13 the owner explicitly asked to make this existing repository public instead of buying Actions usage. The authenticated update succeeded and anonymous GitHub/API/raw-source requests returned200/public. Standard GitHub-hosted Ubuntu runners for public repositories are free, so the old private included-allowance refusal no longer by itself blocks those runs. This is an owner-approved visibility change, not an exemption from checks or source acceptance. Source, history and existing Actions history/logs are now public; the game itself remains local/unreleased.

Continue local-first batching and reuse existing exact-head results. Standard free public checks may be requested for authorized work when a final candidate is ready. Do not infer approval for paid larger runners, paid storage, subscriptions, accounts, hosting, or other billed resources. No payment method or paid budget has been confirmed or changed. Do not rerun obsolete PR39 merely to probe billing; prepare the actual coherent candidate and meet every exact-head gate. No runs or deployments were triggered by the visibility task.

Prior statements below about the private billing refusal and suggested budgets are dated history, not a current free-run prohibition. See handoffs/2026-11-13-public-source.md for verification and limitations.

## Default development loop

1. Complete a coherent, reviewable section locally. Use focused checks during iteration, then the full applicable repository checks at the candidate boundary. Do not repeatedly rerun a passing full local suite without a new change, failure or unresolved concern. Local checks do not use GitHub-hosted runner minutes.
2. Batch related small edits and documentation before opening a PR or pushing to an existing PR. Keep commits reviewable; batching hosted validation does not mean combining unrelated features. Back up independent completed sections on feature branches while acceptance is blocked.
3. Inspect current runs before triggering another. Reuse passing results only for the exact commit they tested. Let an active exact-head run finish; rerun only after a diagnosed failure or a confirmed transient failure. Do not poll for billing recovery by dispatching, closing/reopening a PR, or pushing empty commits.
4. Prepare the final source, tests, documentation and evidence before requesting hosted validation. Any subsequent commit needs its own required exact-head checks; an earlier green run cannot validate new content. Avoid preventable after-the-fact edits, but never conceal a needed correction to save minutes.
5. Before a hosted run, check recent usage, the applicable billing cycle and the owner's confirmed cap if accessible. If not accessible, record usage as unknown, not zero. For paid/private execution, at90%of included usage or upon quota/payment/budget refusal, hold new billable runs unless usable allowance or a capped paid budget is confirmed. Standard free public runner checks are covered by the explicit public-source authorization above; verify the actual runner/repository before treating a run as free. Do not repeatedly ask when the owner is already resolving the hold.
6. At closeout, record the candidate SHA, run IDs, job results, retries and their reasons, approximate summed runner-minutes, and whether further hosted runs are held. Preserve actual artifacts and the next source/handoff pointer. Give the next chat enough information to avoid duplicating work.

November 30 local browser option. Use the [disposable native launcher](BUILD_SYSTEM.md#faster-development-during-long-sessions) to execute complete browser shards while the saved game, saved database and Docker stay stopped. It can reveal broad regressions before opening a batched PR and leaves hosted commands and acceptance gates in place.

## Mandatory release gates remain

Before merging, domain-build-plan, all three disjoint browser shards and browser-playtest must succeed on the exact final candidate, with the repository's complete applicable coverage and artifact/recovery/preview requirements. Local success, a skipped job, an old green commit or a documentation label does not satisfy this gate. The current full main-push regression run remains enabled. Inspect it after merge and stop further release steps on failure.

Do not remove assertions, silently skip PostgreSQL tests, shorten required waits, reduce browser/device coverage, substitute a runner to evade a blocked gate, or change visibility without explicit owner authorization. The owner explicitly authorized public visibility on November13; required checks were not weakened. No workflow edit, alternative runner, storage cleanup or billing change is implied by this policy. Budget changes and paid resources need explicit owner authorization.

## Current configuration and safe savings

As inspected November 13, sequel-ci.yml triggers on PRs targeting main, main pushes and manual dispatch. All jobs use ubuntu-24.04; superseded runs already cancel through concurrency. npm caching is already enabled. Browser shards run in parallel, so their durations add for usage even when wall-clock completion is shorter. Jobs round up individually. Existing seven-day artifact retention remains unchanged.

Prioritize local-first batching and avoiding duplicate/transient reruns now. Browser-download caching, selective documentation checks and a narrower post-merge job are future optimizations to measure and review. They are NOT implemented or exemptions from today's required gates. Documentation path filters must not strand required checks or bypass code validation; any future change needs an explicit always-reported gate design and validation before adoption. Do not cache mutable test databases, credentials, sessions or signing keys.

The November 23 [PR 109 gate](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583) used 51 aggregate job-minutes. Assigned browser cases occupied 43m 58s. Chromium and Ubuntu setup took 20–36 seconds per shard, and the four builds consumed 12 seconds total. Profile the longest browser files with the local summary before proposing changes. Those timings favor batching and investigating slow journey cases before adding a shared build or browser cache. The exact three groups and database gate still run on the standard hosted runner.

The November 30 local third-group diagnostic took 22.2 minutes, including five failures. The independent local journeys for Mossbank, landmarks and Places search accounted for about 156, 140 and 19 seconds. The earlier first and second groups took 13.3 and 12.8 minutes. Move landmarks and Places search to group 1 and Mossbank to group 2. Keep the ordered shared-town fixture together. The redistribution is intended to give the busiest group room under the existing 20-minute cap. It preserves every test and does not claim a verified hosted timing or lower total runner minutes.


The historical audit estimated 1,969 job-minutes across117 latest-attempt runs from November9–13. It is not an invoice or a current balance, and excludes reconciliation of other repositories, prior attempts and billing dates. See [usage audit](handoffs/2026-11-13-actions-usage.md). Emails, local tests and Codex usage are separate from hosted Actions minutes.

## December 4 local shard headroom

The latest inspected hosted run, [45232892583](https://github.com/dadbod87/idle-hands-2/actions/runs/45232892583), spent 13m39s to 16m20s in browser cases per shard, 20–36s installing Chromium, and 3–4s building each browser bundle. Repeated build setup is a small part of hosted time. This checkpoint measured no new hosted minutes.

Two newer exact local runs on `653cd25` and `a1b6eb2` took 21.3 and 21.6 minutes for shard 3. The failing assertions remain recorded. The Pumpworks browser file used 154.8–158.3 seconds across those runs and the town overview file used 41.5–50.6 seconds. Move Pumpworks to group 1 and town overview to group 2. The affected Pumpworks field fixtures have their own residents, and the ordered shared-town family stays in group 2. This aims to reduce timeout risk within the existing 20-minute hosted cap. All cases, full PostgreSQL coverage, three Ubuntu jobs, and the exact-commit checks remain required. Measure the new full group results before claiming headroom. Moving cases between groups does not reduce aggregate runner time on its own.

## Owner billing reference

Only the owner changes payment and budget settings. [Billing settings](https://github.com/settings/billing), [budget controls](https://docs.github.com/en/billing/how-tos/set-up-budgets), and [current runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing). Verify live rates when estimating costs. The discussed $10 ceiling was a suggestion, not an authorized or configured budget. When a budget is authorized, use an appropriate hard stop and alerts; record scope and confirmation without payment details or credentials.

November13 billing clarification: the owner showed a “New Copilot AI Credits” budget screen and asked whether that was the needed product. It is separate from Actions runner usage. For this hold, the relevant control is Budgets and alerts → New budget → Product-level budget → Actions, under the account owning this repository. A valid payment method and usable allowance/budget are still unconfirmed; the question and screenshot are not payment or spending approval. This was the private-billing advice before the explicit public-source request; standard free public checks may now proceed under the rules above.

## November17 bounded browser balancing

`tools/browser-shards.json` now assigns every browser spec exactly once; `tools/run-browser-shard.mjs` validates complete/disjoint file coverage before invoking the ordinary Playwright configuration. New files must be assigned explicitly. The four ordered real-town fixtures remain together in group2. This addresses an observed20-minute shard cancellation by moving independent work, not by extending a cap, skipping tests or reducing waits. Required full exact-head PR/main gates, standard Ubuntu runners and all browser settings remain unchanged. Use `npm run test:browser:shard -- 1` or `2` for assigned groups; `npm run test:browser` still runs the full suite locally.

## November17 profiling follow-up balancing

Two120candidate runs reached the same unchanged20minute group1cap: initial90/95following242second browser installation, corrected94/95withnormalinstallation. Group2completed all93inboth. The second run measures1135seconds for94group1cases versus997seconds for93group2cases. Move three independent offline files (gathering-family, gathering-study, woodland-outing; six cases/78.1rounded logged seconds) from1to2. New collections89+99remain disjoint and exactly preserve all188case identities. Keep the ordered real-town family in2and shared woodland authority in1. This is measured redistribution, not a completed timing claim. Require the new exact-head full PR/main gates; retain both cancelled attempts and runner-minute estimates. Workflow, workers, cap, browser, assertions, fixtures and waits are unchanged.

## November18 acceptance headroom repair

After main6cc2f96 group1cancelled twice at the unchanged20minute cap (second attempt94passes but cancellation during report upload), use three explicit groups73/66/54with about686estimatedtestseconds each. See IH2-122CI_RECOVERY and exact measured planning JSON. Require all three disjoint rawreports/all193cases and all five exact-final PR/main jobs. Preserve one worker, runner/browser/Node pins, every per-case/assertion/job cap, matrix fail-fastfalse and ordered real-town family2. No third blind retry, paid runner, skip, synthetic authority weakening or mutable-data cache. Standard public Ubuntu remains free under the existing owner authorization; extra setup can increase aggregate runner minutes, which must be reported honestly. This necessary test scheduling repair does not establish runtime speed or saved-preview acceptance.

## November18 delayed PR event registration

PR62was created19:49:37UTC, but its automatic workflow registered only19:51:01UTC. An inspected-empty-run manual dispatch raced that delayed event; cancel the duplicate promptly and retain its consumed26public job-minutes/partial evidence. For a newly created PR with no run visible, allow up to three minutes for registration with bounded spaced inspections before considering a manual exact-head full gate. Inspect again immediately before dispatch, record the reason, and check for a late duplicate. Never use an empty commit, repeated dispatch or premature rerun to probe registration. Existing exact-source/full-coverage/cap and paid-resource gates remain unchanged.

## Native database checks with saved services stopped

Use `bash tools/check-server-disposable.sh` for the full local test suite and the disposable PostgreSQL process restart when PostgreSQL 16 tools are available locally. Set `IH2_NATIVE_PG_BIN` to the server binaries, with `IH2_NATIVE_PG_CLIENT_BIN` and `IH2_NATIVE_CREATEDB` when the client tools are installed separately. The script creates a private temporary fixture, rejects an occupied disposable port, uses a fresh password, verifies the guarded database boundary and shuts down its own process. It records the source commit and whether tracked files were clean. The native browser runner separately covers all three groups. The complete hosted database job, its container recovery proof and exact final PR and main gates remain required. Browser specs that write SQL must use the verified disposable browser target. They require explicit fixture configuration, even when run individually. Never fall back to a saved preview database.


## Focus one connected browser check locally

With the normal native browser environment configured, use `bash tools/check-browser-disposable.sh focus tests/lower-pumpworks.spec.ts 'Dungeon first aid'` to verify one behavior. The final argument is a literal title fragment. Omit it for the selected file. The command builds from the current checkout, starts its own verified disposable fixture, and saves a focus report next to the source commit record. The report belongs to focused iteration. Run the complete three-group suite at the integrated boundary and preserve the required current PR and main checks.

For completed local browser evidence, run `node tools/summarize-browser-evidence.mjs <run-directory>`. It reads the file assignments from the exact recorded Git commit and checks them against all three reports. A later branch’s changed shard map cannot invalidate the older run or turn it into proof for another commit. The command uses local Git objects. It records incomplete reports or an unclean source without starting GitHub Actions.

The old `npm run test:server` shortcut and the restart proof also require explicit disposable fixture targets. The restart proof uses the verified native cluster or an explicit disposable container from the hosted job. Neither command falls back to the saved preview port or container.

## December 4 — Independent walks and test headroom

The December 4 complete local browser run used 40.0 of 45 seconds for a chained group of optional walks. After adding one route, the next run hit the same limit while the resident was in the orchard. Separate cases now run the same walks and preserve every arrival and save assertion. Keep the per-route waits, standard runners, full database checks and all three exact-commit browser groups. A combined file or test approaching its time limit can justify checking its actual phases before a new branch or workflow run. Required elapsed-time proofs, such as the first resident's real sixty-second maintenance job, still need an ordinary clock. [Measured December 4 examples](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/REPORT.md#interrupted-return-and-timed-cases)

## December 11 · keeping 383 cases inside the job limit

The [December 4 complete local measurements](https://github.com/dadbod87/idle-hands-2/blob/docs/dec04-day-evidence/docs/evidence/2026-12-04-day/REPORT.md) reached 20.4, 19.0 and 21.0 minutes at 374 cases. The current neighborhood collects 383. GitHub's 20 minutes include installation, build and evidence upload. This is a scheduling risk inferred from local measurements, not a claim that a hosted run timed out.

Keep the three canonical groups and the single-worker local suite. For hosted validation each group has a primary and companion job, both required by browser-playtest. Each job uses its own temporary PostgreSQL service. Split whole spec files by measured weight, keeping the four ordered town files together in group 2 primary. Use the same standard Ubuntu, browser, Node, timeout, assertion and database settings. This adds three setup phases and can increase aggregate runner minutes. Local Playwright collection verified exact identity equality with the unsplit groups (87+50, 79+39, 85+43). Recheck the distribution after adding files.

Each job independently collects its full group and checks every assigned case for exactly one pass, then retains the collection and result with the existing evidence. Review **all six** results plus domain-build-plan and browser-playtest on both PR and main. Inspect the same raw evidence for any retry. Full native group runs still use the three original assignments unchanged.

## December 11 · sizing from the first hosted run

[48926880843](https://github.com/dadbod87/idle-hands-2/actions/runs/48926880843) finished group 3 primary in 17m24s for 10m11s of local case time. Group 1 primary was only at case 53 of 88 after 12 minutes. Reserve up to 26 minutes for each browser job including setup and artifact upload. This changes the outer ceiling only. Keep one worker and zero retries. Collect every failure in the assigned files, including after the first failed case, to diagnose the next batch in one run. This may use more free public runner time on failure. Any failing case still fails the entire gate. Keep the default fast stop in other CI modes.

### Resuming an interrupted local browser run

If a complete group already produced its JSON report, preserve it. Use the disposable launcher with the missing group number for each unfinished group. Run `node tools/summarize-browser-evidence.mjs --resume <first-directory> <second-directory> <third-directory>` with the actual directories once each. The report shows the origin of every group. Sources must have clean checkouts at one commit. Missing reports, conflicting copies and failed or skipped tests prevent a clean result. Record any earlier failures separately. A local report never starts a hosted run.
