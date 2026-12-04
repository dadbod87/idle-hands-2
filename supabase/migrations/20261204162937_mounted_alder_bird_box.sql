alter table ih2.alder_joinery
  add column mounted boolean not null default false,
  add constraint mount_requires_finished_box check (not mounted or collected is not null);
