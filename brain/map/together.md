# together

Uses: auth, components, core, courses, embeds, finals, i18n, lab, live, messages, notifications, site, social, whiteboard

- `app/(app)/together/[id]/page.jsx` (20) generateMetadata:10 RoomPage:12 | data: users
- `app/(app)/together/join/[code]/page.jsx` (19) generateMetadata:8 JoinPage:10 | data: users
- `app/(app)/together/page.jsx` (16) generateMetadata:8 TogetherPage:10
- `app/api/together/[id]/board/route.js` (12) POST /api/together/[id]/board
- `app/api/together/[id]/invite/route.js` (12) POST /api/together/[id]/invite
- `app/api/together/[id]/route.js` (36) GET/PATCH/DELETE /api/together/[id] | data: users
- `app/api/together/join/route.js` (18) POST /api/together/join
- `app/api/together/route.js` (17) GET/POST /api/together
- `app/api/together/search/route.js` (28) GET /api/together/search
- `app/api/together/site/route.js` (10) GET /api/together/site
- `backend/together/catalog.js` (22) pickList:9
- `backend/together/extras.js` (87) joinLink:10 inviteFriend:12 shareBoard:23 roomBoard:38 iceServers:55 canSearchVideos:64 searchVideos:66 searchWeb:76 | data: boards
- `backend/together/rooms.js` (340) MAX_MEMBERS:14 COVERS:19 cleanCode:27 channelOf:46 memberOf:49 canLead:50 getRoom:52 shapeRoom:62 +13 | data: together,users,boards
- `frontend/features/together/Dialogs.jsx` (161) roomError:14 InviteDialog:20 SettingsDialog:31 TimerDialog:98 RoomTimer:127
- `frontend/features/together/Lobby.jsx` (211) Lobby:55 JoinRoom:169
- `frontend/features/together/Panels.jsx` (167) ChatPanel:16 NotesPanel:42 Progress:96 PeoplePanel:109
- `frontend/features/together/Picker.jsx` (85) Picker:19
- `frontend/features/together/Room.jsx` (531) Room:64
- `frontend/features/together/useRoom.js` (57) useRoom:8
- `frontend/features/together/voice.js` (265) createVoice:8
- `frontend/features/together/Watch.jsx` (339) VideoPlayer:36 WatchPanel:178
