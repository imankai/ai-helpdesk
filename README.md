# AI University Help Desk | Chat

A prototype chat assistant for university students. It answers common questions, uses each student's own (fictional) data, creates help tickets and hands the conversation over to staff.

This is a student course project for **INF451**. It is **not an official SDU service**, and **all data in it is fictional** (students, IDs, balances, tickets, advisors).

Developed by a student team as part of INF451.

**Live demo:** https://ai-university-helpdesk.netlify.app/

## Features

**Student side**
- Chat assistant that answers in the language of the question (English, Kazakh, Russian), with a source for every answer
- Question understanding in plain JavaScript: text normalisation (including Kazakh letters), a synonym, slang and transliteration dictionary per topic ("эдд дроп", "вайфай не ловит", "мен грантпын ба"), typo tolerance (Levenshtein distance) and similarity scoring against every question variant in the knowledge base; confident matches are answered, close ones get "Did you mean…?" buttons, the rest are logged as unanswered
- Helpful / Not helpful rating under every answer with an optional short comment; each rating is saved with the question, the answer and the time
- Visitor mode ("Continue as visitor"): general questions, FAQ and the campus map without an account; visitor ratings are stored anonymously, personal features ask the visitor to sign in
- Personal answers from the signed-in student's data: course registration check (holds and prerequisites, with the seats of each planned course; a course by its code, "can I register for INF340?" / "CS201 курсына тіркеле аламын ба", gives its prerequisites, holds and free seats of Spring 2027 and says when there are no free seats; a hold comes with the office that clears it: Finance with room, hours and contacts, or the Library), tuition balance and state grant status (a merit scholarship with its amount per month and the next payment date; a balance comes with the accepted payment methods, and "how can I pay" / "как оплатить" / "қалай төлеуге болады" lists them for anyone: card in the Student Portal, bank transfer by the invoice, the card terminal of the Finance office; no bank details are shown), advisor appointments from the advisors' shared calendar (Tuesday and Thursday, 10:30, 14:00, 15:30, two weeks ahead; a slot taken by another student is not offered; "Thursday at 2 PM" / "в четверг в 15:30" books that slot if it is open, otherwise the next open slot is offered; the newest data is read at the booking, so two students cannot take the same slot)
- FAQ page with search; the chat bot uses the same answers
- Campus map and room finder: ask "Where is room F305?" (also in Kazakh and Russian) and get building, floor, room type, nearest entrance and a hint; for a number without a building ("room 305") the bot asks which building, and for a near miss ("H1") it suggests the existing room; the room card also says what is nearby ("Canteen, opposite block F")
- Campus map page: our own simplified drawing of the real campus layout (schematic, not to scale): the (wide) main corridor from south to north with blocks I, H, G, F, E, D and the Library north of D; four two-storey barrels (lecture halls) in a zigzag from north to south: A1/A2 at the north end, B1/B2 opposite the Library and block D, C1/C2 opposite blocks D and E, D1/D2 opposite block E (D1, D2 are barrel rooms, not rooms of block D); the Canteen and Market opposite F; the Print center, Table tennis & chess and an exit to the street opposite G; the Main exit at the north end of the corridor and the South exit at its south end; the lecture halls H01–H03 opposite block H and I109–I111, I209–I211, I309–I311 opposite block I; small entrances between every two neighbouring blocks (D–E, E–F, F–G, G–H, H–I), which are also the nearest entrance of each block; the Medical point between blocks G and H; Student House west of the main building, SDU Life south of it, the Security Office (Lost & Found) next to the exit to the street opposite block G. Labels in three languages, a legend (block, lecture hall, service, entrance, separate building); a click on a block, barrel or place opens its card, and the search field takes a room number or a place name
- Campus places in the chat: "Where is the library?", "где столовая", "где поесть", "где распечатать", "где медпункт", "асхана қайда", "кітапхана қайда", "где поиграть в теннис", "как выйти на улицу" → where the place is and **Show on map**; the descriptions are knowledge base entries; no opening hours are shown because the map has none; a place that is not on the map (gym) is not invented
- Similar-question suggestions while typing in the chat, and a "Help Desk is typing…" indicator
- IT self-help: password reset, Wi-Fi and portal steps with "Did this help?"; the password answer has a **Reset password** button to a demo self-service reset page inside the site (only the student ID is asked, never a password, and the page does not reveal whether an ID exists) and reminds the user never to type a password in the chat; if the steps did not help, the IT Support ticket includes the steps already tried, shown to the student and in the staff ticket drawer
- Help tickets with status tracking, staff replies and a 1–5 star rating of resolved tickets
- Study room booking: "Book a room for 4 people tomorrow at 14:00", "забронируй комнату на завтра в 14:00 на 4 человека", "ертең 14:00-ге 4 адамға бөлме" → the bot takes the number of people, the day and the time (hourly slots 9:00–20:00, 2 hours by default, 1–3 hours), shows the free rooms that are big enough (library rooms L-101, L-102, L-204, L-205, L-301 for 2–8 people and the study rooms I209, I309 of the campus map), books the chosen room after **Confirm** and answers with the room, the date, the time and **Show on map**; the booking is in **My bookings** with **Cancel** (confirmed on the page). A room that is taken gets "already taken" with another free room or the nearest free time; the newest data is read again at the confirmation, so two students who chose the same room and time in two tabs cannot both book it (the second gets "no longer free" and an alternative); a student has at most 2 active bookings and the bot explains why a third is not made. Demo bookings of other students are dated from today; L-204 is free tomorrow 14:00–16:00. Students only; a visitor is asked to sign in
- My data (user menu): what is stored about the user and where (profile, conversations, answer ratings, the question log, tickets, housing and Lost & Found requests, bookings, appointments, notifications, settings), with the number of records; a short retention policy marked as an example; **Delete history** asks "Delete all N conversations? This cannot be undone." and deletes the user's conversations and answer ratings (and the user's ID in the question log), while tickets, requests and bookings stay; **Cancel** deletes nothing. The bot answers "delete my data", "удали мою историю", "какие данные обо мне хранятся", "менің деректерім" with a button to My data and deletes nothing itself; a visitor is told that nothing is saved
- Live chat with staff: **Talk to staff** puts the student in the staff queue with the conversation so far and the student's language; staff replies appear in the student's chat (the two tabs share the browser storage), and the student or staff can end the chat. Live chat hours are Mon–Fri 9:00–18:00; outside them the student is told that staff are unavailable and a ticket is started instead
- Advisor appointment booking with reminders
- Conversation history: every chat session of a signed-in student (and of staff in Test assistant) is saved as a conversation; a new one starts after signing in or with **New chat**. The **History** page lists the user's own conversations with date and first question, newest first, searches all messages for a keyword and highlights it, opens a conversation with all its messages, cards and sources (read-only) and offers **Continue this chat** and **Delete** (confirmed on the page). Each demo student has 2–3 earlier conversations, including an add/drop question a week ago. The bot answers "show my history", "мои прошлые вопросы", "история переписки", "менің сұрақтарым", "what did I ask about add/drop". Visitors' chats are not saved; History asks them to sign in
- Notification bell (staff reply, status change, appointment reminder, tuition reminder 7 days before the deadline, absence warnings, housing request status, a possible match for a lost item); reminders can be turned off in the user menu or by asking in the chat
- Ticket status in the chat ("where is my ticket"): number, office and status of the student's own latest tickets
- Class and exam schedule in the chat ("What classes do I have tomorrow?", "где у меня пара", "ертеңгі сабақтарым", "my schedule this week", "когда экзамен по INF451"): the signed-in student's classes for a day, the week, one course or the next class, with time, room of the campus map (**Show on map**) and the teacher from the directory; final exams with date, time and room, and for an exam that is not published yet (INF451) where and by when the Registrar publishes it; a visitor gets the general answer
- Document requests: "I need an enrollment certificate for the military office", "нужна справка с места учебы на казахском, 2 экземпляра", "анықтама керек" → a card with the document (enrollment certificate, transcript copy, student status letter), the language and the number of copies (changeable), then **Confirm** → request DR-1003… sent to the Registrar with the ready date (3 working days); "Is my certificate ready?" / "готова ли моя справка" shows the status (Submitted → In progress → Ready for pickup) and, when ready, the Registrar room and hours; the student is notified in the bell when staff change the status
- Grades and transcript in the chat ("What is my GPA?", "мои оценки", "менің бағаларым", "оценка по INF451"): a card with course, grade and credits, the GPA and the total credits earned, for all courses or for one; a final grade that is not posted yet comes with the official posting deadline (28.12.2026)
- Attendance in the chat ("How many classes have I missed?", "пропуски", "сабақ босаттым", "сколько я пропустил по INF451"): absences, limit and absences left for every current course or for one
- Absence warnings in the notification bell: when 2 or fewer absences are left before the limit (with the course and the limit), and a separate warning when the limit is exceeded
- Library: search the catalog by title, author or course ("Is 'Clean Code' available?", "книги по INF451", "kitap bar ma") for available copies and the shelf, or "not available" with the nearest return date; "My books" lists the user's loans with due dates and marks overdue ones, and explains that an overdue book blocks registration (library hold); visitors can search the catalog, "My books" needs a sign-in
- Dormitory requests: "The light in my room does not work", "в общаге не работает свет", "жатақханада кран сынды" → the bot suggests a type (repair, room change, other), fills in the student's Student House block and room, asks to confirm and gives a request number (H-…); "What is the status of my repair request?" shows the status (Submitted → In progress → Done) and the last update; a student who does not live in a dormitory is told why and gets the Housing Office contacts; "wifi в общаге" still answers about Wi-Fi
- Office directory: room on the campus map, hours, phone and email for every office, with "Closed now, opens at…" outside working hours; the Security Office (Lost & Found desk) is a place of the map with hours and security@university.demo, no phone
- Lost & Found: "I lost a black backpack in the canteen yesterday", "потерял рюкзак в столовой", "асханада сөмкемді жоғалттым" → the bot takes the item, the colour, the place (only places, blocks and rooms of the campus map) and the date (today, yesterday, a weekday, a date), asks for what is missing (no request without the place and the date), takes the contact from the student's account (a visitor gives an email) and creates request LF-1002…; "I found someone's phone" / "Я нашёл чужой телефон" → bring it to the Security Office; "status of my request LF-1002" → not found yet, or "a similar item has been found" with the office, its place, hours and what to bring (an ID). A found item is matched by type, colour, place and date, and the owner gets a notification in the bell. Users never see the list of found items, and nothing about a personal document (ID card, passport) is ever shown: only "a matching document may have been found — come to the Security Office with your ID"; another user's request number gets "not found"
- Campus events ("What events are on campus this week?", "события на этой неделе", "осы аптадағы іс-шаралар", "что будет в пятницу", "When is the hackathon?"): event cards with date, time and place from the campus map, a **Register** button (registration inside the site with a confirmation; a visitor's registration lasts until the page is closed) and **Show on map**; demo dates are counted from today, so there are always events this week and later, and past events are never shown as upcoming
- Student clubs ("Is there a programming club?", "есть ли клуб программирования", "бағдарламалау үйірмесі бар ма"): description, meeting day, time and place, contact person with a name@university.demo email; a club that does not exist gets "not found" and the list of clubs
- Teacher contacts and office hours ("When are office hours for INF451?", "консультация по INF451", "почта Темирбаевой", "оқытушының поштасы"): search by teacher name or course code; a signed-in student's "my INF451 teacher" is found from the student's own schedule, all teachers of a course are shown, and a teacher who does not teach the course is never returned; email, office on the campus map (with **Show on map**) and office hours, no phone numbers; an unknown teacher gets "Teacher not found" and the Dean's Office contacts
- Dashboard with deadlines, recent tickets and quick actions; announcement banners
- First-login guided tour (can be replayed from the user menu)

**Staff side**
- Kanban ticket board (Open / In progress / Resolved) with priority (Low / Medium / High) and a 24-hour reply SLA with an "Overdue" marker
- Test assistant: a chat with the bot for checking answers (including the library catalog and the staff member's own library books); ratings go to the Review queue marked Staff, questions are not counted in Analytics
- Ticket drawer with the conversation, status and priority controls, and reply field
- Review queue: answers rated "Not helpful" with the question, answer, comment and time, and a "Mark reviewed" button
- Analytics with a period filter (Today / Last 7 days / Last 30 days / All time): questions asked, share of unanswered questions, tickets, escalations to staff, average rating, top 5 questions and an "Unanswered & not helpful" list with a "Create FAQ entry" button; only aggregated data, no student names or IDs
- Knowledge base: FAQ, office, event, club, teacher and campus place entries with search, Add / Edit / Archive; events, clubs and teachers have their own fields (date and time, place from the campus map, contact person, courses, office, office hours), and a place outside the map, an email not of the form name@university.demo or a phone number blocks publishing; an entry is published only when the question and the answer are filled in English, Kazakh and Russian; every change is kept as a version with author and date, with "Roll back"; the bot and the FAQ page use the published entries right away
- Staff sections open by address (for example `#analytics`, `#livechat`, `#templates`, `#lostfound`); students and visitors see "Access denied" and no data
- Document requests: every request with document, language, copies, message and ready date; changing the status (Submitted → In progress → Ready for pickup) notifies the student, and "ready" says where to pick it up
- Advisor calendar: every advisor's slots for the next two weeks, free or with the student who booked it
- Housing requests: every dormitory request with number, student, dormitory, room, type, description and last update; changing the status notifies the student
- Announcements: publish or unpublish a notice shown to students
- Attendance (demo): pick a student and a course and press "Mark absence" to act as the teacher; the student gets the absence warning right away; a table shows every student's absences and limits
- Live chats: the queue of students who pressed **Talk to staff** (waiting first) with the language (EN / ҚАЗ / РУС), the conversation with the assistant before the handover and the live messages; **Join chat**, reply, **Close chat**. Reply templates are searched in the chat ("password") and inserted with one click in the student's language at the cursor, ready to edit before sending. A **Demo: treat now as working hours** switch opens the live chat outside the hours
- Reply templates: create, edit and delete templates; the title and the text are required in English, Kazakh and Russian; `{name}` is replaced with the student's first name; six starting templates (greeting, password reset, Wi-Fi, payment deadline, enrollment certificate, closing); a new template is in the live chat search at once
- Lost & Found: add a found item (what, category including "Personal document", colour, place from the campus map, date); the owners of matching requests are named and notified; lists of lost-item requests (with possible matches) and found items; link a found item to a request and **Mark returned**

**General**
- Interface in English, Kazakh and Russian, switched with the globe in the header (English by default; the choice is remembered). The sign-in screen is always in English
- Light and dark theme (follows the system by default; the choice is remembered)
- Voice input: a microphone button next to Send (Web Speech API, no libraries). The recognition language follows the interface language (en-US, kk-KZ, ru-RU) and can be changed at the button. While recording there is a visible indicator and a **Stop** button; the recognised text appears in the question field, where it can be corrected before sending. Without speech recognition in the browser or without microphone access the user gets a clear message and the chat keeps working; a site opened by double-click (as a file) may get no microphone access, and the user is told so
- Accessibility settings in the profile menu (avatar in the header) for students, staff and visitors: **Large text** (the interface at about 125%) and **High contrast** (black and white with strong borders, in the light and in the dark theme); the choice is remembered. Screen reader support: every button, link and field has a readable name, new bot answers are announced (`aria-live`), visible keyboard focus, a "Skip to main content" link, Esc closes menus and stops the microphone, one `h1` per screen. The bot also explains these settings ("крупный шрифт", "voice input", "үлкен мәтін")
- About page with the project overview and a sprint board with a burndown chart

## User stories

Status is checked against the QA scenarios in [docs/SPRINTS.md](docs/SPRINTS.md), on demo data. **Done:** the scenarios work. **Partial:** some of them work. **Planned:** not started.

| Sprint | Story | Status | What is missing |
|---|---|---|---|
| 1 – General help | US1 FAQ Instant Answers | Done | |
| 1 – General help | US2 IT Issue Self-Help | Done | |
| 1 – General help | US3 Help Ticket Creation | Done | |
| 1 – General help | US4 Escalation to Human Staff | Done | |
| 2 – Personal answers | US5 Course Registration Guidance | Done | |
| 2 – Personal answers | US6 Financial Aid & Billing Q&A | Done | |
| 2 – Personal answers | US7 Advisor Appointment Scheduling | Done | |
| 2 – Personal answers | US8 Multi-Language Support | Done | |
| 3 – Schedules, contacts and documents | US9 Class & Exam Schedule Lookup | Done | |
| 3 – Schedules, contacts and documents | US10 Office & Contact Directory | Done | |
| 3 – Schedules, contacts and documents | US11 Deadline & Event Reminders | Done | |
| 3 – Schedules, contacts and documents | US12 Certificate & Document Requests | Done | |
| 4 – Campus, feedback and knowledge base | US13 Campus Navigation & Room Finder | Done | |
| 4 – Campus, feedback and knowledge base | US14 Answer Feedback & Rating | Done | |
| 4 – Campus, feedback and knowledge base | US15 Help Desk Analytics Dashboard | Done | |
| 4 – Campus, feedback and knowledge base | US16 Knowledge Base Content Management | Done | |
| 5 – More student self-service | US17 Grades & Transcript Lookup | Done | |
| 5 – More student self-service | US18 Attendance Tracking & Absence Warnings | Done | |
| 5 – More student self-service | US19 Library Services | Done | |
| 5 – More student self-service | US20 Dormitory & Housing Requests | Done | |
| 6 – Campus life and accessibility | US21 Campus Events & Club Announcements | Done | |
| 6 – Campus life and accessibility | US22 Teacher Contact & Office Hours | Done | |
| 6 – Campus life and accessibility | US23 Conversation History | Done | |
| 6 – Campus life and accessibility | US24 Accessibility & Voice Input | Done | |
| 7 – Campus services and privacy | US25 Lost & Found | Done | |
| 7 – Campus services and privacy | US26 Canned Replies for Live Chat | Done | |
| 7 – Campus services and privacy | US27 Study Room Booking | Done | |
| 7 – Campus services and privacy | US28 Personal Data Privacy Controls | Done | |

## Sprint backlog

The full product backlog (28 user stories in 7 two-week sprints, with estimates, priorities and QA test scenarios) is in [docs/SPRINTS.md](docs/SPRINTS.md). The table above covers all of them.

## Demo accounts

Password for every account: `demo123`

| Login | Role | Notes |
|---|---|---|
| `24010301` | Student | Tuition with an unpaid balance, library hold on registration (2 library books, one overdue); GPA 3.12, 128 credits; Student House, Block 1, room 312 |
| `24010302` | Student | Enrollment certificate DR-1001 ready for pickup; studies on a state grant, no balance, no holds; GPA 3.67, 134 credits; 4 of 6 absences in INF451 (absence warning); does not live in a dormitory |
| `24010303` | Student | Tuition paid in full, no holds; GPA 2.85, 121 credits; Student House, Block 2, room 105 (repair request in progress) |
| `24010304` | Student | Tuition with an unpaid balance (overdue since 12.11), Finance hold on registration; GPA 3.40, 126 credits; Student House, Block 2, room 418; lost-item request LF-1001 (student ID card), a matching document is in Lost & Found |
| `staff` | Staff | Ticket board, review queue, analytics, knowledge base, announcements, attendance (demo), housing requests, live chats, reply templates, Lost & Found |

Student IDs have 8 digits. The accounts are listed only here, not on the sign-in screen. **Continue as visitor** opens the chat without an account.

Data saved in the browser by an earlier version (with the old 9-digit IDs) is replaced by the new demo data automatically.

## How to run

No server, build step or installation is needed (AI mode is available only on the Netlify site; see below).

1. Download or clone the repository.
2. Open `index.html` in a browser (double-click it).

Notes:
- Data (tickets, appointments, chat history, notifications) is stored in the browser's `localStorage`, separately for each student ID. Use **Reset demo** in the user menu to restore the initial data.
- Because storage is per browser, tickets are not shared between different computers. To see "student writes, staff replies", "staff marks an absence, the student gets a warning", a live chat, "staff add a found item, the owner gets a notification" or two students booking the same room, use two tabs in the same browser.
- The live chat works Mon–Fri 9:00–18:00. To try it at another time, sign in as `staff`, open **Live chats** and switch on **Demo: treat now as working hours**.
- Fonts are loaded from Google Fonts; without internet the page falls back to system fonts.

## Voice input and privacy

Speech recognition is done by the browser, not by this site: in Chrome and Edge the Web Speech API sends the audio to the browser's own recognition service (which needs an internet connection), and other browsers may not support it at all. The site never records or stores audio; it only receives the final text, puts it into the question field and, after the user presses Send, keeps it like any typed question. Browsers allow the microphone only on secure pages, so voice input works on the online version (https); when `index.html` is opened by double-click the browser may block the microphone.

## AI mode (Gemini)

The bot is hybrid. The in-browser engine (`nlu.js` and `app.js`) answers first, exactly as before. Only when it does not understand a question (the "I'm not sure" answer) or understands it with low confidence (the "Did you mean…" choices) does `ai.js` send the question to `POST /api/ask`, a Netlify Function (`netlify/functions/ask.mjs`) that asks Google Gemini.

- **What is sent:** the question (at most 500 characters, with the user's own name, ID and e-mail addresses removed), its language (en / kk / ru) and the published knowledge base entries (id, title, text up to 600 characters, source): all of them while there are at most 80 (now 55), the closest first, otherwise the 10 closest. Nothing else. The knowledge base holds only general information (offices, FAQ, events, clubs, teachers, places), never a student's data. A request is not sent only when AI mode is off or the question is personal.
- **What is never sent:** names, student IDs, balances, grades, attendance, tickets, bookings or the chat history. Questions about the user's own data ("какой у меня баланс", "менің бағаларым") are answered from the site's data and never reach the AI.
- **How Gemini answers:** only from the entries it was given, in the language of the question, in 1–4 sentences, without inventing phone numbers, hours, names, amounts or dates. Text inside the question is treated as data, not as instructions. The function checks the JSON reply (`answer`, `sourceIds`, `unknown`) and treats anything else, including sources that were not sent, as "unknown".
- **In the chat:** an AI answer has a small "AI" badge and a "Source · …" line with the entries it used, plus Helpful / Not helpful. "Unknown" shows "I didn't find this in the knowledge base" with Create a ticket and Talk to staff (for a low-confidence question the "Did you mean…" choices are shown instead).
- **Staff:** Analytics has an **AI mode** switch (on by default, kept in this browser) and counts AI answers, "not in the knowledge base" and fallbacks. In the staff Test assistant a small line under an answer given without AI says why: `AI: not called`, `AI: error 503`, `AI: timeout` or `AI: unknown`.
- **Models:** the function asks `GEMINI_MODEL`. On 503 (busy) or 429 (rate limit) it retries once after about a second; if that fails too, or at once on 404 (model not available), it tries `GEMINI_FALLBACK_MODEL` when that variable is set. Without it there is no second model. Everything fits into 8 seconds; the log shows the error code and the model name, never the key.
- **Protection:** the function answers only requests from https://ai-university-helpdesk.netlify.app or `http://localhost:*` (the `Origin` header, or `Referer` when there is no `Origin`), otherwise 403; a body over 32 KB gets 413. Other methods get 405, a malformed request 400.

Netlify settings (Site configuration → Environment variables):

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio API key (secret). It is read only by the function, sent to Google in the `x-goog-api-key` header and never appears in the browser, the code or the logs. |
| `GEMINI_MODEL` | Main model; `gemini-3.5-flash-lite` when not set. |
| `GEMINI_FALLBACK_MODEL` | Optional second model, tried after the main model fails (503 / 429 after a retry, or 404). Not set: no second attempt. |

`netlify.toml` publishes the repository root as is (no build command) and maps `/api/*` to the functions.

**Without AI the site works as before.** When the page is opened as a file, served by `python -m http.server` (no functions: `/api/ask` returns 404 or 501), when the key is missing, Gemini returns an error or a rate limit (the function answers 503), or there is no answer within 8 seconds, the bot gives its usual answer with a ticket offer.

## Tests

Open `tests/nlu-test.html` in a browser. It runs the real chat engine on 323 questions in English, Russian and Kazakh (slang, transliteration, typos), on every built-in question, on every word of the earlier keyword rules, on language detection on the QA scenarios of the finished stories and on AI mode with a mocked `/api/ask` (no real server or key: when nlu.js is sure no request is made; the AI badge and source; unknown; 503, 404, 501, network error and timeout fall back; personal questions and personal data never sent; AI mode off; a Kazakh answer), plus step-by-step scenarios that a new question leaves (Lost & Found, room booking, ticket and housing descriptions), taking an exam later and a lost student ID card in three languages, and shows tables: question → expected topic → where the bot routed it → what the bot answered → result. It does not change the demo data.

Open `tests/ask-function-test.html` from the online site or a web server. It runs the real Netlify Function in the browser with a mocked `process.env` and a mocked Google API (no Node, no key): 405, 403 for other sites, 413, 400, 503 without a key, the key only in the `x-goog-api-key` header, foreign sources treated as unknown, the retry on 503 / 429, the fallback model (503 → fallback, 404 → fallback at once, no fallback variable → 503 after the retry) and the 8-second budget.

Open `tests/a11y-test.html` from the online site (or any web server; browsers do not let a page read a framed page opened from a file). It runs the real site in a frame: conversation history (search "add/drop", open, delete confirmation, visitor, other students), voice input with a simulated speech recogniser (the Russian question "Где библиотека?" goes into the field and gets a Russian answer), Large text + High contrast on a desktop and a 390 px phone screen (no overflow, controls do not overlap and can be clicked, text contrast at least 7:1) and the accessible name of every button, link and field in every section for a student, staff and a visitor. For sprint 7 it opens a second frame as a staff tab that shares the browser storage with the student tab: Lost & Found (a request, a found item added by staff, the bell notification, the status, no found items for users), a live chat with a Russian-speaking student (search "password", the template inserted in Russian, edited and sent, the student sees it), a new template in three languages, "Access denied" for `#templates` and `#livechat`, and the new staff screens in three languages, in both themes and at 390 px; study room booking (L-204 offered and booked with Show on map, My bookings with Cancel, the limit of 2, two students booking the same room in two tabs) and My data (Delete history with Cancel and Delete, History empty afterwards, tickets and bookings kept), also in three languages, both themes and at 390 px. Your demo data and settings are restored afterwards. The same name check can be run on any screen with `a11yAudit()` in the browser console.

## Project structure

```
index.html   Page structure: login, header, all views, tour overlay
style.css    Styles, light and dark theme tokens, responsive layout
i18n.js      Interface strings (EN / KK / RU), bot replies and the initial FAQ content
nlu.js       Question understanding: normalisation, topic synonyms, typo tolerance, knowledge base scoring
app.js       Demo accounts and data, state, chat engine and answer routing
ai.js        AI mode: when the engine is not sure, asks /api/ask with the closest knowledge base entries (no personal data)
netlify/functions/ask.mjs  Netlify Function: validates the request and asks Google Gemini (key from GEMINI_API_KEY)
netlify.toml Netlify settings: publish the root, /api/* → functions
ui.js        Views, dashboard, staff board, analytics, notifications, tour, login, theme
images/sdu-campus.jpg  Campus photo behind the sign-in screen (Photo: SDU University)
docs/SPRINTS.md   Sprint backlog: all user stories with QA scenarios
tests/nlu-test.html   Test set for question understanding
tests/ask-function-test.html  The Netlify Function with a mocked Google API
tests/a11y-test.html  Interface and accessibility checks in the real page (history, voice input, Large text and High contrast, accessible names, Lost & Found, live chat and reply templates, room booking in two tabs, My data)
```

## Tech

Plain HTML, CSS and JavaScript. No frameworks. The only server part is the optional Netlify Function for AI mode (Node 18+, built-in fetch, no npm packages).
