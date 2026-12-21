alter table ih2.quest_awards
  drop constraint quest_awards_quest_id_check,
  add constraint quest_awards_quest_id_check check (quest_id in (
    'orientation-v1', 'bridge-contributor-v1', 'maintenance-v1', 'trail-pennant-v1',
    'mossbank-route-v1', 'mossbank-windrow-v1', 'mossbank-flume-v1', 'mossbank-swatch-v1',
    'valley-first-pressing-v1', 'briar-first-bout-v1', 'briar-officially-outdoors-v1',
    'market-makers-ribbon-v1', 'riverwalk-crew-v1', 'briar-mossward-drill-v1',
    'quay-wall-v1', 'quay-rope-v1', 'quay-lamp-v1', 'glass-amber-v1', 'glass-sea-v1', 'glass-sunrise-v1'
  ));
