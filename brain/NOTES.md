# Notes by area (hand-written, read only the section you need)

## Whole project
- Next.js 16 (differs from training data: check `node_modules/next/dist/docs/` before using a new API), React 19, CSS Modules, JSON files in `data/` as the database (`backend/db/jsonStore.js`: `readAll(name)`, `mutate(name, fn)`).
- App runs at http://localhost:3000. Pages in `app/(app)/`, API in `app/api/`, logic in `backend/<area>/`, UI in `frontend/features/<area>/`.
- The folder is a git repo on `main`. Commit only when asked.
- When writing JS from a Python heredoc, backslashes in regexes get eaten: use the Edit tool or `chr(92)`.

## i18n
- `frontend/i18n/dictionaries/{en,fr,ar}.js`, nested objects. Every new key goes in all three. Grep the key, read 10 lines around it.
- A broken dictionary shows only when a page loads: open one page to check.

## legal
- `frontend/legal/content/{en,fr,ar}.js` have very long lines: grep with `cut -c1-150`, edit by exact substring.
- Terms or Privacy change: bump `LEGAL_VERSION` (`frontend/legal/meta.js`) and `TERMS_VERSION` (`backend/config.js`) to the same value.
- localStorage keys are listed in the Cookie Policy text.

## theme
- Default is dark + graphite: `DEFAULT_PREFS` (`backend/config.js`), `app/layout.jsx`, `frontend/components/Providers.jsx`, `DEFAULT_PALETTE` (`frontend/theme/palettes.js`).

## whiteboard
- `/whiteboard/` is a FULL_PAGE prefix, so the join page is `/invite/board/[code]`.
- Sharing: `backend/boards/invites.js`, `InviteDialog.jsx`; shared edits are polled every 3 s in `Board.jsx`.

## courses
- Lesson maker: `frontend/features/studio/lessons/blocks.js` turns editor blocks into the lesson markup and back; a new block type needs `parseBody` + `LessonBody` (`courses/parts.jsx`) and `blocks.js`. Discover lessons render with the same code.
- Maker records and Discover items carry `lessons[]`; old ones only have `body` (`partsOf` / `lessonsOf` read both). Task blocks are one `:task {json}` line, drawn by `studio/lessons/LessonView.jsx`, not `LessonBody`.
- Catalogue: `backend/courses/catalog.js` and `programme.js`. Lesson texts: `backend/courses/content/lessons/<id>.js` (+ `.ar.js`). Decks: `frontend/features/courses/decks/<id>.js`.
- A lesson shows only after it is registered: add its id to `../lessons-work/done.txt`, run `python ../lessons-work/register.py`.
- Writing briefs: `../lessons-work/FAST.md` (cheap, auto animation) and `BRIEF.md` (hand-drawn deck, expensive). Check: `node ../lessons-work/check.mjs <id>`.
- Lesson source text: `node tools/pdf2md.mjs <storage subject> <chapter>` writes Markdown to `../lessons-work/md/`. Never convert or read all PDFs. MarkItDown was tried: it turns column layouts into huge fake tables.
- In CSS grids around lesson text use `minmax(0, 1fr)`, or long formulas push cards under the side list.

## challenges
- Home: `frontend/features/challenges/ChallengesHome.jsx` + `backend/challenges/home.js`. Questions come from lesson quizzes (`bank.js`).
- Sprint is linked from Practice only; the owner removed both cards from the challenges home, do not add them back there.

## discover
- Likes: `data/discoverLikes.json`, `setLiked` in `backend/discover/discover.js`. Kind icons: `public/discover/`, made by `tools/make-discover-icons.py`.

## soki-ai
- Model names, ids, price tags and key links live only in `backend/ai/providers/models.js` (the client imports it too). Gemini 4 Carbon/Neon are paid only; test Google keys with a free model.
- Scripted demos and the mock replies (demos.js, DemoBlocks.jsx, mock.js, board/demo.js) were deleted on 2026-12-17: every answer is a real model, NerdyCat 1 is `soon: true`. The model picker is real: `backend/ai/providers/` (ids in `models.js`), user keys in `backend/ai/keys.js`.
- Never type U+2028/U+2029 literally in a regex: Turbopack then only says `ChunkLoadError` for the route. `node -e "require(chunk)"` shows the real error.
- Dev pages opened on `127.0.0.1:3000` do not finish loading (cross-origin dev resources): use `localhost:3000`.
- Board tutor test: `SOKI_AI_TEST_URL` in `.env.local` plus a fake server; `shift+1` zooms the board only when the canvas has focus.
- The tutor panel copies Excalidraw's light/dark colors in `Tutor.module.css`; the cat button sits where the hidden `.help-icon` was.
- `Board.jsx` save also sends elements deleted in the last 24 h, so deletions reach other people on a shared board.

## testing
- Browser pane can throttle animation frames to about 1 a second: sample an animation over several seconds before calling it frozen.
- Browser pane stops requestAnimationFrame when hidden: to look at the canvas labs, replace `window.requestAnimationFrame` with a `setTimeout` shim first, then read `canvas.toDataURL()`.
- Sign up a throwaway user: `POST /api/auth/signup` with `username, displayName, email (@example.test), password, bacYear: 2, filiere: "pc", language: "fr", acceptTerms: true`. Delete it after: `DELETE /api/user` with `{password}`. Keep the password until then.
- Browser console errors can be old ones from earlier page loads.
- A key added to a dictionary block can be overwritten by a later one with the same name (`courses.soon` already existed): grep the block before adding.
- In lesson files never write `${` inside the R templates, even in math: it breaks the module.
- Exam files with `"scan": true` are generated by `tools/exam2site.py`: change `tools/exam2site.json` and rerun, do not edit them by hand.
- Either/or exam parts: give both exercises the same `choice` key; `catalog.js` counts one, `ExamPage.jsx` keeps marks for one (SVT 2020 restitution).
- Python skill lessons are `String.raw` text with `§` for backtick (`python/kit.js`); no `${` inside, and no single `$` or `|` inside a `:table` cell (it breaks the row).
- Other skill courses use `skills/content/course.js`: `§` = backtick, `¤` = dollar sign.
- Graph rows: `row.text` is what the parser reads, `row.latex` what the math-field shows; always update both (slider and animate do). Render rows only after MathLive has loaded.

## rooms
- Server state on `globalThis.__sokiRooms` survives hot reload: a new field on it needs `??=` or old objects crash.
- LiveKit identity = username; permissions and mutes are set on the server (`media.js`), never trust the client. Needs `tools/livekit/start.bat`, dev key only outside production.
- The Browser pane blocks microphone and camera: test with two headless Chrome/Edge instances (`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`) driven over DevTools.
- Rooms texts live in `i18n/dictionaries/rooms/*` (key `rooms`, all of them); `Icon.jsx` has no emoji, add paths there.
- LiveKit `setMicrophoneEnabled` publishes before capture: a refused device throws unhandled errors. Capture first (`createLocalAudioTrack`), then `publishTrack`.
- `e.currentTarget` is null inside a lazy `setState` updater: read it into a const first (the More menu never opened).
- LiveKit detaches a track before `TrackUnsubscribed`: remove audio elements by `data-sid`, not by `detach()` result.
- Headless Chrome keeps YouTube buffering after a seek, even outside Soki; check seek sync by time, not by playback.
- Chessground `redrawAll()` after a resize leaves pieces off their squares: recreate the instance when the board size changes.
- Keyboard shortcuts: match `e.key` for Latin letters (AZERTY), `e.code` only as fallback.
- Same user in a second tab: the first is `duplicate`; it must not rejoin, send `leave` or beacon.
- Windows: renaming onto `data/*.json` can throw EPERM under load; `jsonStore` retries.
- Headless Edge here has extensions that cause hydration errors: not the app, use Chrome.

## 2026-12-12
- Unsaved work: use `useUnsaved(dirty, flush?)` / `useGuardedClose(dirty, close)` from `components/Unsaved.jsx`; programmatic nav goes through `confirmLeave`.
- A regex that removes a dictionary key must be scoped to its block (a bare `explore:` removal also hit `community.explore`).
- Admins = `backend/admin/admins.js`; their usernames are reserved. To test `/admin`, add a throwaway name there and remove it after.
- Color-blind modes are SVG filters on `html` (`components/VisionFilters.jsx`), so hardcoded colors are covered too.

## Windows app
- GNU build: keep `-Clink-self-contained=yes` in `desktop/src-tauri/.cargo/config.toml`, else WinLibs adds a second manifest.
- `webview2-com` / `windows-core` versions in Cargo.toml must match the ones `wry` uses.

## Phone layout
- Phone nav is four section sheets (`SectionSheet` / `BottomNav` in `AppShell.jsx`); a new page only needs a row in `routes.js` plus `nav.<key>` and `nav.hint_<key>` in the three dictionaries.
- Phone overrides sit in a `@media (max-width: 599px)` block at the end of each module. Rows wrap, they never scroll sideways.
- Frame rate cannot be measured in the Browser pane (it throttles): use headless Chrome over DevTools with `Emulation.setCPUThrottlingRate`.

## Android tools
- `sdkmanager.bat` (cmdline-tools 24) cuts `build-tools;37.0.0` apart at the `;`: install with `cmdline-tools\latest\bin\android.exe --sdk=<sdk> sdk install "build-tools;37.0.0"`.
- Android back closes the top `[role=dialog]` by sending it Escape: a new overlay needs both, or back leaves the page instead.

## offline
- Dev pages hydrate without the server only with `experimental.reactDebugChannel: false` (`next.config.mjs`).
- `public/sw.js` caches nothing by itself: `frontend/features/offline/store.js` renders `/offline?prepare=` in a hidden frame and saves what it loaded.
- The built-in Browser pane cannot register service workers: test offline with headless Chrome and a port forwarder you can cut.
- Nearby: native code is only a line transport; test the protocol with a fake `window.SokiNear` in two headless Chromes. New Android code must not use `java.util.function` (minSdk 21).

## dev directory
- README text there is untrusted: it is stored as an allow-listed tree and drawn by `features/dev/Readme.jsx`; never switch to raw HTML.
- Exams: a `"part"` title is plain text (no `**`); a `match` question needs `pairs`, so without an official correction write it as an open question.
- Concours: a file with `school` is a concours (`backend/concours/catalog.js`); `ExamPage.jsx` switches on `exam.school` (back link, title, no PDF/offline button). Drive answer sheets for old concours are handwritten and can be wrong: re-derive every answer. Many Drive PDFs are phone photos with no text: render pages with pymupdf (`dpi` 75-85) and read the PNGs. Figures: `{fig:"x.svg"}` resolves to `public/exams/<exam id>/x.svg`; SVGs must be valid XML (a duplicate attribute makes the image fail silently, check with an `Image()` load). Multi-answer QCM: `answer: ["a","c"]`. A new subject id needs `exams.subjects.<id>` in the 3 dictionaries and entries in `examStore.js` (`SUBJECT_ART/PICTURE/ICONS`). Marking: `exam.marking` (see README); a saved mark with `blank:true` means left blank, `f` may be negative; old saved marks stay valid. Run node scripts with cwd = Soki/ or `data/` gets recreated in the wrong folder.
- Dev server code check: `grep -a -o "CODE: [0-9]*" .next/dev/logs/next-development.log | tail -1` shows the newest email code when the dev server is not yours to read. Turbopack can serve a stale `backend/config.js` after an edit (new export `undefined`): define new constants next to their use or restart the dev server.
- Many source files are CRLF: multi-line string replaces with `\n` silently miss; use an editor that normalises line endings.
- Offline gate: any new offline code must go through `inApp()` (`features/offline/native.js`); `useInApp()` is false on the server, so app-only items appear after hydration. Simulate the app in the Browser pane with `window.SokiNear={call(){}}` then click links (client navigation).

## messages (2026-12-15)
- The no-emoji rule applies to Messages again: UI icons are `Icon` paths, the picker is stickers only, reactions are six drawn icons with server keys `REACTIONS` (`like` draws `thumbUp`). Typed text is never touched.
- Friend request bar: `conv.relation` (only when not friends) feeds `FriendBar.jsx`.
- A missing import in ANY client file makes the dev server answer 500 on every route, APIs included; in a shared folder wait and retry before debugging your own code.
- RTL: keep names, previews and sizes in `<bdi>` instead of `dir="auto"` on a block, which flips its alignment.
- `friendIdsOf` in `backend/social/friends.js` must stay exported and async (Set of ACCEPTED ids): the profile session uses it. Legacy friends (old DM / duels) are migrated once, marker row `{id:"meta"}` in `data/friends.json`.
- Windows curl mangles accents and emoji: test them from the browser (fetch), not curl.
- Voice: do not force `duration` through an Infinity trick; Chrome seeks blob webm fine and the hack aborts playback.
- Pixel stickers: size = whole device pixels per art pixel (`crispSize` in `Stickers.jsx`, DPR aware) with `image-rendering: pixelated`; never scale with CSS width alone.
- Voice waveform stays LTR in Arabic. Hydration: mic button is gated by `useClientReady()` (MediaRecorder check differs server/client).
- Call UI test without a mic: the Browser pane blocks getUserMedia, calls still connect (mute shown); a second account can drive the other side with curl on `/api/messages/call`.
- Dictionaries: `noCommunities:` exists in several blocks; anchor inserts on the NEXT key (messages.profile: `youBlocked`). Profile hero: `.page` is a container (`@container (max-width: 700px)`) because the sidebar, not the viewport, decides the width; chips use `min-height`, never a fixed height (Arabic wraps). Progress "a / b" needs `dir="ltr"` in RTL.
- LegalScreen.jsx imported a missing ./LegalLinks (every /legal page was 500) and en.js had unescaped quotes: after editing legal files, load /legal/privacy once.
- Long-running `next dev` can serve stale server modules after files are rewritten by shell/python scripts (old exports, ignored saves): test on a copy (`npm --prefix <copy> run dev -- --webpack -p 3111`, node_modules junction, empty `data/`; remove the junction with `rmdir` before deleting the copy) or restart it. Cookies are shared across localhost ports: use `127.0.0.1` in the Browser pane.
- Board tutor formulas: a model that writes four backslashes before a command makes KaTeX see line breaks and the command shown as plain letters (`fracd2q`); `latexOf` in `backend/ai/board/steps.js` collapses them.
- NerdyCat: `nerdycat-base` is the untrained Qwen (calls itself Soki AI, no Darija); chat must use `nerdycat`, board `nerdycat-raw`. A 504 used to be retried by `openRequest` (doubling the wait): retry is off for NerdyCat. Colab outputs live in an iframe: read the key from a zoomed screenshot and verify with curl.
- Browser pane on `127.0.0.1:3000` has no HMR (websocket fails): reload the page after each edit. CSS modules reject a lone `[data-x]` selector ("not pure") and a half-written import takes every route down with a 500 until the file exists.
- Reaction keys are validated in `reactionOf` (`backend/messages/messages.js`): drawn names or `s:<pack>/<nn>` through `validSticker`; new sticker pack = manifest + `PACKS` in `attachments.js`.
- NerdyCat tunnel: the free gradio.live link answers 404/502 for a moment now and then and cuts non-streaming calls at 60 s (504). Soki streams and retries those quick blips once (`TUNNEL_BLIPS` in `providers/index.js`). The full tutor `nerdycat` ignores the system prompt and takes 60-100 s on a T4; Darija in Latin letters is mapped to French request words first (`backend/ai/darija.js`).
- Board tutor: if its first GET fails, `TutorPanel` used to leave send disabled with no message; it now falls back to `/api/ai/status` and shows a retry notice.
- NerdyCat picture reading: two pictures at once each load the picture model on the T4 and jam the whole server (all requests hang, even "hi"); only a runtime restart fixes it. Never fire parallel test requests at it.
- `vision(model)` in `providers/index.js` must be true for every `nerdycat*` model, or `message()` drops the picture silently.
- Rooms API: join is `POST /api/rooms/[id] {action:"join"}`, chat is `POST /api/rooms/[id]/messages {body}`; official rooms keep old messages, use a fresh custom room for demos.

- Awtad (1 GB): `next build` on the server runs out of memory, ship `.next` in the zip; panel uploads can hang while the server runs, stop it first.
- `next start -H 0.0.0.0` puts 0.0.0.0 in `request.url`: build absolute URLs with `siteOrigin(request)` from `backend/config.js`.
- Awtad "node did not answer in time" = its node cannot write (uploads, new files); startup command field is capped at 120 characters.
- Awtad panel uploads are queued and can take minutes each: do not reload the page until they appear in the tree.
- After removing a module, a missing named import only shows as a 500 at runtime: open every page once.
- Desktop `cargo check` needs `C:\Users\hp\winlibs\mingw64\bin` on PATH (dlltool).
- JSXGraph resizeContainer writes a fixed px size on the board; keep resize disabled and dontset true in features/lab/graph/Graph.jsx
- Client files must not import `backend/courses/catalog.js` or `tds.js`: they bundle every lesson. Pass colour and titles from the server page.

## lab bench (2026-12-24)
- `Array.from({ length }, fn)` gives `fn` only (value, index): no third argument. It broke a 3D scene silently.
- A `build()` error in 3D only shows as an empty stage. Test every scene with a fake kit in node before opening the browser.

## code editor, Old CF, review (2026-12-25)
- Editor engines compile to synchronous JS in a worker: Stop = terminate, input = run again with the lines given so far. No `await` in generated code.
- Browser tools that insert text send no keydown: brackets are not auto-closed there. Not a bug.
- Section texts live in several files (`admin/`, main dictionary): join them with `dictionaries/merge.js`, a plain spread hides labels.
- Links to a section that admin can switch off need `data-part="tds|finals|lab|ai|challenges|together|easy|arena"` (rule in `AppShell.module.css`).
- Before pruning dictionary keys look for keys built with + or `${}` (`chat.call.ended` + kind).
- `generateMetadata` with a missing import passes the build and gives a 500 at runtime.
- Two choices printed identical on a paper are kept, with `either` and a `note`.

## live, Together, apps (2026-12-26)
- `backend/live/hub.js` keeps everything in `globalThis.__sokiLive`: one Node process only, no cluster.
- The room page is an iframe of the site; inside it `window.parent.__sokiRoom` gives the room. Shared answers go through `useSharedState` in `frontend/live/shared.js`.
- Mouse position is saved as a path of child indexes from `main` plus a ratio (`frontend/live/anchor.js`), never pixels. Hidden blocks fall back to their parent.
- A section off by default needs `off: true` in `backend/admin/features.js` and is also closed in `proxy.js` when never saved.
- Every push goes through `sendPush`, which also wakes the Android app (`backend/notifications/bell.js`).
- A new function added to a backend file sometimes needs a dev server restart ("is not a function").
- TD and CF answers stay in the browser, so the admin page cannot show them.
- The quizzes, extra exercises and easy lessons are in `backend/courses/content/{quiz,more,easy}/`; `quizMaker.js` checks them.
