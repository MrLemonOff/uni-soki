# whiteboard

Uses: admin, auth, components, core, i18n, live, messages, notifications, site, social, soki-ai

- `app/(app)/invite/board/[code]/page.jsx` (17) generateMetadata:7 JoinPage:9
- `app/(app)/whiteboard/[id]/page.jsx` (22) generateMetadata:7 BoardPage:14
- `app/(app)/whiteboard/page.jsx` (15) generateMetadata:7 WhiteboardPage:9
- `app/api/boards/[id]/invite/route.js` (32) GET/POST/DELETE /api/boards/[id]/invite
- `app/api/boards/[id]/preview/route.js` (25) GET/PUT /api/boards/[id]/preview
- `app/api/boards/[id]/route.js` (47) GET/PUT/PATCH/DELETE /api/boards/[id]
- `app/api/boards/[id]/tutor/route.js` (69) GET/POST/DELETE /api/boards/[id]/tutor
- `app/api/boards/join/route.js` (13) POST /api/boards/join
- `app/api/boards/route.js` (22) GET/POST /api/boards
- `backend/boards/boards.js` (223) MAX_BOARDS:12 MAX_SCENE_BYTES:13 isBoardId:19 cleanName:21 publicBoard:25 roleOf:29 canEdit:35 listBoards:37 +12 | data: boards,users
- `backend/boards/invites.js` (178) PRIVACY:13 ROLES:14 touchPresence:19 inviteLink:33 getInviteState:49 ownerAction:79 leaveBoard:128 previewInvite:138 +2 | data: users,conversations,boards
- `frontend/features/whiteboard/Board.jsx` (282) Board:59
- `frontend/features/whiteboard/BoardsScreen.jsx` (389) BoardsScreen:51
- `frontend/features/whiteboard/InviteDialog.jsx` (246) InviteDialog:34
- `frontend/features/whiteboard/JoinScreen.jsx` (54) JoinScreen:12
- `frontend/features/whiteboard/tutor/context.js` (120) loadBoardFonts:9 selectionCount:48 readBoard:55 PICK_COLORS:92 pickCandidates:94 markPicks:103 clearPicks:111 selectIds:117
- `frontend/features/whiteboard/tutor/draw.js` (467) COLORS:4 isRtl:17 wrap:27 path:71 box:77 buildBlock:439 markShape:446 markNote:464 +1
- `frontend/features/whiteboard/tutor/latex.js` (192) latexImage:172
- `frontend/features/whiteboard/tutor/layout.js` (183) boundsOf:9 unionOf:18 unionElements:25 createLayout:31
- `frontend/features/whiteboard/tutor/player.js` (272) viewOf:7 scrollTo:15 createPlayer:41 removeExplanation:261 showStep:268
- `frontend/features/whiteboard/tutor/TutorPanel.jsx` (430) TutorPanel:29
- `frontend/features/whiteboard/useBoardLive.js` (186) useBoardLive:15
- `frontend/features/whiteboard/WhiteboardScreen.jsx` (31) WhiteboardScreen:22
