alter table ih2.tailored_kerchiefs
  add column hanging_started_at bigint,
  add column hanging_ready_at bigint,
  add column hanging_collected_at bigint,
  add constraint tailored_notice_hanging_check check (
    (hanging_started_at is null and hanging_ready_at is null and hanging_collected_at is null)
    or (edging_collected_at is not null and hanging_started_at is not null
      and hanging_started_at >= edging_collected_at and hanging_ready_at is not null
      and hanging_ready_at - hanging_started_at = 1800000
      and (hanging_collected_at is null or hanging_collected_at >= hanging_ready_at))
  );

alter table ih2.plots
  drop constraint plots_keepsake_check,
  add constraint plots_keepsake_check
    check (keepsake in ('naturalist', 'woodland-certificate', 'alder-swatch', 'collector-gauge',
      'archive-chart', 'cider-print', 'notice-hanging'));
