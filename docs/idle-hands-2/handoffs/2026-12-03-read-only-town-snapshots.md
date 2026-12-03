# Keep ordinary town reads out of the project write path

The native 20-resident profile showed 33.5 ms p95 waiting to acquire a pool connection and 8.2 ms p95 for the snapshot SELECT. The previous route sent three guarded project updates and a write transaction on every snapshot. Only the exact opening boundary needs those writes.

The snapshot now reads one coherent PostgreSQL statement. At the deadline for a bridge, noticeboard or café opening, it uses the same atomic update sequence and reads the committed result. Other reads send the SELECT alone. Commands retain their existing transactions and project settlement behavior. No new deadline, project reward, migration, or connection-pool setting is required.

A disposable PostgreSQL test installs statement-level failure triggers so it can detect attempted UPDATEs even if they would change zero rows. The before-deadline and already-open cases must still succeed. The exact deadline, concurrent readers, final-write rollback and command replay tests remain part of the full gate.
