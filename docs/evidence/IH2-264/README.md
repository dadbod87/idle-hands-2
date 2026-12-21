# Beach encore

When two people answer a wave at Signal beach the existing server event calls a seal. In this [independent experiment](https://github.com/dadbod87/idle-hands-2/commit/4568a75099327f02c2e999a847edbea1baf5daef), it also gives each partner a reason to look at the other person's screen.

[Wave together](320-duet.png), then press **Beach encore**. [Read these numbers](320-encore-clue.png) to your partner. Play the ones they give you using the three bells, or 1, 2 and 3. You can [see your progress](320-encore-progress.png) with the sound off. A sour note restarts just your three notes. You can [ask Iona](667-encore-hint.png) if a coworker gets called away. [Play both parts](1280-encore-done.png) highlights each bell and plays the six notes in the same order on both screens. Afterward the bells are yours to play.

## Who owns a tune

The existing server pairs two present residents and gives them the same end time. Both screens use that number to choose two distinct three-note phrases. A locale-independent ordering gives each player the opposite clue. The visit lasts ten seconds and your part remains playable after the seal dives. Anyone with the clue can help without a timer. Changing areas, disconnecting or reloading ends the local activity. A new paired visit can replace it. No new networking, automatic chat, quest flags or reward. Success is local to your part. The seal makes no claim about what the other player played. This is a cooperative puzzle, with independent playback on each device.

## Evidence and limits

- From a clean 4568a750 checkout, run the normal build, then `node --test tests/encore.test.ts tests/quay.test.ts`. Eight checks passed, including all 132 ordered combinations, incorrect notes and invalid pairs.
- `bash tools/check-company-local.sh --quay-crowd` used an isolated PostgreSQL town with a staged bridge, tutorial and eight simulated live spectators. Two browser players arrived at the steps, walked to the beach and traded real waves. It checked the absent action before pairing, partner labels, complementary clues after the visit, a wrong note, help, touch, numeric keys, equal six-note order, free play, interruption during replay, no new town command or chat and no borrowed quest readings. A reload cleared the action. Captures used 320 and 667 with reduced motion on the latter, then a 1280 resize. No replayed response or clock change during play.
- `bash tools/check-company-local.sh --play-quay friends` opens two temporary windows. Use the Journal in both to walk to Signal beach. `--play-quay check` checked all seven starts separately.
- The first diagnostic showed an Inspect button despite a valid duet. Including the available tune in the playfield label update fixed it. Terra's independent screenshot review highlighted how easy it was to copy the displayed phrase. Both prompts now name the other musician. The player sees a count for each right note.
- Ask a real pair to try without instructions and with sound off. Can they tell whose numbers to play? Test real audio, keyboard and touch on devices. Keep this branch outside the primary review until it gets full independent checks.
