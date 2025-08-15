create extension if not exists pgcrypto;
create table if not exists profiles (
  user_id uuid primary key,
  display_name text,
  role text default 'student',
  created_at timestamptz default now()
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  owner_id uuid not null,
  is_public boolean default true,
  created_at timestamptz default now()
);

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  summary text,
  created_at timestamptz default now()
);

create table if not exists media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text,
  path text,
  mime text,
  duration_sec int,
  external_url text,
  created_at timestamptz default now()
);

create table if not exists lesson_items (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references lessons(id) on delete cascade,
  item_type text check (item_type in ('audio','file','exercise')) not null,
  ref_id uuid not null,
  sort_order int default 0
);

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references lessons(id) on delete cascade,
  type text not null,
  prompt text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid references exercises(id) on delete cascade,
  user_id uuid not null,
  answer jsonb not null,
  score numeric,
  graded_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists progress (
  lesson_id uuid not null references lessons(id) on delete cascade,
  user_id uuid not null,
  position_sec int default 0,
  completed_at timestamptz,
  primary key (lesson_id, user_id)
);

-- RLS
alter table profiles enable row level security;
alter table progress enable row level security;
alter table submissions enable row level security;

create policy "read own progress" on progress for select to authenticated using (user_id = auth.uid());
create policy "upsert own progress (insert)" on progress for insert to authenticated with check (user_id = auth.uid());
create policy "upsert own progress (update)" on progress for update to authenticated using (user_id = auth.uid());

create policy "insert own submissions" on submissions for insert to authenticated with check (user_id = auth.uid());
create policy "read own submissions" on submissions for select to authenticated using (user_id = auth.uid());
