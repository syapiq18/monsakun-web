-- Jalankan seluruh SQL ini di Supabase Dashboard > SQL Editor.
-- Satu baris baru dibuat setiap kali siswa mengisi form dan memulai sesi.
create table if not exists public.student_sessions (
  id uuid primary key,
  full_name text not null check (char_length(trim(full_name)) between 1 and 100),
  nickname text not null check (char_length(trim(nickname)) between 1 and 40),
  grade smallint not null check (grade in (4, 5, 6)),
  school text not null check (char_length(trim(school)) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.game_results (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.student_sessions(id) on delete cascade,
  level_no smallint not null check (level_no between 1 and 3),
  question_no smallint not null check (question_no between 1 and 10),
  selected_cards jsonb not null default '[]'::jsonb,
  is_correct boolean not null,
  score integer not null default 0 check (score >= 0),
  created_at timestamptz not null default now()
);

create index if not exists game_results_session_id_idx on public.game_results(session_id);
create index if not exists student_sessions_created_at_idx on public.student_sessions(created_at desc);

alter table public.student_sessions enable row level security;
alter table public.game_results enable row level security;

drop policy if exists "Public can create student sessions" on public.student_sessions;
create policy "Public can create student sessions"
  on public.student_sessions for insert to anon, authenticated with check (true);

drop policy if exists "Public can add game results" on public.game_results;
create policy "Public can add game results"
  on public.game_results for insert to anon, authenticated with check (true);

grant insert on table public.student_sessions to anon, authenticated;
grant insert on table public.game_results to anon, authenticated;
