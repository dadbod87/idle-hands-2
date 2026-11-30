alter table ih2.players
  add column valley_graft jsonb
  check (valley_graft is null or jsonb_typeof(valley_graft) = 'object');
