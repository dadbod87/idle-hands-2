create table ih2.market_fair (
  id smallint primary key default 1 check (id = 1),
  makers smallint not null default 0 check (makers between 0 and 3),
  started_at bigint,
  ready_at bigint,
  check (
    (makers < 3 and started_at is null and ready_at is null)
    or (makers = 3 and started_at is not null and ready_at is not null
      and started_at >= 0 and ready_at = started_at + 3600000
      and ready_at <= 9007199254740991)
  )
);

with first_makers as (
  select awarded_at
  from ih2.quest_awards
  where quest_id = 'market-makers-ribbon-v1'
  order by awarded_at, player_id
  limit 3
), historical as (
  select count(*)::smallint as makers,
    case when count(*) = 3 then floor(extract(epoch from max(awarded_at)) * 1000)::bigint end as started_at
  from first_makers
)
insert into ih2.market_fair (makers, started_at, ready_at)
select makers, started_at, started_at + 3600000 from historical;

alter table ih2.market_fair enable row level security;
revoke all on table ih2.market_fair from public;
