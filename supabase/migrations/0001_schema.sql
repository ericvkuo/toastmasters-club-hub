-- ============================================================================
-- 0001_schema.sql — Toastmasters Club Hub core schema
--
-- Design notes (per BUILD_BRIEF):
--   * FUTURE-PROOFING: every club-scoped table carries `club_id` from day one,
--     so the schema is ready to scope by club later. We are single-club today;
--     this does NOT make us multi-tenant now, it just doesn't preclude it.
--   * The role SET is config-driven (config/club.config.json), NOT a DB enum —
--     `role_assignments.role_key` is free text so other clubs define their own.
--   * `pathway_projects` is a STUB for a later phase; speeches reference it via
--     a nullable FK but use `pathway_text` free text for now.
--
-- Review this file BEFORE applying. Apply via the Supabase SQL editor or CLI.
-- ============================================================================

-- gen_random_uuid()
create extension if not exists "pgcrypto";

-- ── Enums ───────────────────────────────────────────────────────────────────
do $$ begin
  create type user_role as enum ('guest', 'member', 'officer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type meeting_status as enum ('scheduled', 'no_meeting', 'special');
exception when duplicate_object then null; end $$;

-- ── clubs ───────────────────────────────────────────────────────────────────
-- id is a human-readable slug (matches config.clubId), so config + DB line up.
create table if not exists clubs (
  id              text primary key,
  name_en         text not null,
  name_zh         text,
  club_no         text,
  founded_year    int,
  district        text,
  meeting_pattern text,
  meeting_time    text,
  venue_zh        text,
  venue_en        text,
  admission_text  text,
  email           text,
  logo_url        text,
  created_at      timestamptz not null default now()
);

-- ── people ──────────────────────────────────────────────────────────────────
-- Roster powering the Members page AND the pick-list officers assign roles from.
create table if not exists people (
  id              uuid primary key default gen_random_uuid(),
  club_id         text not null references clubs(id) on delete cascade,
  display_name_en text not null,
  display_name_zh text,
  headshot_url    text,
  bio             text,
  joined_date     date,
  is_active       boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now()
);
create index if not exists people_club_idx on people (club_id);

-- ── profiles ────────────────────────────────────────────────────────────────
-- One row per auth user. role gates everything in RLS.
create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  club_id    text references clubs(id) on delete set null,
  person_id  uuid references people(id) on delete set null,
  role       user_role not null default 'member',
  created_at timestamptz not null default now()
);
create index if not exists profiles_club_idx on profiles (club_id);

-- ── meetings ────────────────────────────────────────────────────────────────
create table if not exists meetings (
  id              uuid primary key default gen_random_uuid(),
  club_id         text not null references clubs(id) on delete cascade,
  meeting_no      int not null,
  date            date not null,
  theme           text,
  question        text,
  notes           text,
  status          meeting_status not null default 'scheduled',
  attend_members  int,
  attend_guests   int,
  created_at      timestamptz not null default now()
);
create index if not exists meetings_club_date_idx on meetings (club_id, date);

-- ── program_rows ─────────────────────────────────────────────────────────────
-- The flexible agenda spine: an ordered, variable-length list per meeting.
-- row_type is free text validated against config.programRowTypes in the UI.
create table if not exists program_rows (
  id            uuid primary key default gen_random_uuid(),
  meeting_id    uuid not null references meetings(id) on delete cascade,
  sort_order    int not null default 0,
  time          text,
  minutes       text,
  row_type      text not null default 'custom',
  program_label text not null,
  highlight     boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists program_rows_meeting_idx on program_rows (meeting_id, sort_order);

-- ── role_assignments ─────────────────────────────────────────────────────────
-- Either tied to a program row, or to the meeting for non-row roles.
-- person_id (roster) OR person_name (free text for guests/visitors).
-- role_key is config-driven free text, NOT an enum.
create table if not exists role_assignments (
  id             uuid primary key default gen_random_uuid(),
  club_id        text not null references clubs(id) on delete cascade,
  meeting_id     uuid not null references meetings(id) on delete cascade,
  program_row_id uuid references program_rows(id) on delete cascade,
  role_key       text not null,
  person_id      uuid references people(id) on delete set null,
  person_name    text,
  notes          text,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);
create index if not exists role_assignments_meeting_idx on role_assignments (meeting_id);
create index if not exists role_assignments_row_idx on role_assignments (program_row_id);

-- ── pathway_projects (STUB — future phase) ───────────────────────────────────
create table if not exists pathway_projects (
  id               uuid primary key default gen_random_uuid(),
  path_name        text,
  level            int,
  project_name     text,
  speech_purpose   text,
  evaluation_focus text
);

-- ── speeches ─────────────────────────────────────────────────────────────────
create table if not exists speeches (
  id                 uuid primary key default gen_random_uuid(),
  program_row_id     uuid not null references program_rows(id) on delete cascade,
  slot               int not null default 1,
  person_id          uuid references people(id) on delete set null,
  speaker_name       text,
  title              text,
  pathway_project_id uuid references pathway_projects(id) on delete set null,
  pathway_text       text,
  time_range         text,
  is_open            boolean not null default false,
  created_at         timestamptz not null default now()
);
create index if not exists speeches_row_idx on speeches (program_row_id, slot);

-- ── featured_block ───────────────────────────────────────────────────────────
create table if not exists featured_block (
  id          uuid primary key default gen_random_uuid(),
  meeting_id  uuid not null references meetings(id) on delete cascade,
  title       text not null,
  person_name text,
  credentials text[],
  description text
);
create index if not exists featured_meeting_idx on featured_block (meeting_id);

-- ── awards ───────────────────────────────────────────────────────────────────
create table if not exists awards (
  id                  uuid primary key default gen_random_uuid(),
  meeting_id          uuid not null references meetings(id) on delete cascade,
  best_speaker        text,
  best_evaluator      text,
  best_topics_speaker text,
  best_session_master text,
  recap_heading       text
);
create index if not exists awards_meeting_idx on awards (meeting_id);

-- ── officer_team ─────────────────────────────────────────────────────────────
create table if not exists officer_team (
  id               uuid primary key default gen_random_uuid(),
  club_id          text not null references clubs(id) on delete cascade,
  role_label       text not null,
  role_key         text,
  lead_person_id   uuid references people(id) on delete set null,
  lead_name        text,
  deputy_person_id uuid references people(id) on delete set null,
  deputy_name      text,
  sort_order       int not null default 0
);
create index if not exists officer_team_club_idx on officer_team (club_id, sort_order);

-- ── time_control_rules ───────────────────────────────────────────────────────
create table if not exists time_control_rules (
  id          uuid primary key default gen_random_uuid(),
  club_id     text not null references clubs(id) on delete cascade,
  category    text not null,
  category_zh text,
  max_minutes text,
  green       text,
  yellow      text,
  red         text,
  bell        text,
  note        text,
  sort_order  int not null default 0
);
create index if not exists time_control_club_idx on time_control_rules (club_id, sort_order);

-- ── theme_responses ──────────────────────────────────────────────────────────
create table if not exists theme_responses (
  id            uuid primary key default gen_random_uuid(),
  club_id       text not null references clubs(id) on delete cascade,
  meeting_id    uuid not null references meetings(id) on delete cascade,
  person_id     uuid references people(id) on delete set null,
  author_id     uuid not null references auth.users(id) on delete cascade,
  response_text text not null,
  created_at    timestamptz not null default now()
);
create index if not exists theme_responses_meeting_idx on theme_responses (meeting_id);

-- ── links_socials ────────────────────────────────────────────────────────────
create table if not exists links_socials (
  id           uuid primary key default gen_random_uuid(),
  club_id      text not null references clubs(id) on delete cascade,
  kind         text not null,
  label        text,
  url          text,
  qr_image_url text,
  sort_order   int not null default 0
);
create index if not exists links_socials_club_idx on links_socials (club_id, sort_order);

-- ── upcoming_events ──────────────────────────────────────────────────────────
create table if not exists upcoming_events (
  id      uuid primary key default gen_random_uuid(),
  club_id text not null references clubs(id) on delete cascade,
  date    date not null,
  label   text not null
);
create index if not exists upcoming_events_club_idx on upcoming_events (club_id, date);

-- ── New-user trigger: auto-create a profile on signup ────────────────────────
-- New accounts default to 'member'. Promote the first officer manually (see
-- supabase/bootstrap_first_officer.sql). club_id is left null and set by an
-- officer or a single-club default; for a single-club deploy you can hardcode
-- it here.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
