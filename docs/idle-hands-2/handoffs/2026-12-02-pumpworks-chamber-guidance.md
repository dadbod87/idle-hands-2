# December 2 chamber guidance

The dungeon HUD used the first floor’s mite clear as its default status everywhere on that floor. A player could clear the Valve crawler and still be told that the mite was down. Use `fix/pumpworks-chamber-guidance` for the correction above the Bag checkpoint.

The quiet strip names the relevant rest, stairs or optional chest. It uses the area already shown by the location plaque and the current confirmed progress. The Archive gives the west-passage route while its chest remains guarded, advertises the chest after the first crawler clear, then returns to the route after the chest is collected. Live attack, counter and rematch cues stay ahead of room guidance. The existing Inspect action and Route card still handle walking, opening and collection.

The follow-up adds assertions to the actual Stores and Archive journeys. Separate viewport checks can use fictional snapshots to compare locked, opened and combat states from fixed viewpoints. Reproduce local checks with the native disposable launcher and read `docs/evidence/IH2-226/REPORT.md` on the review evidence branch for the exact results. Nothing is accepted until the required checks on the final source and the usual source acceptance queue are complete.
