alter table ih2.plots add column workroom_keepsake text;
alter table ih2.plots add constraint expanded_home_display_pair
  check (
    workroom_keepsake is null
    or (
      level = 2 and workroom_keepsake is distinct from keepsake
      and workroom_keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch',
        'collector-gauge', 'archive-chart', 'cider-print', 'notice-hanging')
    )
  );
