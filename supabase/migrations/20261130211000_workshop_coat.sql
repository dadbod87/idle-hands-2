alter table ih2.tailored_kerchiefs add column workshop_coat jsonb;
alter table ih2.tailored_kerchiefs add constraint workshop_coat_order_object
  check (workshop_coat is null or jsonb_typeof(workshop_coat) = 'object');
