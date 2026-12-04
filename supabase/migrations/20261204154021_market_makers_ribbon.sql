alter table ih2.plots
  drop constraint plots_keepsake_check,
  add constraint plots_keepsake_check
    check (keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch', 'collector-gauge',
      'archive-chart', 'cider-print', 'notice-hanging', 'collector-dial', 'pond-print', 'briar-print', 'filter-mite-key', 'makers-ribbon')),
  drop constraint expanded_home_display_pair,
  add constraint expanded_home_display_pair
    check (
      workroom_keepsake is null
      or (
        level = 2 and workroom_keepsake is distinct from keepsake
        and workroom_keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch',
          'collector-gauge', 'archive-chart', 'cider-print', 'notice-hanging', 'collector-dial', 'pond-print', 'briar-print', 'filter-mite-key', 'makers-ribbon')
      )
    );

alter table ih2.quest_awards
  drop constraint quest_awards_quest_id_check,
  add constraint quest_awards_quest_id_check check (quest_id in (
    'orientation-v1', 'bridge-contributor-v1', 'maintenance-v1', 'trail-pennant-v1',
    'mossbank-route-v1', 'mossbank-windrow-v1', 'mossbank-flume-v1', 'mossbank-swatch-v1',
    'valley-first-pressing-v1', 'briar-first-bout-v1', 'briar-officially-outdoors-v1', 'market-makers-ribbon-v1'
  ));
