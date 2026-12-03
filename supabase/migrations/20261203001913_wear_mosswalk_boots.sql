-- The woodland outing record remains the entitlement. This stores appearance only.
alter table ih2.players add column worn_mosswalk_boots boolean not null default false;
