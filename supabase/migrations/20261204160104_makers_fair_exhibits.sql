create table ih2.market_exhibits (
  player_id text primary key references ih2.players(id) on delete cascade,
  keepsake text not null check (keepsake in (
    'makers-ribbon', 'naturalist', 'filter-mite-key', 'archive-chart', 'collector-gauge'
  )),
  posted_at bigint not null check (posted_at between 0 and 9007199254740991)
);
create index market_exhibits_recent on ih2.market_exhibits (posted_at desc, player_id);
alter table ih2.market_exhibits enable row level security;
revoke all on table ih2.market_exhibits from public;
