# Disposable local database checks

The consolidated candidate includes the combat, armor, crafting, home and usability updates recorded below this entry in CURRENT_SESSION. Run the native PostgreSQL database suites with `bash tools/check-server-disposable.sh`. It needs PostgreSQL 16 server and backup tools. The wrapper uses loopback port 56371, a new temporary data directory and fresh authentication. It stops its own process when it exits. Its logs record the actual commit and whether tracked files were clean.

The initial native set passed 146 tests. The first complete local run passed 685 tests with zero skips and the real PostgreSQL restart proof. The wrapper runs the complete domain and database test command, including both 20-resident load checks, the child process stream exercise, the café and housing archive restores, and the current settlement gate. The native wrapper also restarts the newly created PostgreSQL process. The proof checks that its start time changes, a checked-out connection observes the interruption, and the existing signed session resumes with the same durable records. The native check complements the full hosted database job and its container restart proof.

The settlement and browser conservation tests share an explicit list of all 26 shipped durable tables. Settlement previously expected an obsolete count of 18. The replacement still checks the entire current schema and requires unchanged personal records and exact migration entries.

## Guestbook measurement

Four interleaved local runs read snapshots for a synthetic 24-home town. Each scenario measured 88 warmed reads at four concurrent readers. A twelve-note open guestbook added 1,251 JSON bytes to a current visitor’s snapshot. A closed visitor record added 67 bytes and the outside snapshot remained 14,659 bytes. Observed 95th-percentile timings varied across repetitions, including 3.3 and 8.2 ms for open-book reads. These are store timings from the same development computer with browser checks running and do not predict a hosted response time.

Complete the exact integrated browser and hosted validation from the existing review queue. Keep required checks, all three browser groups, repository settings and protected practice services as documented in ACTIONS_USAGE_POLICY.
