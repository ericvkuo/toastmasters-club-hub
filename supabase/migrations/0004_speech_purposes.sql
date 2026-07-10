-- ============================================================================
-- 0004_speech_purposes.sql — prepared-speech purposes + evaluator
--
-- Adds the fields the agenda's "The ENGAGING Present" section needs: each
-- prepared speech carries a speech purpose plus its evaluator (roster person OR
-- free-text guest) and the evaluator's purpose. Additive + idempotent; safe to
-- run on a project that already has 0001-0003 applied.
--
-- Run this in the Supabase SQL editor AFTER 0001/0002/0003 and BEFORE seed.sql.
-- ============================================================================

alter table speeches add column if not exists speech_purpose      text;
alter table speeches add column if not exists evaluator_person_id uuid references people(id) on delete set null;
alter table speeches add column if not exists evaluator_name      text;
alter table speeches add column if not exists evaluator_purpose   text;

-- (No new RLS needed: the existing speeches policies cover these columns.)
