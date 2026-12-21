-- The fair still allows only one voluntary exhibit per maker.
alter table ih2.market_exhibits
  drop constraint market_exhibits_keepsake_check,
  add constraint market_exhibits_keepsake_check
    check (keepsake in (
      'makers-ribbon', 'naturalist', 'filter-mite-key', 'archive-chart', 'collector-gauge', 'quay-print'
    ));
