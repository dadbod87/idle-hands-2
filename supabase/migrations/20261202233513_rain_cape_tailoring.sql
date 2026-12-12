alter table ih2.tailored_kerchiefs
  add column rain_cape jsonb,
  add constraint rain_cape_order_object
    check (rain_cape is null or jsonb_typeof(rain_cape) = 'object');
