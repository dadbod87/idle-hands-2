-- NULL keeps the legacy automatic front-display and street rules.
alter table ih2.plots add column fence_finish text
  check (fence_finish in ('picket','brick','rose','rail','iron','moss','tide','brass'));
