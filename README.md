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

Analysis, algebra, electrostatics, point mechanics, computer architecture, algorithms and programming. Lessons are in `backend/courses/content/lessons/`, tutorial sheets (with proposed solutions, figures in `public/td/`) in `backend/courses/content/tds/`. Check them with `node tools/check-content.mjs`.

The Lab has a graphing calculator and three rooms (point mechanics, electrostatics, programming) with eight experiments (`frontend/features/lab/sims/`). List a new one in `frontend/features/lab/experiments.js`; the lesson it names gets a Lab tab.

## Notifications

- Browsers and installed web apps: Web Push. The keys are made on first use and kept in `data/vapid.json`.
- Android app: checks for new notifications about every 15 minutes when closed.
- Windows app: shown while it runs, also from the tray.
- On iPhone the site must be added to the Home Screen first.
- Turn them on in Settings.

## Apps

The server address is built into the apps; people are never asked for it.

```
SOKI_SITE_URL=https://your-site node android/build.mjs
SOKI_SITE_URL=https://your-site npm --prefix desktop run build
```

The default is `https://soki.awtadlabs.com`.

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
