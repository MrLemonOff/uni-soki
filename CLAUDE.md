# Soki university version — notes for coding agents

University study site built from Sokidoki (see README.md). The owner pays for every token: find things through the brain, not by reading code.

## Start of a chat

1. Read `brain/NOW.md` (what is done, what is open). Nothing else yet.
2. Do NOT read `HANDOFF.md`, `README.md` or `brain/graph.json` whole. Grep them only when the brain has no answer.

## Finding code (always in this order, stop as soon as you have it)

Before doing anything, check the md notes that cover it. Never read the whole project.

1. `graphify query "<what you need>" --budget 600`, or `node tools/brain/ask.mjs <word>` : file, exports with line numbers, imports, who uses it, API routes, data files.
2. The matching section of `brain/NOTES.md` (traps already found).
3. One area file, `brain/map/<area>.md` (list of areas in `brain/INDEX.md`).
4. Grep with a precise pattern and a small `head_limit`.
5. Read only the lines you need (`offset` + `limit` around the line number). Whole file only if it is under 150 lines or you are rewriting it.

## Token rules

- Never read the same file or lines twice in a chat. Never re-read a file after editing it.
- Never read whole: `frontend/i18n/dictionaries/`, `frontend/legal/content/`, `backend/courses/content/`, `frontend/features/courses/decks/`, `*.module.css`, `node_modules/`, `data/`, `razzia/`, `public/`.
- Cap command output: `| head -20`, `| cut -c1-160`. No `ls -R`, no `cat` of big files.
- Put independent tool calls in one message. Make several edits in one go.
- No subagents unless the owner asks for them. Never start several agents without saying what it will cost first.
- Do not import or write lessons unless the owner asks in this chat.
- Browser: check with one short `javascript_tool` or `find` call. Screenshot only for a visual change, one, with `scale: 0.5`. Console: always `onlyErrors` + `limit: 5`.
- Test only what you changed. No second round of checks on things already verified.
- Do exactly what was asked. No extra features, no refactors, no long surveys.
- Answers are short: what changed, what is not done. No recaps of code.
- A new unrelated task is cheaper in a new chat: say so.

## End of a task

- Update `brain/NOW.md` (under 30 lines). Add a trap you hit to `brain/NOTES.md` (one line).
- If files were added, moved or renamed: `node tools/brain/build.mjs`.

## After every change, keep these in step

The owner asked for this explicitly: nothing should go stale. Touch only what the change affects.

- **Pages:** `frontend/site/routes.js` (sidebar, bottom bar, sitemap and robots are built from it).
- **Legal texts** (`frontend/legal/content/{ar,fr,en}.js`): new personal data, cookie, sign-in method, outside service or user-content feature, in all three languages; bump `LEGAL_VERSION` (`frontend/legal/meta.js`) and `TERMS_VERSION` (`backend/config.js`) together.
- **Cookies:** every cookie in the Cookie Policy table.
- **Texts:** all UI strings in the three dictionaries.
- **README.md:** add or fix the few lines concerned.
- **Owner details:** only from `LEGAL-FORM.md`. Never invent them.

## Rules

- No comments in the code (scripts, styles, markup).
- No emoji characters in the UI.
- Never write "LMNBAC" in content.
- Never delete `.next` or reset `data/*.json`: the owner's real account is there.

@AGENTS.md
