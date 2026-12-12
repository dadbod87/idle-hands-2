create table ih2.survey_annex (
  player_id text primary key references ih2.players(id) on delete cascade,
  intake boolean not null,
  drain boolean not null,
  permit boolean not null,
  check (intake or drain),
  check (not permit or intake and drain)
);
alter table ih2.survey_annex enable row level security;
revoke all on table ih2.survey_annex from public;
