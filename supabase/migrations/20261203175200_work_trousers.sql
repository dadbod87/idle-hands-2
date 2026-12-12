alter table ih2.tailored_kerchiefs
  add column work_trousers jsonb,
  add constraint work_trousers_order_object
    check (work_trousers is null or jsonb_typeof(work_trousers) = 'object');
