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

  -- ── people ──
  insert into people (club_id, display_name_en, display_name_zh, sort_order, bio) values
    (v_club, 'Emma Liu', '劉', 1, 'Club President 2025–2026.'),
    (v_club, 'Eric Kuo', '郭', 2, 'VP Education.'),
    (v_club, 'Winnie Lai', '賴', 3, null),
    (v_club, 'Joe Lin', '林', 4, 'VP Membership.'),
    (v_club, 'Tony Chen', '陳', 5, null),
    (v_club, 'Trini Ding', '丁', 6, null),
    (v_club, 'Alice Chin', '金', 7, null),
    (v_club, 'Cindy Tsai', '蔡', 8, null),
    (v_club, 'Yun-ling Wang', '王韻伶', 9, null),
    (v_club, 'Alex Wang', '王', 10, null),
    (v_club, 'Monica Chiang', '江', 11, null),
    (v_club, 'John Wen', '溫', 12, null),
    (v_club, 'Andrew Chen', '陳', 13, null),
    (v_club, 'Sabrina Lin', '林', 14, null),
    (v_club, 'Mike Yang', '楊', 15, null),
    (v_club, 'Debby Ho', '何', 16, null),
    (v_club, 'Judy Hsu', '許', 17, null),
    (v_club, 'Patsy Wu', '吳', 18, null),
    (v_club, 'Jonathan Jou', '周', 19, null)
  on conflict do nothing;

  -- ── meetings ──
  insert into meetings (club_id, meeting_no, date, theme, question, status, attend_members, attend_guests)
  values (v_club, 1545, date '2026-03-26', 'Think on Your Feet',
          'What''s a moment in your life when you had to think on your feet, and how did it turn out?',
          'scheduled', 12, 2)
  returning id into m_cur;

  insert into meetings (club_id, meeting_no, date, theme, question, status)
  values (v_club, 1546, date '2026-04-09', null, null, 'scheduled')
  returning id into m_next;

  -- ── program spine (shared by both meetings; cur/nxt = side-by-side columns) ──
  create temp table _spine (
    idx int, t text, mins text, rtype text, label text, hl boolean, cur text, nxt text
  ) on commit drop;

  insert into _spine values
    (0,'6:45','15','opening','Registration and Reception',false,'Alice Chin','Cindy Tsai'),
    (1,'7:03','2','opening','Calling the meeting to order',false,'Monica Chiang, SAA','Monica Chiang, SAA'),
    (2,'7:05','3','opening','Words of welcome, guests introduction',false,'Emma Liu, President','Emma Liu, President'),
    (3,'7:09','3','opening','Toastmaster of the Evening',false,'Monica Chiang','Debby Ho'),
    (4,'7:13','1','opening','Timer',false,'Cindy Tsai','Judy Hsu'),
    (5,'7:15','1','opening','Ah Counter & Boardwriter',false,'Sabrina Lin',''),
    (6,'7:17','1','opening','Vote Counter',false,'Andrew Chen',''),
    (7,'7:19','1','prepared_speech','Manual Speech',true,'Monica Chiang',''),
    (8,'7:21','40','table_topics','Table Topics Workshop',false,'Jonathan Jou','Joe Lin, Andrew Chen'),
    (9,'8:02','15','break','Birthday Celebration & Group Photo & Intermission',true,'Club Officers',''),
    (10,'8:18','1','opening','Toastmaster of the Evening',false,'Monica Chiang',''),
    (11,'8:20','15','table_topics','Table Topics Session',false,'Eric Kuo',''),
    (12,'8:36','10','evaluation','Evaluation for Table Topics Session',false,'Jonathan Jou',''),
    (13,'8:47','1','evaluation','General Evaluation',true,'Mike Yang','Patsy Wu'),
    (14,'8:49','1','opening','Timer and Ah Counter''s Report',false,'Cindy Tsai & Sabrina Lin',''),
    (15,'8:51','3-5','quiz','Quiz Session',false,'Joe Lin',''),
    (16,'8:57','3-5','evaluation','General Evaluation',false,'Mike Yang',''),
    (17,'9:03','1','opening','Vote for the Best',false,'Andrew Chen',''),
    (18,'9:05','5','opening','TME (Feedback from the guests)',false,'Monica Chiang',''),
    (19,'9:11','3','opening','Awards, Announcements',false,'Emma Liu, President',''),
    (20,'9:15','','opening','Meeting Adjournment',false,'Emma Liu, President','');

  -- program rows for both meetings
  insert into program_rows (meeting_id, sort_order, time, minutes, row_type, program_label, highlight)
  select m_cur, idx, t, mins, rtype, label, hl from _spine;
  insert into program_rows (meeting_id, sort_order, time, minutes, row_type, program_label, highlight)
  select m_next, idx, t, mins, rtype, label, hl from _spine;

  -- assignments (free text, matching the PDF)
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

  -- prepared speeches (page 2, "The PROMISING Future" → next meeting, row idx 7)
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 1, 'Joe Lin', false from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 7;
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 2, 'Andrew Chen', false from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 7;
  insert into speeches (program_row_id, slot, speaker_name, is_open)
  select pr.id, 3, null, true from program_rows pr where pr.meeting_id = m_next and pr.sort_order = 7;

  -- featured + awards (page 2, on current meeting)
  insert into featured_block (meeting_id, title, person_name, credentials, description)
  values (
    m_cur,
    'The ENGAGING Present|Speaker Jonathan Jou',
    'Jonathan Jou',
    array[
      '2024-2026 Prestige Toastmasters President',
      '2024-2025 District 67 International Speech Contest 2nd place',
      '2021-2022 Area Director M2'
    ],
    E'Event features\nJonathan will give immediate feedback and suggestions to all the Table topics speakers at the end of the Table Topic Session. Don''t miss this golden opportunity to sharpen your table topics skills! Bring your friends here to learn in a supportive atmosphere!'
  );

  insert into awards (meeting_id, best_speaker, best_evaluator, best_topics_speaker, best_session_master, recap_heading)
  values (m_cur, 'Kirs Jou (GTD)', 'Emma Liu', 'All', 'Cindy Tsai',
          'The It''s a Marathon, Not a Sprint Before, 2026/3/12');

  -- officer team (linked to roster people by name)
  insert into officer_team (club_id, role_label, role_key, lead_person_id, lead_name, deputy_person_id, deputy_name, sort_order)
  values
    (v_club,'President','president', (select id from people where club_id=v_club and display_name_en='Emma Liu'),'Emma Liu', null,'',1),
    (v_club,'Vice President Education','vpe',(select id from people where club_id=v_club and display_name_en='Eric Kuo'),'Eric Kuo',(select id from people where club_id=v_club and display_name_en='Winnie Lai'),'Winnie Lai',2),
    (v_club,'Vice President Membership','vpm',(select id from people where club_id=v_club and display_name_en='Joe Lin'),'Joe Lin', null,'',3),
    (v_club,'Vice President Relations','vpr',(select id from people where club_id=v_club and display_name_en='Tony Chen'),'Tony Chen',(select id from people where club_id=v_club and display_name_en='Trini Ding'),'Trini Ding',4),
    (v_club,'Secretary','secretary',(select id from people where club_id=v_club and display_name_en='Alice Chin'),'Alice Chin',(select id from people where club_id=v_club and display_name_en='Cindy Tsai'),'Cindy Tsai',5),
    (v_club,'Treasurer','treasurer',(select id from people where club_id=v_club and display_name_en='Yun-ling Wang'),'Yun-ling Wang',(select id from people where club_id=v_club and display_name_en='Alex Wang'),'Alex Wang',6),
    (v_club,'Seg-at-Arms','saa',(select id from people where club_id=v_club and display_name_en='Monica Chiang'),'Monica Chiang',(select id from people where club_id=v_club and display_name_en='John Wen'),'John Wen',7);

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
    (v_club, date '2026-04-25', '2026/04/25-26 Annual Conference');
end $$;
