-- Seed: one public demo course + lesson + media mapped to provided public URLs
insert into courses (id, title, description, owner_id, is_public)
values (gen_random_uuid(), 'Demo English Basics', 'Public demo course', '00000000-0000-0000-0000-000000000000', true)
on conflict do nothing;

with c as (select id from courses order by created_at asc limit 1)
insert into lessons (id, course_id, title, summary)
select gen_random_uuid(), c.id, 'Demo Lesson (Audio only)', 'Uses public audio URLs'
from c
on conflict do nothing;

with l as (select id from lessons order by created_at asc limit 1)
insert into media_assets (id, external_url, mime)
values
  (gen_random_uuid(), 'https://efczjgmtjchthxelhndm.supabase.co/storage/v1/object/public/English%20Audio/lesson%202%20.mp3', 'audio/mpeg'),
  (gen_random_uuid(), 'https://efczjgmtjchthxelhndm.supabase.co/storage/v1/object/public/English%20Audio/Vocaroo%201bY3EMrkh9Hw.mp3', 'audio/mpeg')
on conflict do nothing;

-- Link first media to lesson as audio item
with l as (select id from lessons order by created_at asc limit 1),
     m as (select id from media_assets order by created_at asc limit 1)
insert into lesson_items (id, lesson_id, item_type, ref_id, sort_order)
select gen_random_uuid(), l.id, 'audio', m.id, 0 from l, m
on conflict do nothing;

-- Exercises for the first lesson
with l as (select id from lessons order by created_at asc limit 1)
insert into exercises (id, lesson_id, type, prompt, payload)
select gen_random_uuid(), l.id, 'choice', 'What is the main topic of the conversation?', jsonb_build_object(
  'options', jsonb_build_array('Travel', 'Food', 'Work'),
  'correct', 'Travel'
) from l
on conflict do nothing;

with l as (select id from lessons order by created_at asc limit 1)
insert into exercises (id, lesson_id, type, prompt, payload)
select gen_random_uuid(), l.id, 'cloze', 'Summarize the key points in one or two sentences.', jsonb_build_object(
  'placeholder', 'Type your summary...'
) from l
on conflict do nothing;
