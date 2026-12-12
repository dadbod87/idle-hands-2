# November 30 — Pumpworks lost property

Use `feat/pumpworks-lost-property` above the [clearing blade review](2026-11-30-clearing-blade.md). Fall in Upper Pumpworks, wake up in bed and follow the return notes to the lost-property shelf. Recover the satchel within 30 real minutes to keep the ration it carried. The timer continues while offline. At the deadline the dry bench can issue an empty replacement. Earned equipment and skill practice stay with the resident. A second fall while the same satchel is missing preserves its original deadline.

Older saved drops with no deadline remain recoverable. A survey locker waits until the resident has a satchel before packing the one-time ration. Replacing an empty satchel preserves an unclaimed ration entitlement. The 30-minute balance choice is ready for playtesting. Lower Pumpworks still uses its existing first-aid recovery.

## Local checks

Playable source `31fc2e29bb58c005372aa605e2a473e1c0ee0ea5` passed the build, 492 ordinary tests and two PostgreSQL 16 shared-field HTTP cases. The ordinary suite skipped 40 database-dependent cases. The HTTP suite covered issuance, early recovery, the exact deadline, legacy drops, repeated falls and replay. Two focused connected fixtures passed in Chromium and two in WebKit. The browser cases used fictional residents and a shortened seeded deadline, then allowed real time to elapse and sent actual requests to the disposable database. They verified the countdown, the Journal and Bag updates while open, the replacement at the bench and persistence after reload.

Physical-device and hosted exact-candidate checks remain pending. This review used temporary local fixtures. Saved previews and databases stayed stopped.

## Guidance follow-up

The Journal now shows the live shelf deadline and swaps its recovery action at expiry. The dry-bench panel explains what the countdown means. The guidance build on `2b102a0` passed the build and the same connected recovery cases in Chromium and WebKit. The Chromium desktop and 320 × 640 phone runs kept the Journal open and observed a changing number through expiry. WebKit rechecked the bench on desktop and Bag on the narrow phone.
