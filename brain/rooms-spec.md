# Rooms rework: spec

The owner calls the current Rooms broken: errors in scripts and UI, and "silent" mode is dumb. Full rework. Take the patterns of Discord, Google Meet, Zoom and FaceTime. Quality over feature count: a control that does not work is worse than no control.

Old code backup (read only): `C:\Users\hp\Desktop\Soki\rooms-backup-2026-12-13\`.

## Seen broken (reproduce, then make impossible)

- Opening a side panel (radio, people, ...) narrows the call column and clips the bar: mic, camera, screen share and Leave vanish.
- On a phone a panel covers the whole call, with no mic or Leave.
- Joining takes several seconds with only a "..." button and no feedback.
- Every room, including new private ones, is "Silencieuse": mic refused by design.
- After closing a dialog or panel, an invisible layer sometimes swallows the next click (check).
- The bar is 11 unlabelled icons; host controls and sound look alike.
- `.next/dev/logs/next-development.log` has hydration mismatch errors (find whether Rooms causes any).
- Not looked at yet, so audit them: chat, people and host actions, chess, YouTube, browser together, radio playback, timer, stats, dialogs, Arabic, the join-by-code page.

## Remove

- Silent mode: from data, server rules, UI, filters, texts in en/fr/ar, legal texts, README. Old stored rooms with `mode: "silent"` must behave as normal rooms.

## Design

1. **Lobby** (`/rooms`): live rooms first, with who is inside; official rooms with fixed names; one "New room" button (name, subject, private or public, nothing more); join by code; screen time link.
2. **Green room** before joining (Meet): camera preview, mic level, device choice, mic and camera off by default, one Join button with a visible connecting state. A refused or missing device never blocks joining and says what to do.
3. **Call screen** takes the whole window (site sidebar and header hidden), dark stage.
   - Bottom bar never clips at any width: mic, camera, screen share, hand, reactions, More, Leave (red, always visible). Right side: People, Chat, Activities. Labels or tooltips on everything. Phone: mic, camera, hand, More, Leave; the rest inside More.
   - One side panel at a time; it shrinks the stage, never the bar. Phone: bottom sheet that leaves the bar usable.
   - Grid sizes tiles to fit (like Meet), pages after 9 (4 on phone), spotlight for screen share and activities with a filmstrip, pin, speaking ring, name and muted badge on tiles, avatar when camera off.
   - Shortcuts: M mic, V camera, H hand, hold Space to talk when push to talk is on.
   - Toasts: someone joined or left, you were muted by the host, "you are muted" when speaking muted, reconnecting, device errors.
4. **The call survives navigation** (Discord): leaving the page keeps the call with a small floating bar (room name, mic, camera, return, leave). One room at a time.
5. **People panel**: everyone with mic and camera state, raised hands on top; my volume and mute-for-me per person; host and moderators get a menu (mute, camera off, stop share, deafen, remove, ban, make moderator, transfer ownership).
6. **Host settings**: one plain panel: who can speak, use camera, share, start activities, control radio; lock room; mute all. Everyone / host and moderators.
7. **Sound and video settings**: devices, output, room volume, mic test, noise suppression, echo cancellation, auto gain, push to talk, video quality, radio volume, mute radio for me. Hide what the browser cannot do.
8. **Activities** (Discord style): YouTube together (synced), Chess together, Browser together (say plainly when a site blocks embedding). The activity takes the stage, one at a time, the starter or host can end it.
9. **Radio**: small now-playing strip plus search and station list; survives panel closing.
10. **Study timer** and **screen time stats** stay, tidied.

## Keep

LiveKit (`tools/livekit/`), server-side enforcement of every rule, room closes when empty, the owner's existing `data/*.json`, Soki cat PNG icons, en/fr/ar, color vision themes.

## Done means

Tested with fake media devices in two real browser instances (not only the app's preview pane), at 1280, 768 and 375 px, in Arabic too: join, hear each other (track received and audio level moving), camera, screen share, every host action, transfer, room closing, every activity, radio, leaving and coming back, server restart or LiveKit down. No console errors, no server errors.
