# Lunch break · pass the seal

From the repo root with pinned Node and the regular browser dependencies installed, run these in order.

```sh
node tools/lunch/build.mjs
node tools/lunch/routes.mjs
node tools/lunch/check.mjs
node tools/lunch/privacy.mjs
node tools/lunch/short.mjs
```

Open **.local/lunch/Lunch break.html** in Chrome. The whole game fits in that single file. Play alone as Pip, or use Scorecard and pass to Rue. A turn can be as short as one stroke. Both players can retry a pool and improve their best score. Arrow keys work when the pool has focus. Use Tab and Enter for the controls. Hint is free and the best possible score is reachable using hints.

The opening five pools are the actual in-town game. Pick **High tide · Harder** from the scorecard for a tougher set of five with its own scores. High tide is exclusive to this offline experiment. A gull tries to make an honest living with a sandwich shop. Every pool in this set has exactly one shortest solution. A wrong turn can cost extra moves but never forces a restart.

## Boundaries

- A pass-and-play scorecard lets a visitor join in with no account or shared town. The file uses the real strokes, art and UI with a build-time hook on completion. It has no town access, time adjustment, server reward or network dependency.
- This is a friendly match on one device. Scores are best paths replayed from the start, capped at 512 moves, separate by player and tide. There is no anti-cheat. Hints and undo are on the honor system. Closing the tab normally clears the game. A browser that blocks storage can still play both turns until the page reloads.
- December 21 checks on macOS in offline Chromium passed 320×568, 390×844, 568×320, 667×375 and 1280×800. They used real tap or click events, keyboard undo setup, retry, the built-in hints for 30 and 40 moves, the medal, two players tying on the first course, a reload and switching courses. The second course covered 154 reachable states. Extra checks simulated denied storage and malformed saved paths. No game data was imported. No outside request was made.
- Inspect the captures in .local/lunch after the checks. Try the handoff with two people next. Watch for whether they discover the second course or expect a pass to reset progress. Real phones and human play remain open.

Terra's independent screenshot review prompted the short rock and shore instruction, explicit difficulty labels and a tighter browser check. The full offline replay passed again after the wording change. At 568×250 the ledger can scroll and accepts taps on resume, pass and the course switch.
