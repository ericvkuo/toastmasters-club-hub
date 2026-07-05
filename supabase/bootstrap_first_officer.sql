-- ============================================================================
-- bootstrap_first_officer.sql — promote the FIRST account to officer.
--
-- There is no officer yet to grant officer rights, so do it once by hand in the
-- Supabase SQL editor AFTER the person has signed up (so their auth user +
-- profile exist). Steps:
--
--   1. Sign up / sign in once in the app with the founding officer's email
--      (magic-link or Google). This creates auth.users + a 'member' profile.
--   2. Run the statement below with that email. It promotes them to 'officer'
--      and attaches them to the club.
--   3. From then on, that officer can promote others in the UI (or via SQL).
-- ============================================================================

update public.profiles p
set role = 'officer',
    club_id = 'china-5844-67'   -- <-- set to your config.clubId
from auth.users u
where u.id = p.id
  and u.email = 'REPLACE_WITH_FOUNDING_OFFICER_EMAIL@example.com';

-- Optional: link this officer to a roster person (so their headshot/name show).
-- update public.profiles set person_id = (
--   select id from public.people
--   where club_id = 'china-5844-67' and display_name_en = 'Emma Liu' limit 1
-- ) where id = (select id from auth.users where email = 'REPLACE_WITH_...');
