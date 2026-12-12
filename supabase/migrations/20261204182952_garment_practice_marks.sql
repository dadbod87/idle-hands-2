alter table ih2.tailored_kerchiefs
  add column practice_marks smallint not null default 0,
  add constraint tailored_practice_marks_range check (practice_marks between 0 and 9);
