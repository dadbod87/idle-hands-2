alter table ih2.tailored_kerchiefs
  add column catalog_apron jsonb,
  add constraint catalog_apron_order_object
    check (catalog_apron is null or jsonb_typeof(catalog_apron) = 'object');
