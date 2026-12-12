# Local December playtest · December 11

Read the [accepted neighborhood](2026-12-11-accepted.md) for main at ffd41f50. The newer traveler, inventory and combat changes are feature work. No PR, hosted rerun, production database, deployment or release invitation is needed during local iteration. The owner wants GitHub usage minimized. The two hosted acceptance gates on the exact candidate and again on main still apply before closing the release.

## What to play

Use the [local package instructions](../../../README.md#prebuilt-local-playtest) or the usual solo launcher. They share the same browser origin. To test from scratch, use a separate normal profile. Leave the original profile intact.

1. [Market](../../evidence/IH2-244/VISUAL_REVIEW.md) · Try the field guide’s closer outdoor view, cross from lawn to road, pause beside the carrier, turn away and step through a workshop door.
2. [Gear](../../evidence/IH2-245/INSPECTION.md) · Inspect a packed find. Watch the portrait before and after confirmation. Use its arrow to return to the same item, including when its slot changes.
3. [Pumpworks](../../evidence/IH2-246/EXCHANGE.md) · With a progressed resident, try the practice bell and a moving enemy. Compare the dark shell, exposed flanks, missed swing, guard, counter and follow-up. Do this once muted.
4. Use two fictional residents in the separate local practice suite to verify peer appearance, shared work and restart. Solo saves stay local.

## Evidence and caveats

The first traveler build passed 791 game and database tests. The subsequent combat changes passed 793, with no skips and real database restart. The final pose artwork, packaged notices and subsequent browser test changes require their own final run. The first extracted archive served 421 verified files and passed nine of ten Chrome journeys. The camera test looked up the workshop exit between the room change and first paint. Waiting for the room cover to clear and a rendered frame gave four consecutive passes on the same archive.

The earlier browser run at 1ce51356 caught a guestbook test installing the offline gate too late and a keyboard dodge that crossed a diagonal rush. Both checks retain their original assertions. A separate Mossbank timeout overlapped the computer disconnect. Its 22-second wait spanned 173 seconds in the trace. Recheck all three on the final local candidate. The local test suite needs the native disposable database and client paths in [BUILD_SYSTEM](../BUILD_SYSTEM.md). Avoid overlapping suites on the same ports.

Keep IH2-244 active while reviewing the combined candidate. IH2-245 through 247 have working implementations and focused evidence, with final acceptance still pending. Prioritize failures and player observations before adding regions. Physical devices, uncoached players and Windows launcher behavior still need assessment.
