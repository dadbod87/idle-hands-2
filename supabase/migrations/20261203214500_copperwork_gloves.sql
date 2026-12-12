alter table ih2.tailored_kerchiefs
  add column copperwork_gloves jsonb,
  add constraint copperwork_gloves_order_object
    check (copperwork_gloves is null or jsonb_typeof(copperwork_gloves) = 'object');
