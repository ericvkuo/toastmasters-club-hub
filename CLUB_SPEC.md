# CHINA Toastmasters Club — captured spec (from real agenda PDF + assignments sheet)

## Club identity (→ club.config.json defaults)
- Name (EN): CHINA Toastmasters Club, Taiwan (R.O.C.)
- Name (ZH): 中華英語國際演講會
- Club No.: 5844-67
- Founded: 1985 ("Since 1985")
- District: 67
- Meeting cadence: Every 2nd & 4th Thursday (CONFIRMED). Time 18:45–21:15, Taipei venue.
- Time: 18:45–21:15
- Venue (ZH): 台北市基隆路一段 333號27樓 2703室（國貿大樓 資誠會計師事務所）
- Admission: NT$100 guest, NT$50 student, free for member
- Email: CHINA@toastmasters.org.tw
- Meeting numbering: sequential, currently ~1545–1551
- Branding colors (from PDF): TM red #A6093D-ish + TM blue #004165-ish header table fill; blue highlight rows; black text on white. Logo = official Toastmasters International logo "WHERE LEADERS ARE MADE".

## Agenda = TWO pages, A4, print-critical
### Page 1: program
- Header: theme (large), club ZH+EN names, TM logo, club no., since 1985
- Info bar: meeting time pattern, venue, admission, Meeting No., Date (Y/M/D), Theme, Question
- Program table columns: Time | min. | Program | <current meeting assignees> | <next meeting assignees>
  (shows current + next meeting side by side)
- Some program rows visually highlighted (blue): e.g. Manual Speech, Birthday/Group Photo/Intermission, General Evaluation
- Footer: E-Voting QR, Membership Registration QR, "Join Us NOW!"

### Page 2: back matter
- Last meeting recap: Best Speaker, Best Evaluator, Best Topics Speaker; Attend Members / Attend Guests counts
- Featured guest/speaker bio block (name + credential bullet list + event description)
- Prepared speeches: Speaker1/2/3 (+ "Still available!" when open)
- Time Control rules block (Table Topics / Prepared Speech / Individual Eval / General+Language Eval — each with minute thresholds + green/yellow/red/bell)
- Officer Team table: Role | Lead | Deputy
- Theme wordmark
- Socials: Email + 3 QR codes (FB / LINE / IG)
- Upcoming Events list

## Standard program rows (from sample meeting #1545)
Registration and Reception / Calling the meeting to order / Words of welcome, guests introduction /
Toastmaster of the Evening / Timer / Ah Counter & Boardwriter / Vote Counter / Manual Speech /
Table Topics Workshop / Birthday Celebration & Group Photo & Intermission / TME (resume) /
Table Topics Session / Evaluation for Table Topics Session / General Evaluation /
Timer and Ah Counter's Report / Quiz Session / General Evaluation / Vote for the Best /
TME (Feedback from guests) / Awards, Announcements / Meeting Adjournment
(NOTE: program rows vary per meeting — must be editable/orderable, not hardcoded.)

## Roles tracked (from assignments sheet)
TME, Receptionist, Timer, Ah+Board (Ah-Counter+Boardwriter), Vote+Photo, LE (Language Evaluator),
Prepared Speakers (up to ~4), Table Topics master, GE (General Evaluator), IE (Individual Evaluators, up to ~4),
Quiz, Variety Session. Plus per-meeting Theme + Question + Notes.
Empty slot marker = "X" or blank → render "open"/"Still available!"

## Officer team (roles, current holders are data not code)
President, VP Education, VP Membership, VP Relations, Secretary, Treasurer, Sergeant-at-Arms
Each has Lead + optional Deputy.

## Time control rules (these are fairly stable club config, but keep editable)
- Table Topics: up to 2 min — 1:00 green, 1:30 yellow, 2:00 red, 2:30 bell
- Prepared Speech: up to 7 min — 5 green, 6 yellow, 7 red, 7:30 bell (6-min talk: 4/5/6/6:30)
- Individual Eval: up to 3 min — 2 green, 2:30 yellow, 3 red, 3:30 bell
- General/Language Eval: up to 5 min — 3 green, 4 yellow, 5 red, 5:30 bell

## OPEN QUESTIONS for Eric (carry into prompt as TODO)
1. Host: Cloudflare Pages / Vercel / GitHub Pages? (recommend Cloudflare or Vercel)
2. Login: magic-link / Google / both? (recommend magic-link)
3. Officer = who exactly gets full edit rights?
4. Meeting day: Thursday (per PDF) or Saturday (per earlier note)? CONFIRM.
