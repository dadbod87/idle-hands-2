Public source verified November13 at https://github.com/dadbod87/idle-hands-2 after explicit owner request. Standard public Linux CI is free; prior private-allowance hold is historical. No public game hosting or cloud backend is enabled. See ACTIONS_USAGE_POLICY.md and CURRENT_SESSION.md for current checks and actual continuation source.

Follow the [permanent world direction](CONTINUOUS_WORLD.md) for crafting, exploration, combat, walk-in buildings, streaming and performance. Start with the Market Shelter and an isolated wilderness boundary. Keep existing maps and saves intact.

# Idle Hands 2.0 — planning and build home

[Production checklist](PRODUCTION.md) · [Ten-player browser test and screenshots](../evidence/company/README.md)

## December 12 · Verified local playtest

Read the [local handoff](handoffs/2026-12-12-local-rehearsal.md) for game a73fe0f4, the offline package, save checks and remaining player observations. Main is still ffd41f50.

## December 11 · consolidated neighborhood accepted

[PR #110](https://github.com/dadbod87/idle-hands-2/pull/110) merged at ffd41f50. The candidate and main both passed 789 game/database checks, real restart and 385 distinct browser cases. See the [acceptance record](handoffs/2026-12-11-accepted.md) before resuming IH2-244. This record supersedes earlier queue instructions. Solo play is local. Shared invitations still need access, recovery and physical-device review.

## Earlier milestones

Status, November 23: **persistent local town prototype** with shared crafting, housing, woodland outings and café work. [PR #107](https://github.com/dadbod87/idle-hands-2/pull/107) added Bag equipment on main `168e857`. Its exact checks passed 593 domain and database tests and 254 browser cases. The sequel source is public. The playable town runs locally with fictional practice residents.

**Next review: Inkwood hood and trail guidance.** The [current session](CURRENT_SESSION.md) identifies accepted main and the [November 23 handoff](handoffs/2026-11-23-inkwood-hood.md) covers the candidate and test boundaries. Verify both remote pointers when resuming. The [Clerk Cap follow-up](../evidence/IH2-193/PLAN.md) is staged separately on top of the hood.

Nick has delegated routine design and technical choices, asked for free assets and a system that can progress one prompt at a time. The agent selects reasonable defaults, tests them and records decisions. No large upfront questionnaire is required.

## Start / resume

1. Read [current handoff](CURRENT_SESSION.md) and the latest dated closeout it links.
2. Read [build protocol](BUILD_SYSTEM.md), [decision log](DECISIONS.md), [first-session brief](EXPERIENCE_BRIEF.md) and [free-assets policy](FREE_ASSETS.md).
3. Run `python3 tools/idle-hands-2.py status`, `check` and `prompt` from the repository root. Say **“Continue Idle Hands 2.0”** to work on the next ready task. Ordinary continuation is on demand. Any unattended work uses an explicitly bounded owner window recorded in CURRENT_SESSION; use the most recent owner deadline.

The [machine-readable roadmap](ROADMAP.json) is authoritative for task status/dependencies/acceptance/evidence. The script is read-only and validates the records; an agent must inspect the actual evidence and update them honestly. A fresh session must inspect the current local source, handoff and any newly added remote before acting. Canonical public remote is https://github.com/dadbod87/idle-hands-2, main; fetch current source/PR checks before work.

- [Combined neighborhood audit and ranked follow-ups](../evidence/IH2-072/REPORT.md)
- [Expanded-world design package: systems, world map, content/art catalog, phone storyboards and pacing experiments](design/README.md)
- [Approved development teaser and provenance](../marketing/teaser-provenance.json)
- [Deep resource, growing, equipment, home and animation plan](DEEP_SYSTEMS_PLAN.md)
- [Required story, free exploration, continuing play and town restoration](STORY_AND_RESTORATION.md)
- [Living-town quests, skills and restoration design](LIVING_TOWN_SYSTEMS.md)

- [Mandatory Actions usage and release rules](ACTIONS_USAGE_POLICY.md): read before PR updates, hosted tests or merges; standard public Ubuntu checks are authorized, with exact-head gates and paid-resource limits intact. The earlier private billing hold is historical.

## Chosen direction

- [Engine comparison and decision](ENGINE_DECISION.md): **Phaser 4 + TypeScript + Vite + DOM UI**, selected after source/documentation review and validated in the IH2-010 desktop/phone pilot. Current acceptance is recorded in CURRENT_SESSION. RPGJS offers more built-in RPG systems and remains the fallback if the pilot changes the tradeoff. The Phaser pilot has now been tested locally; RPGJS has not been runtime-benchmarked. See CURRENT_SESSION and pilot evidence.
- A humorous shared company town: personal workshop/home, cooperative visible construction and modest exploration. [Experience brief](EXPERIENCE_BRIEF.md) defines the first five/twenty minutes and persistence boundaries.
- Original or verified CC0 assets first; $0 asset purchases. No mandatory monetization in the first release. Free hosting feasibility remains unproven and has its own measured gate.
- This separate local repository now owns sequel source; no sequel runtime inside 1.0. Its exact source location is recorded in CURRENT_SESSION and in the 1.0 bridge pointer. No account imports or new cloud resources assumed.

## Stages

This table preserves the original staged plan. Historical private-source labels describe their original checkpoint; use ROADMAP and CURRENT_SESSION for current source visibility, status and evidence.

| Task | Reviewable result | Gate |
|---|---|---|
| IH2-000 | Comparison, defaults, brief and build/continuity system | Source-reviewed documents and tracker tests; complete |
| IH2-010 | Separate local engine pilot | Walk/interact/transition, desktop/narrow/short screenshots and measured budgets; complete locally |
| IH2-015 | Private GitHub source and CI checkpoint | Exact source backed up privately; separate reproducible checks |
| IH2-020 | One coherent visual kit | Comparable samples, licensed asset inventory, phone readability |
| IH2-030 | Fun local workshop loop | Gather/craft/decorate, saved synthetic state, deterministic idle tests |
| IH2-040 | Durable two-player bridge loop | Transactions, replay/concurrency, restart/reconnect and rollover safety |
| IH2-045 | Distinct original people, trees, buildings and motion | Actual software-rendered canopy pixels and responsive evidence |
| IH2-051 | Town rhythm, conversations and deep-system plan | Day/night/weather without production changes, NPC access, real screenshot evidence |
| IH2-054 | Expanded-world design foundation | Owner/default boundaries, original world/phone concepts, catalog/art coverage and deterministic pacing experiments; no runtime expansion |
| IH2-052 | Starter homes and return visits | Persistent expansion/decorating, first-kit teaching and offline summary |
| IH2-053 | Restored trail and discovery | Useful shared destination, resident reactions and earned cosmetic |
| IH2-050 | Integrated polished neighborhood | Parent brief acceptance after the smaller slices |
| IH2-060 | Private-preview readiness package | Measured 20-client cost/performance, permissions, backup/restore, hosting decision |
| IH2-070 | Invited beta | Approved isolated target, actual deployed artifact and device verification |
| IH2-080 | Public launch | Beta issues resolved, concrete launch package and explicit launch authorization |

These are dependency gates, not promised dates. The task file contains full acceptance criteria and exclusions; update it rather than maintaining another checkbox list here. Expansion comes after the first neighborhood proves its value.

## Background and discovery

- [Original vision](VISION.md)
- [Historical reusable-art/system research](REUSE_RESEARCH.md) — paid options are now excluded
- [Installed development toolkit](../DEVELOPMENT_TOOLKIT.md)
- Current game: [state](../CURRENT_STATE.md), [art direction](../ART_DIRECTION.md), [history](../CHANGELOG.md)

Root README, AGENTS and CURRENT_STATE point here. Direct user decisions and agent defaults are distinguished in DECISIONS. Keep dated closeouts, exact check/artifact evidence, discovered follow-ups and a next task. Implementation/planning lives in this public sequel repository; the original game keeps a discovery pointer. Keep source and handoff authoritative here. Never rely on this chat as the only record.

## Private-preview readiness

Read [PRIVATE_PREVIEW_PLAN](PRIVATE_PREVIEW_PLAN.md) and [060evidence](../evidence/IH2-060/REPORT.md) before any cloud setup. Local load/recovery checks are separate from hosted identity, physical-phone acceptance and the owner cost/access gate.

For the owner-facing review and next decision, start with [OWNER_REVIEW](OWNER_REVIEW.md). Source/CI closeout remains separate from a hosted release.

[Activity-depth research and current gaps](ACTIVITY_DEPTH.md): parallel goals, humorous teamwork and personal expression. IH2-062 is the first finite off-bench collection layer; future garden/services/equipment are still planned.

November12:073source/localpreviewaccepted;075home-workroomruntimeactive. [Current handoff](CURRENT_SESSION.md), [073closeout](../evidence/IH2-073/source-closeout.json). No hostedrelease.

Current November12checkpoint:074source/localpreviewaccepted;075two workroom nooks active. [Current handoff](CURRENT_SESSION.md), [074closeout](../evidence/IH2-074/source-closeout.json). No hosted release.
