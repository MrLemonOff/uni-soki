# Where things stand (2026-12-26)

Update this file at the end of a task. Keep it under 30 lines.

## Soki university version
- Built from sokidoki. Port 3300, arena 3301, cookie `sokiuni_session`. UI name stays "Soki".
- Sign-up: one-use admin keys. Login: username + password. Only s1 open (`backend/auth/filieres.js`).
- Scope = the final exam list (`LI KAYN F CF.txt` in CLE-ES-INFO.zip). CF parts outside it were removed.
- 29 lessons, 20 TD sheets, past finals (`/finals`), 84 quizzes of 20 questions (`/arena`), extra exercises, super easy lessons (`/easy`, off by default). Check: `node tools/check-content.mjs`.
- Together: `features/together/`, `backend/together/`, live layer `frontend/live/`, `backend/live/`. Friends and admins can join anyone's page.
- Code editor `/lab/programmation` with sharing. TDs and CF with code use a small editor. Lab experiments open inside lessons.
- Soki AI: own keys only (Google, Groq, OpenRouter), answers from the lessons, small window on every page, pen, share links. Tutorial `/keys` (off by default).
- Links become cards (`backend/embeds/`, `features/embeds/`), everything shareable goes to messages.
- Admin: people cards, full person page (`backend/admin/people.js`), keys show who used them.
- Apps: `npm run apps`, address = `SOKI_SITE_URL` in `.env.local`, id `ma.soki.uni`.
- Git: private repo MrLemonOff/uni-soki, branch main.

## Open
- Everything since 12-24 (TD + lab rework, old CF, Together, quizzes, apps) is not committed yet.
- Not deployed, address not decided. The apps built now use this computer's Wi-Fi address: rebuild after deploying.
- Not tried on a real phone. Voice, camera and screen sharing not tried between two real devices.
- Lessons, quizzes, TD and CF solutions written by Soki need proofreading. Papers are professors' material: ask before publishing.
- CF files taken out are in `../soki-uni-removed-finals/`.
