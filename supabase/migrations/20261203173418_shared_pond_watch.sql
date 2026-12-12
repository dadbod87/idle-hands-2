alter table ih2.players add column pond_watch jsonb
  check (pond_watch is null or jsonb_typeof(pond_watch) = 'object');

alter table ih2.plots
  drop constraint plots_keepsake_check,
  add constraint plots_keepsake_check
    check (keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch', 'collector-gauge',
      'archive-chart', 'cider-print', 'notice-hanging', 'collector-dial', 'pond-print')),
  drop constraint expanded_home_display_pair,
  add constraint expanded_home_display_pair
    check (
      workroom_keepsake is null
      or (
        level = 2 and workroom_keepsake is distinct from keepsake
        and workroom_keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch',
          'collector-gauge', 'archive-chart', 'cider-print', 'notice-hanging', 'collector-dial', 'pond-print')
      )
    );
