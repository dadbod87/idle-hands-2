alter table ih2.players add column river_survey jsonb
  check (river_survey is null or jsonb_typeof(river_survey) = 'object');
