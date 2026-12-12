# December 2 — isolated Collector award storage

The storage candidate checks the resident’s first-clear trophy, reads and locks only their dungeon row, and records an eligible confirmed win once. The lucky roll is derived on the server from the resident and encounter with a private key. A failed write can retry the same encounter without changing that outcome. Reading a committed receipt takes priority over a repeat roll.

Recovery uses the existing salvage-tray approach. It reads the resident’s saved room and position while holding the player row, then locks the dungeon row. This matches the existing lock order. A claim does not check or change materials, ordinary salvage, weapon skill, or home state. The optional bounded field uses the existing dungeon row and accepts old saves with no field.

The isolated database case includes a refused player without the trophy, an induced rollback, simultaneous record calls, a replay from a separate connection, five misses, a recovery refused out of room and two concurrent claim IDs. It uses only disposable test residents. The storage candidate has no inbound route and is separate from a playable reward.

To connect this, pass only combat-validated encounter outcomes from the server, persist before announcing a confirmed award, and use a private summary rather than sending stored receipt IDs. Test a dropped winning reply through the real combat path and reconnect. Add original dial art plus a Journal action before accepting the feature.
