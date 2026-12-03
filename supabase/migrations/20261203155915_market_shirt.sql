alter table ih2.tailored_kerchiefs
  add column market_shirt jsonb,
  add constraint market_shirt_order_object
    check (market_shirt is null or jsonb_typeof(market_shirt) = 'object');
