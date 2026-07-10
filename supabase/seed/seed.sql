-- ============================================================================
-- seed.sql — CHINA Toastmasters real data (meeting #1545 + #1546).
-- Mirrors src/data/seed.ts (the local preview fixture). Safe to run once on a
-- fresh database AFTER 0001/0002/0003 migrations. Idempotent on the club row;
-- re-running will duplicate meetings, so only seed once (or truncate first).
-- ============================================================================

do $$
declare
  v_club text := 'china-5844-67';
  m_cur  uuid;
  m_next uuid;
begin
  -- ── club ──
  insert into clubs (id, name_en, name_zh, club_no, founded_year, district,
                     meeting_pattern, meeting_time, venue_zh, venue_en,
                     admission_text, email, logo_url)
  values (
    v_club,
    'CHINA Toastmasters Club, Taiwan (R.O.C.)',
    '中華英語國際演講會',
    '5844-67', 1985, '67',
    'Every 2nd & 4th Thursday, 18:45-21:15', '18:45-21:15',
    '台北市基隆路一段 333號27樓 2703室（國貿大樓 資誠會計師事務所）',
    'Room 2703, 27F, No.333, Sec.1, Keelung Rd, Taipei (International Trade Building)',
    'NT$100 for guest, NT$50 for student, free for member',
    'CHINA@toastmasters.org.tw',
    '/assets/toastmasters-logo.svg'
  )
  on conflict (id) do nothing;

  -- ── people (28 paid members from Club-Membership20260710.csv; alphabetical) ──
  -- Chinese names not tracked yet (null); joined_date = "Member of Club Since".
  insert into people (club_id, display_name_en, sort_order, joined_date) values
    (v_club, 'Alex Wang', 1, date '2025-04-01'),
    (v_club, 'Alice Chin', 2, date '2025-03-01'),
    (v_club, 'Cindy Tsai', 3, date '2025-04-01'),
    (v_club, 'Debby Ho', 4, date '2014-10-01'),
    (v_club, 'Emma Liu', 5, date '2017-04-01'),
    (v_club, 'Eric Kuo', 6, date '2024-05-01'),
    (v_club, 'Gary Tseng', 7, date '2025-06-01'),
    (v_club, 'James Lee', 8, date '2022-05-01'),
    (v_club, 'Jerry Hsu', 9, date '2015-07-01'),
    (v_club, 'Joe Lin', 10, date '2023-12-01'),
    (v_club, 'John Wen', 11, date '2004-10-01'),
    (v_club, 'Jude Wei', 12, date '2021-10-01'),
    (v_club, 'Judy Hsu', 13, date '2026-02-01'),
    (v_club, 'Karida Chen', 14, date '2026-06-01'),
    (v_club, 'Kevin Chen', 15, date '2023-09-01'),
    (v_club, 'Maria Chen', 16, date '2014-06-01'),
    (v_club, 'Mike Yang', 17, date '1994-08-01'),
    (v_club, 'Monica Chiang', 18, date '1999-04-01'),
    (v_club, 'Patsy Wu', 19, date '2021-06-01'),
    (v_club, 'Po-Hsin Huang', 20, date '2025-02-01'),
    (v_club, 'Sabrina Ke', 21, date '2025-06-01'),
    (v_club, 'Sabrina Lin', 22, date '2025-10-01'),
    (v_club, 'Sterling Hsiao', 23, date '2005-10-01'),
    (v_club, 'Tony Chen', 24, date '2021-05-01'),
    (v_club, 'Trini Hai Hwa Ding', 25, date '1995-08-01'),
    (v_club, 'Winnie Lai', 26, date '2025-08-01'),
    (v_club, 'Yuri Chen', 27, date '2023-07-01'),
    (v_club, 'Yun-Ling Wang', 28, date '2018-06-01')
  on conflict do nothing;

  -- ── meetings (1552 = first meeting of the 2026-2027 term; 1553 = next) ──
  insert into meetings (club_id, meeting_no, date, theme, question, status, attend_members, attend_guests)
  values (v_club, 1552, date '2026-07-09', 'Fresh Start',
          'What is one thing you like to achieve in this new Toastmasters year?',
          'scheduled', 12, 5)
  returning id into m_cur;

  insert into meetings (club_id, meeting_no, date, theme, question, status)
  values (v_club, 1553, date '2026-07-23', null, null, 'scheduled')
  returning id into m_next;

  -- ── program spine (shared by both meetings; cur/nxt = side-by-side columns) ──
  create temp table _spine (
    idx int, t text, mins text, rtype text, label text, hl boolean, cur text, nxt text
  ) on commit drop;

  insert into _spine values
    (0,'6:45','15','opening','Registration and Reception',false,'Judy Hsu',''),
    (1,'7:03','2','opening','Calling the meeting to order',false,'Sabrina Lin, SAA','Sabrina Lin, SAA'),
    (2,'7:05','3','opening','Words of welcome, guests introduction',false,'Eric Kuo, President','Eric Kuo, President'),
    (3,'7:09','3','opening','Toastmaster of the Evening',false,'Cindy Tsai',''),
    (4,'7:13','1','opening','Timer',false,'Alice Chin',''),
    (5,'7:15','1','opening','Ah Counter & Boardwriter',false,'Karida Chen',''),
    (6,'7:17','1','opening','Vote Counter',false,'Jude Wei',''),
    (7,'7:19','2','opening','Word of the Day',false,'Winnie Lai',''),
    (8,'7:22','1','prepared_speech','Manual Speech',true,'Cindy Tsai',''),
    (9,'7:24','5-7','prepared_speech','EH L3P2: The Future Belongs to Learners',false,'Joe Lin','Andrew Chen'),
    (10,'7:32','5-7','prepared_speech','DL L4P1: Build Yourself Before You Build Your Career',false,'Tony Chen','John Wen'),
    (11,'7:40','5-7','prepared_speech','PM L3P3: My Love Story',false,'Wilson Huang (KPMG)',''),
    (12,'7:48','5-7','prepared_speech','PM L1P2: The Advanced Pathway',false,'Emma Liu',''),
    (13,'7:56','1','opening','1st Timer and Ah Counter''s Report',false,'Alice Chin & Karida Chen',''),
    (14,'7:58','10','break','Group Photo & Intermission',true,'Club Officers',''),
    (15,'8:08','1','opening','Toastmaster of the Evening',false,'Cindy Tsai',''),
    (16,'8:10','15','table_topics','Table Topics Session',false,'Sabrina Lin',''),
    (17,'8:26','1','evaluation','General Evaluation',true,'Monica Chiang',''),
    (18,'8:28','2-3','evaluation','EH L3P2: Inspire your audience',false,'Sterling Hsiao',''),
    (19,'8:32','2-3','evaluation','DL L4P1: Manage Changes',false,'Andrew Chen',''),
    (20,'8:36','2-3','evaluation','PM L3P3: Inspire your audience',false,'Trini Ding',''),
    (21,'8:40','2-3','evaluation','PM L1P2: Writing a speech with purpose',false,'Mike Yang',''),
    (22,'8:44','1','opening','2nd Timer and Ah Counter''s Report',false,'Alice Chin & Karida Chen',''),
    (23,'8:46','5','quiz','Quiz Session',false,'John Wen',''),
    (24,'8:52','3-5','evaluation','Language Evaluation',false,'Winnie Lai',''),
    (25,'8:58','3-5','evaluation','General Evaluation',false,'Monica Chiang',''),
    (26,'9:04','1','opening','Vote for the Best',false,'Eric Kuo',''),
    (27,'9:06','5','opening','TME (Feedback from the guests)',false,'Cindy Tsai',''),
    (28,'9:12','3','opening','Awards, Announcements',false,'Eric Kuo, President',''),
    (29,'9:15','','opening','Meeting Adjournment',false,'Eric Kuo, President','');

  -- program rows for both meetings
  insert into program_rows (meeting_id, sort_order, time, minutes, row_type, program_label, highlight)
  select m_cur, idx, t, mins, rtype, label, hl from _spine;
  insert into program_rows (meeting_id, sort_order, time, minutes, row_type, program_label, highlight)
  select m_next, idx, t, mins, rtype, label, hl from _spine;

  -- assignments (free text, matching the agenda)
  insert into role_assignments (club_id, meeting_id, program_row_id, role_key, person_name)
  select v_club, m_cur, pr.id, 'rowAssignee', s.cur
  from _spine s
  join program_rows pr on pr.meeting_id = m_cur and pr.sort_order = s.idx
  where s.cur <> '';

  insert into role_assignments (club_id, meeting_id, program_row_id, role_key, person_name)
  select v_club, m_next, pr.id, 'rowAssignee', s.nxt
  from _spine s
  join program_rows pr on pr.meeting_id = m_next and pr.sort_order = s.idx
  where s.nxt <> '';

  -- prepared speeches — CURRENT meeting ("The ENGAGING Present": speaker,
  -- speech purpose, evaluator, evaluator purpose). Members linked by name;
  -- guests kept as free text (person_id null). Attached to rows idx 9-12.
  insert into speeches (program_row_id, slot, person_id, speaker_name, pathway_text, title, time_range, is_open, speech_purpose, evaluator_name, evaluator_purpose)
  select pr.id, 1, (select id from people where club_id=v_club and display_name_en='Joe Lin'), 'Joe Lin', 'EH L3P2', 'The Future Belongs to Learners', '5-7', false,
    'The purpose of this project is to practice writing and delivering a speech that inspires others.',
    'Sterling Hsiao', 'Evaluate how well the speaker inspires and connects with the audience.'
  from program_rows pr where pr.meeting_id = m_cur and pr.sort_order = 9;

  insert into speeches (program_row_id, slot, person_id, speaker_name, pathway_text, title, time_range, is_open, speech_purpose, evaluator_name, evaluator_purpose)
  select pr.id, 2, (select id from people where club_id=v_club and display_name_en='Tony Chen'), 'Tony Chen', 'DL L4P1', 'Build Yourself Before You Build Your Career', '5-7', false,
    'The purpose of this project is to practice developing a change management plan.',
    'Andrew Chen', 'Evaluate how clearly the speaker presents a change management approach.'
  from program_rows pr where pr.meeting_id = m_cur and pr.sort_order = 10;

  -- guest speaker — free text (not a club member)
  insert into speeches (program_row_id, slot, speaker_name, pathway_text, title, time_range, is_open, speech_purpose, evaluator_name, evaluator_purpose)
  select pr.id, 3, 'Wilson Huang (KPMG)', 'PM L3P3', 'My Love Story', '5-7', false,
    'The purpose of this project is for the member to practice writing and delivering a speech that inspires others.',
    'Trini Ding', 'Evaluate how effectively the speaker inspires the audience.'
  from program_rows pr where pr.meeting_id = m_cur and pr.sort_order = 11;

  insert into speeches (program_row_id, slot, person_id, speaker_name, pathway_text, title, time_range, is_open, speech_purpose, evaluator_name, evaluator_purpose)
  select pr.id, 4, (select id from people where club_id=v_club and display_name_en='Emma Liu'), 'Emma Liu', 'PM L1P2', 'The Advanced Pathway', '5-7', false,
    'The purpose of this project is for the member to learn or view basic methods for writing a speech with defined purpose and to present a well-organized speech on any topic.',
    'Mike Yang', 'Evaluate the structure and clarity of a well-organized speech.'
  from program_rows pr where pr.meeting_id = m_cur and pr.sort_order = 12;

  -- prepared speeches — NEXT meeting ("The PROMISING Future" teaser, row idx 9)
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 1, 'John Wen', false from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 9;
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 2, null, true from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 9;
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 3, null, true from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 9;

  -- (No standalone featured_block for #1552 — the ENGAGING Present speeches cover page 2.)

  -- awards / recap (page 2)
  insert into awards (meeting_id, best_speaker, best_evaluator, best_topics_speaker, best_session_master, recap_heading)
  values (m_cur, 'All', 'All', 'Emma Liu', 'Allison Huang',
          'The Milestones & Memories Before, 2026/6/25');

  -- officer team 2026 (from CSV "Current Position"; linked to roster people by name)
  insert into officer_team (club_id, role_label, role_key, lead_person_id, lead_name, deputy_person_id, deputy_name, sort_order)
  values
    (v_club,'President','president', (select id from people where club_id=v_club and display_name_en='Eric Kuo'),'Eric Kuo', null,'',1),
    (v_club,'Vice President Education','vpe',(select id from people where club_id=v_club and display_name_en='Emma Liu'),'Emma Liu',(select id from people where club_id=v_club and display_name_en='Judy Hsu'),'Judy Hsu',2),
    (v_club,'Vice President Membership','vpm',(select id from people where club_id=v_club and display_name_en='Winnie Lai'),'Winnie Lai',(select id from people where club_id=v_club and display_name_en='Sabrina Ke'),'Sabrina Ke',3),
    (v_club,'Vice President Relations','vpr',(select id from people where club_id=v_club and display_name_en='Cindy Tsai'),'Cindy Tsai', null,'',4),
    (v_club,'Secretary','secretary',(select id from people where club_id=v_club and display_name_en='John Wen'),'John Wen', null,'',5),
    (v_club,'Treasurer','treasurer',(select id from people where club_id=v_club and display_name_en='Tony Chen'),'Tony Chen', null,'',6),
    (v_club,'Sergeant at Arms','saa',(select id from people where club_id=v_club and display_name_en='Sabrina Lin'),'Sabrina Lin',(select id from people where club_id=v_club and display_name_en='Joe Lin'),'Joe Lin',7);

  -- time control rules (matches config.timeControlDefaults)
  insert into time_control_rules (club_id, category, category_zh, max_minutes, green, yellow, red, bell, note, sort_order) values
    (v_club,'Table Topics','即席演講','Up to 2 minutes','1:00','1:30','2:00','2:30',null,0),
    (v_club,'Prepared Speech','預備演講','Usually up to 7 minutes, refer to speech manuals','5:00','6:00','7:00','7:30','For 6-minute talk: 4=Green, 5=Yellow, 6=Red, 6:30 Bell',1),
    (v_club,'Individual Evaluations','個別評估','Up to 3 minutes','2:00','2:30','3:00','3:30',null,2),
    (v_club,'General/Language Evaluator Report','總評估／用語評估','Up to 5 minutes','3:00','4:00','5:00','5:30',null,3);

  -- socials
  insert into links_socials (club_id, kind, label, url, sort_order) values
    (v_club,'evoting','E-Voting',null,1),
    (v_club,'membership','Membership Registration',null,2),
    (v_club,'email','CHINA@toastmasters.org.tw','mailto:CHINA@toastmasters.org.tw',3),
    (v_club,'fb','Facebook',null,4),
    (v_club,'line','LINE',null,5),
    (v_club,'ig','Instagram',null,6);

  -- upcoming events
  insert into upcoming_events (club_id, date, label) values
    (v_club, date '2027-05-15', '2027/05/15-16 Annual Conference'),
    (v_club, date '2027-08-02', '2027/08/02 1st Club Officer Training');
end $$;
