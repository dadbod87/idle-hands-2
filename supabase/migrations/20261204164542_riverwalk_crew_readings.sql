create table ih2.river_crew_readings (
  id uuid primary key,
  first_resident text not null check (char_length(first_resident) between 1 and 80),
  first_side text not null check (first_side in ('upstream','downstream')),
  started_at bigint not null check (started_at between 0 and 9007199254680991),
  partner_resident text check (char_length(partner_resident) between 1 and 80),
  completed_at bigint,
  check (
    (partner_resident is null and completed_at is null)
    or (partner_resident is distinct from first_resident and partner_resident is not null and
      completed_at is not null and completed_at >= started_at and completed_at < started_at + 60000)
  )
);

-- One temporary reading, followed by at most one earned completion per new resident.
create unique index one_waiting_river_reading on ih2.river_crew_readings ((1)) where completed_at is null;
create index river_readings_first on ih2.river_crew_readings (first_resident) where completed_at is not null;
create index river_readings_partner on ih2.river_crew_readings (partner_resident) where completed_at is not null;
alter table ih2.river_crew_readings enable row level security;
revoke all on table ih2.river_crew_readings from public;

alter table ih2.quest_awards
  drop constraint quest_awards_quest_id_check,
  add constraint quest_awards_quest_id_check check (quest_id in (
    'orientation-v1', 'bridge-contributor-v1', 'maintenance-v1', 'trail-pennant-v1',
    'mossbank-route-v1', 'mossbank-windrow-v1', 'mossbank-flume-v1', 'mossbank-swatch-v1',
    'valley-first-pressing-v1', 'briar-first-bout-v1', 'briar-officially-outdoors-v1',
    'market-makers-ribbon-v1', 'riverwalk-crew-v1'
  ));
