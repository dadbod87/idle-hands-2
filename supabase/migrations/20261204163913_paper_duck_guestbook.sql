alter table ih2.plots
  add column guestbook_ducks boolean not null default false,
  add column guestbook_duck_at bigint
    check (guestbook_duck_at between 0 and 9007199211540991),
  add column guestbook_duck_name text
    check (guestbook_duck_name is null or char_length(guestbook_duck_name) between 1 and 40),
  add constraint home_duck_requires_open_invitation
    check (
      guestbook_duck_name is null or
      (guestbook_duck_at is not null and guestbook_ducks and guestbook_open)
    );
