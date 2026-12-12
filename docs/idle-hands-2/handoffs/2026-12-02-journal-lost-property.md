# Lost property Journal cue — December 2

In the connected game, the Journal gets a small exclamation mark after a resident wakes with a satchel in lost property. Its accessible description points to the timer while the satchel is recoverable and to a replacement after expiry. Ordinary completed work keeps its existing check mark. If both are ready, the description mentions the work as well. Collecting or replacing the satchel clears the cue. Below the lower hatch, the satchel entry offers the route upstairs.

The cue reads the confirmed resident’s own field record and the existing server time. It changes no deadline, award, stock, or location. The connected regression uses separate fictional residents for the recoverable and expired cases. They exercise the existing shelf and dry-bench actions. The latter proves that the replacement supplies an empty satchel and clears the cue.

## Follow-up playtest

Give a first-time player on a phone a fictional twelve-minute outing. Ask them to find the Stores, decide whether to fight the mite, and then find the way back after a fall. Keep the route instructions available but optional. Note whether the player spots the Journal mark unaided, understands why picking up a replacement will not restore the ration, and can deliberately take the west passage. That observed session should inform the first corpse-recovery experiment. The current work uses the existing satchel and leaves genuine dropped inventory and irreversible loss rules outside the trial.

## Release and check usage

The earlier combined source at `f80c88779c74fdb3b127ee2002ab2dcc153c9511` passed its focused connected first-aid journey and all 690 native tests, including the disposable PostgreSQL restart. That branch is backed up without opening a PR. Its complete local browser run is tracked separately. A predecessor at `14696bc` passed 689 native checks and had a partial local browser run superseded by the broader branch. Treat that partial run as incomplete.

The existing exact green heads for PRs #108 and #109 remain first in the review queue. Their recent job durations were 49.9 and 51.0 runner minutes. The three browser jobs contained roughly 43 to 44 minutes of actual test execution on each run. Each repeated build took two to four seconds. Batching avoids a second full check on a short-lived head. No hosted run, manual retry, billing or workflow configuration change was triggered for the development branch. Preserve every exact required gate, and keep the saved previews and databases stopped.
