# whiteboard

Uses: admin, auth, components, core, i18n, notifications, social, soki-ai

- `app/(app)/invite/board/[code]/page.jsx` (16) metadata:6 JoinPage:8
- `app/(app)/whiteboard/[id]/page.jsx` (21) generateMetadata:6 BoardPage:13
- `app/(app)/whiteboard/page.jsx` (14) metadata:6 WhiteboardPage:8
- `app/api/boards/[id]/invite/route.js` (32) GET/POST/DELETE /api/boards/[id]/invite
- `app/api/boards/[id]/preview/route.js` (25) GET/PUT /api/boards/[id]/preview
- `app/api/boards/[id]/route.js` (47) GET/PUT/PATCH/DELETE /api/boards/[id]
- `app/api/boards/[id]/tutor/route.js` (69) GET/POST/DELETE /api/boards/[id]/tutor
- `app/api/boards/join/route.js` (13) POST /api/boards/join
- `app/api/boards/route.js` (22) GET/POST /api/boards
- `backend/boards/boards.js` (207) MAX_BOARDS:12 MAX_SCENE_BYTES:13 isBoardId:19 cleanName:21 publicBoard:25 roleOf:29 canEdit:35 listBoards:37 +12 | data: boards,users
- `backend/boards/invites.js` (170) PRIVACY:10 ROLES:11 touchPresence:16 inviteLink:30 getInviteState:46 ownerAction:76 leaveBoard:120 previewInvite:130 +2 | data: users,conversations,boards
- `frontend/features/whiteboard/Board.jsx` (256) Board:37
- `frontend/features/whiteboard/BoardsScreen.jsx` (389) BoardsScreen:51
- `frontend/features/whiteboard/InviteDialog.jsx` (246) InviteDialog:34
- `frontend/features/whiteboard/JoinScreen.jsx` (54) JoinScreen:12
- `frontend/features/whiteboard/tutor/context.js` (120) loadBoardFonts:9 selectionCount:48 readBoard:55 PICK_COLORS:92 pickCandidates:94 markPicks:103 clearPicks:111 selectIds:117
- `frontend/features/whiteboard/tutor/draw.js` (467) COLORS:4 isRtl:17 wrap:27 path:71 box:77 buildBlock:439 markShape:446 markNote:464 +1
- `frontend/features/whiteboard/tutor/latex.js` (192) latexImage:172
- `frontend/features/whiteboard/tutor/layout.js` (183) boundsOf:9 unionOf:18 unionElements:25 createLayout:31
- `frontend/features/whiteboard/tutor/player.js` (272) viewOf:7 scrollTo:15 createPlayer:41 removeExplanation:261 showStep:268
- `frontend/features/whiteboard/tutor/TutorPanel.jsx` (430) TutorPanel:29
- `frontend/features/whiteboard/WhiteboardScreen.jsx` (31) WhiteboardScreen:22
