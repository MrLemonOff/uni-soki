# Soki, university version

A study site for university students, built from Sokidoki. Semester 1 is open; S2 to S6 are listed and closed.

## Run it

Double-click `run.bat`, or:

```
npm run dev
```

The site opens at http://localhost:3300 (arena game server: `node razzia/start.mjs`, port 3301).

## Accounts

- Sign-up needs an activation key. Admins make keys in `/admin`, Activation keys. A key works once.
- Sign-in is by username and password only. There is no e-mail and no Google or Discord.
- Forgotten passwords: an admin resets them in `/admin`, Users.

## Admin accounts

Set them in `.env.local` (see `.env.example`):

```
ADMIN_1_USERNAME=
ADMIN_1_PASSWORD=
```

Up to five (`ADMIN_1` to `ADMIN_5`). The account is created, or its password updated, the next time you sign in with it.

## Subjects and lab

Only what is in the S1 final exam: analysis, algebra, electrostatics and optics, thermodynamics, computer architecture, algorithms and programming. Lessons are in `backend/courses/content/lessons/`, tutorial sheets (with proposed solutions, figures in `public/td/`) in `backend/courses/content/tds/`. Check them with `node tools/check-content.mjs`.

TDs (`frontend/features/tds/`) work like the exams of the original Soki: answer on the page, open each correction, mark yourself, timer, PDF (`/api/tds/print`). `/tds/blanc-<subject>-<number>` is a mock exam drawn from the sheets of a subject.

The Lab has a graphing calculator and six rooms with 21 experiments (`frontend/features/lab/bench/sims/`, also shown inside the lessons), one at a time, in 2D (canvas) or 3D (three.js in `public/lab3d/`, MIT). List a new one in `frontend/features/lab/experiments.js` and write its texts in `frontend/i18n/dictionaries/labs/`; the lesson it names gets a Lab tab.

Old CF (`/finals`): 19 past finals, 333 questions in `backend/courses/content/finals/`, original papers in `backend/courses/finals/` (served to signed-in students by `/api/finals/<file>`), figures in `public/finals/`. Exam mode uses the real time and penalties, training mode corrects each question, `/finals/mix-<subject>-<number>` draws 20 questions at random.

The programming lab is a code editor (`frontend/features/lab/ide/`): Python, C and the French pseudo-code run in the browser in a Web Worker, step by step view, 25 exercises checked by tests. Nothing runs on the server. The older animations stay at `/lab/programmation?exp=<id>`.

## Study together

- Together (`/together`): rooms with a shared page (lesson, TD, old CF, quiz, board, code, lab), a copy for each member that others can open to help, mouse, highlights, chat, voice, camera, screen, video queue, websites, notes, timer.
- Live connection: `backend/live/`, `frontend/live/` (server events at `/api/live`, one Node process only). Friends can join each other's page; Settings turns it off.
- Voice goes from device to device. On strict networks add a TURN server: `TURN_URL`, `TURN_USERNAME`, `TURN_PASSWORD`. `YOUTUBE_API_KEY` is optional and makes video search official.
- Quiz (`/arena`): 20 questions per part for every lesson, alone or live with friends (needs the arena server).
- `/easy` (super easy lessons) and `/keys` (how to get an AI key) are off until an admin turns them on in `/admin`, Settings.
- AI: people use their own free key (Google, Groq, OpenRouter). Answers use Soki's lessons first.

## Notifications

- Browsers and installed web apps: Web Push. The keys are made on first use and kept in `data/vapid.json`.
- Android app: stays connected in the background (`Stay.java`) and shows messages at once; a job every 15 minutes is the safety net.
- Windows app: shown while it runs, also from the tray.
- Both apps ask once at first start. Messages and notifications come from `/api/notifications/device`.
- On iPhone the site must be added to the Home Screen first.
- Turn them on in Settings.

## Apps

The server address is built into the apps; people are never asked for it. Write it once in `.env.local`:

```
SOKI_SITE_URL=https://your-site
```

Then build both apps with one command (or `npm run app:android`, `npm run app:windows`):

```
npm run apps
```

Build them again each time the address changes. Their id is `ma.soki.uni`, so they live next to the original Soki apps. The build notes the address in `public/downloads/apps.json`; the download page shows an installer only when it was built for this site.

## Security

- Changes are accepted only from the site's own address. Behind a proxy, set `SITE_URL` to the public address.
- Online it must run on https, or nobody can stay signed in and notifications do not work.
- Set the `ADMIN_n` variables before the site is public.

## Folders

- `app/` pages and API routes
- `frontend/` screens, components, texts (ar, fr, en)
- `backend/` data and logic
- `data/` created at run time (accounts and content, never committed)
- `razzia/` the arena game
- `brain/` code map: `node tools/brain/ask.mjs <word>`
