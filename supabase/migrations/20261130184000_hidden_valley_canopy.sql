create table ih2.valley_court (
  id smallint primary key default 1 check (id = 1),
  credits smallint not null default 0 check (credits between 0 and 6),
  started_at bigint,
  ready_at bigint,
  check (
    (credits < 6 and started_at is null and ready_at is null)
    or (credits = 6 and started_at is not null and ready_at is not null
      and started_at >= 0 and ready_at = started_at + 2700000
      and ready_at <= 9007199254740991)
  )
);

insert into ih2.valley_court(id) values (1);
alter table ih2.valley_court enable row level security;
revoke all on table ih2.valley_court from public;
