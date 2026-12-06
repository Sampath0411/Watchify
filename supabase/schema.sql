-- Watchify schema. Run once in the Supabase SQL editor (Dashboard → SQL → New query).
-- Safe to re-run: every statement uses IF NOT EXISTS / CREATE OR REPLACE.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  name text not null default '',
  bio text not null default '' check (char_length(bio) <= 80),
  avatar_url text not null default '',
  is_private boolean not null default false,
  extended_timer boolean not null default false,
  timer_disabled boolean not null default false,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_movies (
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null,
  status text not null check (status in ('watchlist', 'watched')),
  verified_at timestamptz,
  is_favorite boolean not null default false,
  favorite_rank integer,
  updated_at timestamptz not null default now(),
  primary key (user_id, tmdb_id)
);

create table if not exists public.questions (
  id text primary key,
  tmdb_id integer not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  options jsonb not null,
  correct_index integer not null,
  report_count integer not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.question_reports (
  question_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (question_id, user_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null,
  question_ids text[] not null default '{}',
  score integer not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  challenger_id uuid references auth.users(id) on delete set null,
  tmdb_id integer not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists user_movies_user_idx on public.user_movies(user_id);
create index if not exists quiz_attempts_user_idx on public.quiz_attempts(user_id, created_at desc);
create index if not exists challenges_owner_idx on public.challenges(owner_id, created_at desc);
create index if not exists questions_tmdb_idx on public.questions(tmdb_id);

-- Create a profile row when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, name, avatar_url)
  values (
    new.id,
    regexp_replace(split_part(coalesce(new.email, 'movie'), '@', 1), '[^a-zA-Z0-9_]', '', 'g') || '_' || substr(new.id::text, 1, 4),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'movie'), '@', 1)),
    upper(left(coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'movie'), '@', 1)), 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_movies enable row level security;
alter table public.questions enable row level security;
alter table public.question_reports enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.challenges enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select using (true);

drop policy if exists "profiles self write" on public.profiles;
create policy "profiles self write" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "questions readable" on public.questions;
create policy "questions readable" on public.questions for select using (is_hidden = false or auth.uid() is not null);

drop policy if exists "reports self insert" on public.question_reports;
create policy "reports self insert" on public.question_reports for insert with check (auth.uid() = user_id);

drop policy if exists "reports self read" on public.question_reports;
create policy "reports self read" on public.question_reports for select using (auth.uid() = user_id);

drop policy if exists "reports self update" on public.question_reports;
create policy "reports self update" on public.question_reports for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "lists readable when public or own" on public.user_movies;
create policy "lists readable when public or own" on public.user_movies for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = user_movies.user_id and p.is_private = false)
  );

drop policy if exists "lists self write" on public.user_movies;
create policy "lists self write" on public.user_movies for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "attempts self" on public.quiz_attempts;
create policy "attempts self" on public.quiz_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "challenges readable" on public.challenges;
create policy "challenges readable" on public.challenges for select
  using (auth.uid() = owner_id or auth.uid() = challenger_id);

drop policy if exists "challenges insert own" on public.challenges;
create policy "challenges insert own" on public.challenges for insert with check (auth.uid() = challenger_id);

-- Google sign-in: enable provider in Dashboard → Authentication → Providers → Google.
-- Magic link: enable Email provider (it is on by default).
-- Add http://localhost:3000/auth/callback and your production URL to Authentication → URL Configuration → Redirect URLs.
