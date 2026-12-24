# Where things stand (2026-12-24)

Update this file at the end of a task. Keep it under 30 lines.

## Soki university version
- Built from sokidoki. Port 3300, arena 3301, cookie `sokiuni_session`. UI name stays "Soki".
- Sign-up: one-use admin keys (`backend/auth/signupKeys.js`, Admin > Activation keys). Login: username + password.
- Semesters: `filiere` = s1..s6, only s1 open (`backend/auth/filieres.js`, `OPEN_TRACKS` in `courses/catalog.js`).
- Content from CLE-ES-INFO.zip (not committed): 37 lessons in French, 21 TD sheets (`courses/content/tds/`, `/tds/<id>`, figures in `public/td/`), 8 lab experiments (`features/lab/sims/`). Check: `node tools/check-content.mjs`.
- Lab: graphing calculator (`features/lab/graph/`) and three rooms. Phone layout: graph on top, foldable list below (not tried on a real phone).
- Removed: community, skills, tawjih, discover, rooms, grades, concours, exams, studio, OAuth, e-mail.
- Messages need friendship. AI falls back to the user's other keys when a model is busy.
- Notifications: web push (`backend/notifications/webpush.js`), switch in Settings, Android job `NotifyJob.java`.
- Apps have the server address built in (default https://soki.awtadlabs.com, `SOKI_SITE_URL` to change).
- Menu: study = home, lessons, TDs, lab; tools = Soki AI, whiteboard, planner; social = messages, arena, challenges; me = profile, screen time, settings, download.
- Lab cards copy the old Studio card style; their pictures are SVG scenes in `frontend/features/lab/LabArt.jsx`.
- Git: private repo MrLemonOff/uni-soki, branch main. `data/`, `.env*` and built apps are ignored.

## Open
- Lessons and TD solutions need proofreading; no Arabic translations. Sheets are professors' material: ask before publishing.
- Not deployed. soki.awtadlabs.com still serves sokidoki: the address of this version is not decided.
- `public/downloads/Soki-Setup.exe` is the old build (old server address). Rebuild with `npm --prefix desktop run build`.
- Android notifications not tried on a real phone.
- Unused strings and old files (`public/studio`, post code in `features/social/parts.jsx`) remain.
