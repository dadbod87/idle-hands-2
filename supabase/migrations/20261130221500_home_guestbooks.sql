alter table ih2.plots
  add column guestbook_open boolean not null default false,
  add column guestbook_notes jsonb not null default '[]'::jsonb;

alter table ih2.plots add constraint home_guestbook_bounded_notes
  check (
    case when jsonb_typeof(guestbook_notes) = 'array'
      then jsonb_array_length(guestbook_notes) <= 12
      else false end
  );
