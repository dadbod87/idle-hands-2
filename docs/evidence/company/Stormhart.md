# Stormhart · South meadow

December 12 local integration from feat/stormhart-company at ab4bb4cf into Riverbank after 0ff69fcf. The arrival, mill, garden and storm coexist. This is local development evidence.

## Encounter

Open Atlas, follow the thunder and choose a move in South meadow. One town shares one encounter. Friends need no party setup. Each resident acts at most once per five-second beat. Start with Spark or lend the next player an Echo. Shelter on every third beat. A failed Spark leaves its user stunned for the next beat. Additional early arrivals add nine strength apiece. A quiet fight lapses after 90 seconds. Victories leave a minute of calm.

Every player who contributed within 30 seconds of victory earns one personal shard. A server-side 15% draw awards a prism with a guarantee on the fifth eligible win without a drop. Three wins increase Shelter from seven to eight during a surge. Balances persist with the encounter, including disconnected contributors. No manual claim or shared ground item is required. Spend personal shards in South meadow to bind Dawn or Chorus for two shards each, or Aurora for five shards and a prism. Dawn boosts an opening Spark, Chorus improves Echo and Aurora improves Shelter during lightning. The antlers reflect the equipped sigil. Switching between owned sigils is free before joining a hunt. There is no player trade.

The UTC Meadow Watch rotates through a lightning counter, Echo plus Spark, and Echo plus a counter. Complete the task on a rewarded clear for one seal per UTC day. Three, seven and fourteen seals grant Raincaller, Antler Keeper and Voice of Thunder. The public crew sees a title and equipped sigil. Personal balances stay private.

## December 12 verification

- Node 24.22.2 compiled the game and passed the domain suite. Run node --test tests/storm* for the focused rules, simulated panel and weather checks.
- tools/check-storm-party.mjs requires a fresh, empty local PostgreSQL database named ih2_storm_test_ followed by twelve lowercase letters. The local run used a separate database on the Mac’s PostgreSQL 16 instance, removed after testing. Ten HTTP clients with independent cookies shared a fight. Restarting the app mid-fight and after victory preserved state. A second hunt had two competitors, eight spectators, ten private event streams and a race for the last hit. Both participants earned a shard, the other eight kept their existing balances. Two requests for Dawn spent only once. Server time was advanced during this check.
- Chrome displayed two live panels through isolated local test sessions with seeded positions and a real clock. Hazel primed Echo, Pippin hit for eight, both countered lightning, and both earned a shard. This did not exercise walking or account screens.
- node tools/package-storm.mjs produces .local/Stormhart.html. The offline demo simulates both players on one screen and clears on reload. Chrome verified the +9 arrival and −8 hit together.
- Full map travel, independent devices and the music mix still need review. Use bash tools/check-company-local.sh --storm with an isolated PostgreSQL 16 cluster and Chrome. The Mac sandbox refused shared memory creation for a separate cluster during this pass.

### Town atmosphere

The two Commons ponds have drifting broken reflections that change with lamp strength. Drizzle adds ripple rings. Outdoor windows vary gently when motion is enabled. The meadow ring changes shape one beat ahead of lightning and shows branching marks on a surge. The scenery reads public timing only. Disabling ambient movement keeps the warning shape without its pulse.

The weather checks sample 60 seconds of each pond for in-bounds highlights, count rain marks and check transitions and stale notifications. Inspect placement in a running scene before marking art accepted.

### South meadow combat in the town client

Follow the thunder from Atlas. On arrival the map remains visible. The meadow has its own stag, action buttons, shared strength and private hunt health. Only a confirmed personal move starts the projectile, pulse or shield and counter. A passerby takes no damage. The last change stays beside the health bar. A finishing strike prevents retaliation. Hunt HP resets between encounters.

In the local Chrome town build with a prepared character, Spark took strength from 32 to 28 and HP from 100 to 88. On a fresh hunt Echo left 30 strength and 94 HP. Shelter during lightning left 19 strength and restored 6 HP. Reduced motion and end-of-exchange label cleanup have automated coverage. The separate ten-session PostgreSQL exercise used HTTP, live event streams and a controlled clock. Independent devices, the full sign-in and travel path, mobile layout and sound balance remain unverified for this pass.
