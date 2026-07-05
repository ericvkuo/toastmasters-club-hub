-- ============================================================================
-- 0002_rls.sql — Row Level Security policies (enforce roles in Postgres, §2)
--
-- Role model:
--   guest (anon / not-logged-in): read-only PUBLIC info only — club identity,
--     meetings (date/theme/question), officer team, members roster, time-control
--     rules, socials, upcoming events. NO agenda internals (program rows, role
--     assignments, speeches, featured block, awards, theme responses).
--   member (logged-in): everything a guest sees PLUS full agenda internals and
--     their own + others' theme responses; can submit their OWN theme response.
--     CANNOT edit agenda/assignments.
--   officer: full CRUD on all club-scoped data.
--
-- All policies are club-scoped where applicable, ready for multi-club later.
-- ============================================================================

-- ── Helper functions (SECURITY DEFINER to avoid RLS recursion on profiles) ───
create or replace function public.jwt_role()
returns user_role
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()),
    'guest'::user_role
  );
$$;

create or replace function public.is_officer()
returns boolean
language sql stable security definer set search_path = public as $$
  select public.jwt_role() = 'officer';
$$;

create or replace function public.is_member_or_officer()
returns boolean
language sql stable security definer set search_path = public as $$
  select public.jwt_role() in ('member', 'officer');
$$;

-- ── Enable RLS on every table ────────────────────────────────────────────────
alter table clubs              enable row level security;
alter table people             enable row level security;
alter table profiles           enable row level security;
alter table meetings           enable row level security;
alter table program_rows       enable row level security;
alter table role_assignments   enable row level security;
alter table pathway_projects   enable row level security;
alter table speeches           enable row level security;
alter table featured_block     enable row level security;
alter table awards             enable row level security;
alter table officer_team       enable row level security;
alter table time_control_rules enable row level security;
alter table theme_responses    enable row level security;
alter table links_socials      enable row level security;
alter table upcoming_events    enable row level security;

-- ── Convenience macro pattern ────────────────────────────────────────────────
-- For "public read + officer write" tables we create:
--   <t>_public_read  : SELECT to everyone (anon + authed)
--   <t>_officer_all  : ALL to officers
-- For agenda-internal tables, read is restricted to members/officers.

-- clubs ----------------------------------------------------------------------
drop policy if exists clubs_public_read on clubs;
create policy clubs_public_read on clubs for select using (true);
drop policy if exists clubs_officer_all on clubs;
create policy clubs_officer_all on clubs for all
  using (public.is_officer()) with check (public.is_officer());

-- people (PUBLIC roster) ------------------------------------------------------
drop policy if exists people_public_read on people;
create policy people_public_read on people for select using (true);
drop policy if exists people_officer_all on people;
create policy people_officer_all on people for all
  using (public.is_officer()) with check (public.is_officer());

-- profiles --------------------------------------------------------------------
-- Users read their own profile; officers read all. Users may NOT change their
-- own role (only officers can update profiles). Insert is via the signup trigger.
drop policy if exists profiles_self_read on profiles;
create policy profiles_self_read on profiles for select
  using (id = auth.uid() or public.is_officer());
drop policy if exists profiles_officer_write on profiles;
create policy profiles_officer_write on profiles for all
  using (public.is_officer()) with check (public.is_officer());

-- meetings (PUBLIC: guests see date/theme/question for the landing) ----------
drop policy if exists meetings_public_read on meetings;
create policy meetings_public_read on meetings for select using (true);
drop policy if exists meetings_officer_all on meetings;
create policy meetings_officer_all on meetings for all
  using (public.is_officer()) with check (public.is_officer());

-- program_rows (AGENDA INTERNAL: members+officers read) ----------------------
drop policy if exists program_rows_member_read on program_rows;
create policy program_rows_member_read on program_rows for select
  using (public.is_member_or_officer());
drop policy if exists program_rows_officer_all on program_rows;
create policy program_rows_officer_all on program_rows for all
  using (public.is_officer()) with check (public.is_officer());

-- role_assignments (AGENDA INTERNAL) -----------------------------------------
drop policy if exists role_assignments_member_read on role_assignments;
create policy role_assignments_member_read on role_assignments for select
  using (public.is_member_or_officer());
drop policy if exists role_assignments_officer_all on role_assignments;
create policy role_assignments_officer_all on role_assignments for all
  using (public.is_officer()) with check (public.is_officer());

-- speeches (AGENDA INTERNAL) --------------------------------------------------
drop policy if exists speeches_member_read on speeches;
create policy speeches_member_read on speeches for select
  using (public.is_member_or_officer());
drop policy if exists speeches_officer_all on speeches;
create policy speeches_officer_all on speeches for all
  using (public.is_officer()) with check (public.is_officer());

-- featured_block (AGENDA INTERNAL) -------------------------------------------
drop policy if exists featured_member_read on featured_block;
create policy featured_member_read on featured_block for select
  using (public.is_member_or_officer());
drop policy if exists featured_officer_all on featured_block;
create policy featured_officer_all on featured_block for all
  using (public.is_officer()) with check (public.is_officer());

-- awards (AGENDA INTERNAL) ----------------------------------------------------
drop policy if exists awards_member_read on awards;
create policy awards_member_read on awards for select
  using (public.is_member_or_officer());
drop policy if exists awards_officer_all on awards;
create policy awards_officer_all on awards for all
  using (public.is_officer()) with check (public.is_officer());

-- pathway_projects (reference data — public read, officer write) --------------
drop policy if exists pathway_public_read on pathway_projects;
create policy pathway_public_read on pathway_projects for select using (true);
drop policy if exists pathway_officer_all on pathway_projects;
create policy pathway_officer_all on pathway_projects for all
  using (public.is_officer()) with check (public.is_officer());

-- officer_team (PUBLIC: powers Officers page) --------------------------------
drop policy if exists officer_team_public_read on officer_team;
create policy officer_team_public_read on officer_team for select using (true);
drop policy if exists officer_team_officer_all on officer_team;
create policy officer_team_officer_all on officer_team for all
  using (public.is_officer()) with check (public.is_officer());

-- time_control_rules (PUBLIC) -------------------------------------------------
drop policy if exists time_control_public_read on time_control_rules;
create policy time_control_public_read on time_control_rules for select using (true);
drop policy if exists time_control_officer_all on time_control_rules;
create policy time_control_officer_all on time_control_rules for all
  using (public.is_officer()) with check (public.is_officer());

-- links_socials (PUBLIC) ------------------------------------------------------
drop policy if exists links_socials_public_read on links_socials;
create policy links_socials_public_read on links_socials for select using (true);
drop policy if exists links_socials_officer_all on links_socials;
create policy links_socials_officer_all on links_socials for all
  using (public.is_officer()) with check (public.is_officer());

-- upcoming_events (PUBLIC) ----------------------------------------------------
drop policy if exists upcoming_public_read on upcoming_events;
create policy upcoming_public_read on upcoming_events for select using (true);
drop policy if exists upcoming_officer_all on upcoming_events;
create policy upcoming_officer_all on upcoming_events for all
  using (public.is_officer()) with check (public.is_officer());

-- theme_responses ------------------------------------------------------------
-- Members+officers can read responses. A member may INSERT/UPDATE/DELETE only
-- their OWN response (author_id = auth.uid()). Officers manage all.
drop policy if exists theme_responses_member_read on theme_responses;
create policy theme_responses_member_read on theme_responses for select
  using (public.is_member_or_officer());

drop policy if exists theme_responses_own_insert on theme_responses;
create policy theme_responses_own_insert on theme_responses for insert
  with check (author_id = auth.uid() and public.is_member_or_officer());

drop policy if exists theme_responses_own_update on theme_responses;
create policy theme_responses_own_update on theme_responses for update
  using (author_id = auth.uid()) with check (author_id = auth.uid());

drop policy if exists theme_responses_own_delete on theme_responses;
create policy theme_responses_own_delete on theme_responses for delete
  using (author_id = auth.uid() or public.is_officer());

drop policy if exists theme_responses_officer_all on theme_responses;
create policy theme_responses_officer_all on theme_responses for all
  using (public.is_officer()) with check (public.is_officer());
