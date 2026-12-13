# Stormhart · South meadow

This isolated feature branch starts at the voiced ferry checkpoint 903bdbcb. Integrate on top of the newer Riverbank work before playing with existing Company saves. Preserve the current Atlas layout, garden, mill, narration, world score and map. The server additions extend the Company schema and stream. Keep a single copy of the encounter rules if a local draft exists.

## Encounter

Open Atlas, follow the thunder and choose a move in South meadow. One town shares one encounter. Friends need no party setup. Each resident acts at most once per five-second beat. Start with Spark or lend the next player an Echo. Shelter on every third beat. A failed Spark leaves its user stunned for the next beat. Additional early arrivals add nine strength apiece. A quiet fight lapses after 90 seconds. Victories leave a minute of calm.

Every player who contributed within 30 seconds of victory earns one personal shard. A server-side 15% draw awards a prism with a guarantee on the fifth eligible win without a drop. Three wins increase Shelter from seven to eight during a surge. Balances persist with the encounter, including disconnected contributors. No manual claim or shared ground item is required. Spend personal shards in South meadow to bind Dawn or Chorus for two shards each, or Aurora for five shards and a prism. Dawn boosts an opening Spark, Chorus improves Echo and Aurora improves Shelter during lightning. The antlers reflect the equipped sigil. Switching between owned sigils is free before joining a hunt. There is no player trade.

## Evidence and remaining checks

The isolated JavaScript checks exercised the rules and two simulated panels. Run the TypeScript tests, build and isolated PostgreSQL browser suite on the integrated branch. No live browser or database acceptance is implied.

- Check solo, pair, trio and ten-player clears, idle expiry, stale actions, support, separate rewards, cooldown and reconnect.
- Verify two independent browsers see the same strength and only their own reward. Inspect mobile, reduced motion, keyboard focus and cleanup.
- Restart during a hunt and after payout. Confirm progress, beat and prize survive, including one client returning after the final action.
- Review arrival and combat music transitions when integrating the newer local score.

The focused browser command is `bash tools/check-company-local.sh --storm` after building the matching client. It creates a disposable town, establishes ten synthetic accounts, signs two back in, walks to South meadow and checks a shared fight. It then restarts the host to check both personal balances. The script is prepared and awaits a local browser and PostgreSQL run.

### Town atmosphere

The two Commons ponds have drifting broken reflections that change with lamp strength. Drizzle adds ripple rings. Outdoor windows vary gently when motion is enabled. The meadow ring changes shape one beat ahead of lightning and shows branching marks on a surge. The scenery reads public timing only. Disabling ambient movement keeps the warning shape without its pulse.

The weather checks sample 60 seconds of each pond for in-bounds highlights, count rain marks and check transitions and stale notifications. Inspect placement in a running scene before marking art accepted.
