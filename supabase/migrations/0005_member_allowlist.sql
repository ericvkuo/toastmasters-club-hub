-- ============================================================================
-- 0005_member_allowlist.sql — members-only sign-in (roster = allowlist)
--
-- Adds people.email and rewrites the signup trigger so that when someone signs
-- in (magic-link OR Google), they only become a MEMBER if their email matches an
-- active roster person — and their profile auto-links to that person (headshot,
-- name, assignments). Anyone else gets role 'guest' (public pages only; the app
-- shows a "not on the member roster" notice). No club data is exposed to
-- non-members because RLS keys off profiles.role.
--
-- Run AFTER 0001-0004. Then load member emails (see the private
-- member_emails.local.sql the app generates, or the roster editor).
-- Applying this BEFORE members sign in avoids anyone being mislabeled 'guest'.
-- ============================================================================

alter table people add column if not exists email text;
create index if not exists people_email_idx on people (lower(email));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_person_id uuid;
  v_club_id   text;
begin
  -- Match the sign-in email to an active roster person (case-insensitive).
  select id, club_id into v_person_id, v_club_id
  from public.people
  where email is not null
    and lower(email) = lower(new.email)
    and is_active
  order by sort_order
  limit 1;

  insert into public.profiles (id, role, club_id, person_id)
  values (
    new.id,
    case when v_person_id is not null then 'member'::user_role else 'guest'::user_role end,
    v_club_id,
    v_person_id
  )
  on conflict (id) do update
    set role      = excluded.role,
        club_id   = coalesce(excluded.club_id, public.profiles.club_id),
        person_id = coalesce(excluded.person_id, public.profiles.person_id);

  return new;
end;
$$;
