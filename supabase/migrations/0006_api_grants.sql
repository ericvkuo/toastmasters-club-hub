-- 0006_api_grants.sql
-- Expose the public schema to the PostgREST Data API roles (anon / authenticated).
--
-- WHY: Supabase's newer default no longer auto-grants table privileges to the
-- API roles — it assumes you add them alongside RLS. Our tables enable RLS
-- (0002) but had no explicit GRANTs, so a freshly-provisioned database
-- (`supabase db reset` locally, or a brand-new fork) returns
-- "permission denied for table" (SQLSTATE 42501) for anon/authenticated even
-- when an RLS policy would allow the row. Our production project predates that
-- default and had the grants implicitly, which hid the gap.
--
-- This migration makes the grant layer explicit and reproducible. RLS remains
-- the real authorization: these grants only let a role *reach* a table; the
-- policies in 0002 still decide which rows and commands are permitted.
--
-- Idempotent: re-granting an existing privilege is a no-op, so this is safe to
-- apply to the live production database as well.

grant usage on schema public to anon, authenticated;

-- Reads: anon (public pages) + authenticated. RLS restricts which rows return.
grant select on all tables in schema public to anon, authenticated;

-- Writes: authenticated only. The officer RLS policies gate the actual rows;
-- anon has no write policy, so anon writes are still rejected.
grant insert, update, delete on all tables in schema public to authenticated;

-- Sequences, for any serial/identity columns touched on insert.
grant usage, select on all sequences in schema public to anon, authenticated;

-- Apply the same defaults to tables/sequences created by later migrations,
-- so future schema changes don't reintroduce this gap.
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;
