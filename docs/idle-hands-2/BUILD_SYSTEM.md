# One-prompt-at-a-time build system

Authority: Nick delegated routine design/technical choices on 2026-11-09 and requested free assets with as little upfront input as possible. The agent owns ordinary reversible choices and records reasons; Nick may steer at any point. This system runs when prompted; it does not start unattended background development or promise automatic future sessions.

## Actions usage

Every session must read [ACTIONS_USAGE_POLICY](ACTIONS_USAGE_POLICY.md) before requesting hosted validation. Follow its local-first batching, existing-run inspection, quota hold and closeout rules. Required final-head checks remain unchanged.

## Faster development during long sessions

Use a playable outcome as the session target. Finish one end-to-end player experience at a time, including its result, persistence and relevant desktop and phone checks. Use a small complete version to assess clarity and enjoyment before expanding the catalog.

- Use an injected clock in focused tests for timer boundaries, reloads and one-time collection. Test just before, at and after readiness. Reserve elapsed-clock trials for changes to timekeeping, persistence or tab suspension, or when investigating a concrete timing issue. Keep production timers and all required acceptance tests as specified.
- Start justified elapsed-clock trials in isolated fixtures. Record the tested revision, due time and expected outcome. Continue ready, independent work while they run. Check at meaningful milestones and collect the results before making an acceptance claim. If a test or release gate blocks a dependency, continue work that can be completed safely without it.
- Run focused checks during iteration. Batch related gameplay, tests and documentation before requesting full hosted checks on the exact final revision. Keep all required database and browser coverage. Follow the [Actions usage policy](ACTIONS_USAGE_POLICY.md), stay at $0 paid GitHub usage, and keep saved previews and databases stopped while the current owner instruction applies.
- Close out against the playable goal or the owner's cutoff. Report what a player can now do, what passed, any outstanding checks and the next playable outcome.

For the Glasshouse, the connected [disposable PostgreSQL runner](../../tools/check-glasshouse-disposable.sh) covers the focused suite while saved services stay stopped. See the [fixture notes](handoffs/2026-11-25-inkmint.md#follow-up-playability-and-fast-local-checks) for its inputs and verification boundary.

For new gear and furniture, register the actual Bag icon, world texture and any pose sheet in the asset manifest and record provenance. Start with the relevant asset test. For example, `node --experimental-strip-types --test tests/home-art.test.ts` checks the furniture paths in a fraction of a second. A focused owner-and-visitor housing run then checks the real requests. A sprite can render locally even while a reference is missing from the registry.

Before adding another resident to a shared browser fixture, check its declared limit and reuse an existing fictional pair when the scenarios can safely share it. A single-file browser run boots the same configured fixture services as the full suite, so it catches boot failures early. The native launcher's optional title argument is a literal fragment. Use the whole spec when several tests need a rerun. Keep the full exact-commit hosted checks required.

For complete local browser coverage, point `IH2_NATIVE_PG_BIN` at PostgreSQL 16's native bin directory and run `bash tools/check-browser-disposable.sh all`. Playwright's browser and project dependencies must already be installed. Choose `1`, `2` or `3` to run one complete shard. Use `focus tests/lower-pumpworks.spec.ts 'Dungeon first aid'` for a named test, or omit the title fragment to run one assigned file. Focused evidence is recorded independently from complete shard coverage. The launcher uses the same shard lists and web servers as hosted checks, creates a disposable cluster on loopback port 56373, and checks the server's canonical data directory before fixture resets. Per-shard reports and failure evidence are saved under `.local/native-browser` by default. `IH2_NATIVE_BROWSER_OUTPUT` can direct them to a separate artifact directory. Use the ordinary hosted exact-head gates before accepting a PR. Run `node tools/summarize-browser-evidence.mjs <run-directory>` on the recorded run to count unique cases, detect gaps or duplicates, and see which files consumed the most test time. Confirm the checkout record matches the intended commit and was clean. The twenty-client public-refresh smoke test also uses the disposable cluster. Its child confirms the exact database, role and canonical directory before resetting the synthetic load schema. Independent timed observations still require the ephemeral hosted fixture.

## Learn from shipped game interfaces

For each gameplay or presentation feature, pick published examples that solve the same player problem. Inspect their actual screenshots or the comparable interaction when available. Record the reference, the part worth adapting, and the original Idle Hands 2 design that follows from it. Use visual references for silhouette, hierarchy, legibility and control placement. Use gameplay references for pacing, decisions, feedback and tradeoffs. Verify the result on the relevant desktop and touch layouts and keep assumptions about fun or retention separate from playtest observations.

The paper doll compares Ultima Online’s adjacent shortcuts and equipment targets with Diablo’s ordered item facts. The project supplies its own art, layout, actions and rules. The [item inspection handoff](handoffs/2026-12-02-paper-doll-item-previews.md) has the visual sources and decisions.

## Match the verification runtime

The repository workflow pins Node24.22.2. Prefer that exact runtime for full local Node/Playwright verification and record the browser/profile. A newer system runtime is not evidence that the pinned checks passed. November17diagnostics encountered local Node26stream/installer and Chrome reload-poll failures; a matching-runtime/browser check succeeded, without establishing a single root cause. Keep those observations separate. An isolated verified official Nodebinary may be used without changing system defaults or dependency locks. Use the existing CIprofile when reproducing CI; report its configured assertion windows, not a pass of the different local Chrome profile. Never change coverage, budgets or source timeouts to manufacture acceptance.

## Validate direct Node entry points

IH2-123typecheck accepted a new constructor parameter property that the pinned Node24.22.2 strip-only runtime rejected before its handler ran. Use erasable syntax in directly executed tools and exercise the actual entry/import under the pinned runtime; a no-emit typecheck alone is not runtime acceptance. Preserve the real child-process smoke check alongside ordinary typechecks. This is a tooling lesson, not a reason to change the game's pinned runtime or add a transpiler silently.

## Resume in any session

From a current checkout, read root AGENTS and required current-game state/release documents, then this directory's README, DECISIONS, EXPERIENCE_BRIEF and latest handoff. Run:

```sh
python3 tools/idle-hands-2.py status
python3 tools/idle-hands-2.py check
python3 tools/idle-hands-2.py prompt
```

`ROADMAP.json` is the task/status source of truth, not a chat checklist. The script selects the first unfinished dependency-ready task in recorded order, resuming an in-progress task first. A blocked task needs a reason and can be bypassed only by independent ready work. No ready task means report the dependency or decision blocking progress, not invent a new feature. The checker validates IDs, cycles, dependencies, required task contracts, completion evidence, local evidence links and the single active task rule. It does not prove the evidence is true or execute tests. Review actual artifacts and results.

The generated prompt supplies the selected task and startup/closeout rules. Nick can simply say **“Continue Idle Hands 2.0.”** A new session reads the repository, not remembered chat assertions.

## Session protocol

1. Fetch current remote; inspect worktrees, open PRs and available session summaries for concurrent work. Use an isolated branch. Confirm which repository is current; if the separate sequel exists, follow its pointer. Preserve unrelated work.
2. Reconcile the last handoff, current commits, task state and checks. A claimed task is not done merely because an earlier chat said so. Record one selected task as `in_progress`, branch/owner and date in the handoff before changing code.
3. Deliver one bounded task including meaningful tests, reviewable screenshots where relevant and docs. Split a task if it cannot fit a coherent session. Add discovered work with an ID/dependencies/acceptance; do not silently expand the task.
4. Make reversible product/technical decisions yourself inside the approved scope. Record agent-selected defaults separately from direct user decisions. Prototype and playtest before treating an unmeasured assumption as proven.
5. Run task acceptance checks and relevant regression checks. A failed/missing required check keeps the task open. Separate local, fixture, device, preview, production and owner acceptance. Never call an emulated mobile viewport a real-device test.
6. Update ROADMAP, DECISIONS if changed, latest handoff and append a dated history entry. Include exact commands/results, commit/PR, screenshots, fixture interception, unresolved problems and the next executable task. No credentials in evidence.
7. Run tracker `check`; review diff for scope/secrets/licenses; commit/PR and satisfy the owning repo's release gates. In the original 1.0 repository all three existing jobs must succeed before merge even for bridge/planning work. In this public sequel repository, follow AGENTS and require both domain-build-plan and browser-playtest success on the exact final PR head before merge. Inspect actual branch protection; until it enforces all required checks, retain the manual exact-head gate. Source/CI is not a hosted game release. Mark work `done` only after its acceptance artifacts exist. Record final merge/release evidence in the handoff or PR closeout; do not falsely claim a still-pending release.
8. End with outcome, remaining limits and the next task. For a single-task request, stop at the completed task boundary. During a continuation window, pick the next ready task and keep going within the approved scope. Preserve dependency and acceptance gates for major milestones.

## Delegation and escalation

Proceed autonomously with free local prototypes, designs, source review, tests, documentation, reasonable balancing drafts and fixes inside the selected task. Choose a coherent visual direction after comparison; Nick's review can redirect it without making upfront approval a routine gate.

Ask only for an unavoidable missing account/access decision; spending or a commitment that can incur charges; public launch/domain/account migration; destructive action affecting real people; major changes to the approved separate-game/persistent-world direction; or unresolved materially different product priorities after useful independent work. Prepare the concrete artifact and explain the tradeoff first. No paid assets/subscriptions, currency grants, real-account tests, current-game rewrites, public sequel launch or copying real player data is authorized by this workflow.

The separate sequel repository now owns implementation and planning at https://github.com/dadbod87/idle-hands-2 (public, main). Fetch the current remote and inspect PRs before working; CURRENT_SESSION and the latest closeout supply the resume point. The original game's SEQUEL_SOURCE is a discovery pointer only. Do not create another sequel checkout as a replacement, overwrite local work, or implement sequel runtime inside 1.0. Initial local creation/import is complete; future hosting and accounts still have their separate gates.

## Definition of ready / done

Ready: dependencies done; goal, scope exclusions, acceptance and evidence location stated; no required unanswered question for the task.

Done: implementation/design meets each acceptance item, reproducible relevant checks pass, regressions reviewed, source/license records complete, handoff and task state consistent. A design task can be done without runtime tests if explicitly scoped that way; a runtime task cannot be closed on prose alone. `done` is task acceptance, not production release.

Milestone gates: engine pilot → visual kit → local loop → durable two-player loop → polished neighborhood → private beta → public launch. Later milestones remain queued until dependencies pass. At beta/launch, require live artifact verification, device checks, cost measurement, permissions/security, backup/restore and rollback. Add expansion tasks only after the first neighborhood proves useful and fun.

## Evidence, branches and rollback

Use `docs/idle-hands-2/handoffs/` for dated closeouts and `CURRENT_SESSION.md` for the current pointer. Prototype screenshots/reports go in the sequel's `docs/evidence/<task>/`; test output may be ignored, but keep a small durable summary and selected screenshots with synthetic data disclosed. Task evidence links must be repository-relative, present, and immutable commits referenced when known. Never paste tokens or real-user payloads.

Each task should revert independently. Save migrations need forward recovery and restore tests, not blind data rollback. Paid/server setup stays absent until its explicit gate. Changes in this planning directory do not bump the current game build.

## Owner-authorized sequential run — 2026-11-10
Nick explicitly requested continuing through successive sections while away until usage runs low. This supersedes the one-task-per-prompt stop for this active run: keep only one task active, finish its checks/CI/artifact review/merge/closeout, then select the next ready section. Preserve approximately10% weekly allowance, recheck at boundaries, no reset credits. Hosting, real accounts, spending and public release retain their gates; no timer or background automation is created.


## Preserve local server evidence before browser cleanup

After system/restart checks, copy `test-results/server/` to a task artifact directory outside Playwright's `test-results/` output tree before starting the browser suite. Playwright clears that output tree at startup. Keep system/restart logs outside it from the beginning. If a raw report is lost, label its values unavailable; do not fabricate a previous measurement or quietly reuse an older task's proof. The hosted server job already archives its raw evidence before the separate browser jobs.

## Renewed owner-authorized sequential run — November 17

The owner asked to continue safe work through successive sections until November18at7AM Pacific (15:00UTC) or roughly10%weekly allowance remains. This supersedes the one-task-per-prompt stop for this run. Keep one task active; finish its validation/source/main/closeout before selecting the next. Recheck account-wide usage at task and major-validation boundaries; initial read11%used/89%remaining. Do not consume reset credits, buy anything or infer hosting/real-player authorization. Stop new work with time to leave a precise handoff; retain pending gates honestly. No background automation is created.

## Original standalone script generation — November18

The installed TypeScript7CLI does not expose the old transpileModule/ModuleKind API assumed by the first129generator. For the two reviewed import-free own study modules,129uses the pinned Node24.22.2native type eraser and an explicit small export list, alongside the real tsc checks and emitted-script/WAV equivalence tests. Do not treat erasure as typechecking, strip arbitrary third-party code, add a compiler dependency silently, or infer cross-platform byte regeneration until its exact Linux check passes.

## Independent public-refresh diagnostic candidate — November18

IH2-127adds optional workflow public-refresh-study.yml and tools/public-refresh.ts. No ordinary source/CI gate is replaced: all530domain/198browser/current500msrecovery checks must pass on exact PR/main before manual diagnostic dispatch. The workflow requires exact current main SHA and an explicit ephemeral CI5432service/ih2_load. It runs two fixed180sobservations with real20fictional identities (18protocol models+2native pages); source reports/cookies remain separate, and timing misses are retained rather than hidden by a green capture result. No local Docker/previews may restart under the current owner hold. This paragraph describes a candidate; see127REPORTfor actual acceptance/execution.

## Confirmation correction before public measurement — November18

The actual127smoke exposed a same-boot command/public-read race;131now owns its bounded client correction. Keep all stale/boot/allocation guards and all real smoke/private conservation assertions. One-or-two fresh-context unauthenticated setup snapshot reads are expected from workshop/scene boot; authenticated/load traffic must succeed. Required final source gates are537domain/198browser/all five jobs, not a reused earlier530domain pass.127fixed observations remain blocked until131source acceptance; normal local services stay stopped.
