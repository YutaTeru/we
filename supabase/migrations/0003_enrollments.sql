create table if not exists enrollments (
  user_id uuid not null,
  course_id uuid not null references courses(id) on delete cascade,
  role text default 'student', -- student|ta|instructor
  created_at timestamptz default now(),
  primary key (user_id, course_id)
);

alter table enrollments enable row level security;

-- Users can read their own enrollments
create policy "read own enrollments" on enrollments
for select to authenticated using (user_id = auth.uid());

-- Instructors can insert enrollments for their course (optional, for now restrict to self insert)
create policy "self enroll" on enrollments
for insert to authenticated with check (user_id = auth.uid());

-- Extend read access to private courses if enrolled or owner
-- We will add alternative read policies with OR conditions.

-- Lessons
drop policy if exists "read lessons when course public" on lessons;
create policy "read lessons when course public or enrolled/owner"
on lessons for select to authenticated
using (
  exists(select 1 from courses c where c.id = lessons.course_id and (c.is_public = true or c.owner_id = auth.uid()))
  or exists(select 1 from courses c join enrollments e on e.course_id = c.id where c.id = lessons.course_id and e.user_id = auth.uid())
);

-- Media
drop policy if exists "read media when linked lesson's course public" on media_assets;
create policy "read media when lesson course public or enrolled/owner"
on media_assets for select to authenticated
using (
  exists (
    select 1 from lesson_items li
    join lessons l on l.id = li.lesson_id
    join courses c on c.id = l.course_id
    where li.ref_id = media_assets.id
      and li.item_type in ('audio','file')
      and (c.is_public = true or c.owner_id = auth.uid()
           or exists (select 1 from enrollments e where e.course_id = c.id and e.user_id = auth.uid()))
  )
);

-- Exercises
drop policy if exists "read exercises when lesson's course public" on exercises;
create policy "read exercises when lesson course public or enrolled/owner"
on exercises for select to authenticated
using (
  exists (
    select 1 from lessons l
    join courses c on c.id = l.course_id
    where l.id = exercises.lesson_id
      and (c.is_public = true or c.owner_id = auth.uid()
           or exists (select 1 from enrollments e where e.course_id = c.id and e.user_id = auth.uid()))
  )
);

-- Transcripts
drop policy if exists "read transcripts when media's course public" on transcripts;
create policy "read transcripts when course public or enrolled/owner"
on transcripts for select to authenticated
using (
  exists (
    select 1 from media_assets m
    join lesson_items li on li.ref_id = m.id
    join lessons l on l.id = li.lesson_id
    join courses c on c.id = l.course_id
    where m.id = transcripts.media_id
      and (c.is_public = true or c.owner_id = auth.uid()
           or exists (select 1 from enrollments e where e.course_id = c.id and e.user_id = auth.uid()))
  )
);
