# A steadier workbench countdown

The countdown continues updating while a recipe runs. The job summary, recipe controls, material shortcuts and confirmed stock change only when their values change. The workshop also reads furniture allocations only while Bag is present. The on-screen deadlines, claim button and feedback are still driven by the same confirmed state.

In one 320 × 646 Chromium comparison, a MutationObserver measured the active first-planter countdown on the same machine and a separately initialized local browser save. The older source rewrote recipe controls 18 times and work summary nodes 20 times by the first observed countdown change. The comparison candidate rewrote neither group while the countdown still changed. These counts measure DOM mutations in those targets and reflect the number of sampled clock ticks. They do not measure network requests, frame-rate or production load.

The regression in the crafting spec starts the real five-second bench job, checks the countdown without unrelated DOM changes, sees the ready state and explicitly collects into Bag. Include it alongside the existing start, wait, claim and connected playability checks in the next candidate gate. The disposable test uses no saved preview or existing player.
