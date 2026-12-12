create table ih2.alder_joinery (
  player_id text primary key references ih2.players(id) on delete cascade,
  first bigint not null check (first between 0 and 9007199254740991),
  second bigint check (second between first + 86400000 and 9007199254740991),
  started bigint check (started is null or second is not null and started between second and 9007199252040991),
  collected bigint check (collected is null or started is not null and collected between started + 2700000 and 9007199254740991)
);
alter table ih2.alder_joinery enable row level security;
revoke all on table ih2.alder_joinery from public;
