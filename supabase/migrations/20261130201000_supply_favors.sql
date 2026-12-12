create table ih2.supply_favors (
  id uuid primary key,
  sender_id text not null references ih2.players(id) on delete cascade,
  recipient_id text not null references ih2.players(id) on delete cascade,
  resource text not null check(resource in ('scrap','timber','supplies')),
  placed_at bigint not null check(placed_at>=0),
  expires_at bigint not null,
  state text not null default 'waiting'
    check(state in ('waiting','accepted','withdrawn','declined','expired')),
  resolved_at bigint,
  check(sender_id<>recipient_id),
  check(expires_at-placed_at=14400000),
  check((state='waiting' and resolved_at is null)
    or (state='expired' and resolved_at is not null and resolved_at>=expires_at)
    or (state in ('accepted','withdrawn','declined') and resolved_at is not null
      and resolved_at>=placed_at and resolved_at<expires_at))
);

create unique index supply_favors_one_waiting on ih2.supply_favors(sender_id) where state='waiting';
create index supply_favors_waiting_recipient on ih2.supply_favors(recipient_id,expires_at,placed_at) where state='waiting';
alter table ih2.supply_favors enable row level security;
revoke all on ih2.supply_favors from public;
