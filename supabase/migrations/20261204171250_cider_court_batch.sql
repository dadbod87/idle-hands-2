-- One current batch, with the private collection slots bounded to two residents.
create table ih2.cider_court_batch (
  id integer primary key check (id = 1),
  batch_id uuid,
  started_at bigint,
  observed_at bigint not null default 0 check (observed_at between 0 and 9007199240340991),
  collectors text[] not null default '{}',
  constraint cider_batch_dates check (
    (batch_id is null and started_at is null and observed_at = 0 and cardinality(collectors) = 0)
    or (batch_id is not null and started_at is not null and started_at between 0 and observed_at)
  ),
  constraint cider_batch_slots check (
    cardinality(collectors) between 0 and 2 and array_position(collectors, null) is null
    and (cardinality(collectors) < 2 or collectors[1] <> collectors[2])
  )
);
insert into ih2.cider_court_batch(id) values(1);
alter table ih2.cider_court_batch enable row level security;
revoke all on ih2.cider_court_batch from public;
