create table if not exists transcripts (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references media_assets(id) on delete cascade,
  lang text not null default 'en',
  bucket text,
  path text,
  external_url text,
  offset_ms int
);

alter table lessons enable row level security;
alter table media_assets enable row level security;
alter table exercises enable row level security;
alter table transcripts enable row level security;

-- Read policies (coarse): allow authenticated users to read public course resources
-- Implemented via SQL using subqueries that traverse relationships.

create policy "read lessons when course public"
on lessons for select to authenticated
using (
  exists (
    select 1 from courses c
    where c.id = lessons.course_id and c.is_public = true
  )
);

create policy "read media when linked lesson's course public"
on media_assets for select to authenticated
using (
  exists (
    select 1 from lesson_items li
    join lessons l on l.id = li.lesson_id
    join courses c on c.id = l.course_id
    where li.ref_id = media_assets.id
      and li.item_type in ('audio','file')
      and c.is_public = true
  )
);

create policy "read exercises when lesson's course public"
on exercises for select to authenticated
using (
  exists (
    select 1 from lessons l
    join courses c on c.id = l.course_id
    where l.id = exercises.lesson_id and c.is_public = true
  )
);

create policy "read transcripts when media's course public"
on transcripts for select to authenticated
using (
  exists (
    select 1 from media_assets m
    join lesson_items li on li.ref_id = m.id
    join lessons l on l.id = li.lesson_id
    join courses c on c.id = l.course_id
    where m.id = transcripts.media_id
      and li.item_type in ('audio','file')
      and c.is_public = true
  )
);
