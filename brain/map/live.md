# live

Uses: admin, auth, components, core, courses, i18n, messages, notifications, social, together, whiteboard

- `app/api/live/code/[id]/route.js` (18) GET/POST /api/live/code/[id]
- `app/api/live/code/route.js` (11) POST /api/live/code
- `app/api/live/join/route.js` (12) POST /api/live/join
- `app/api/live/route.js` (65) GET /api/live
- `app/api/live/send/route.js` (15) POST /api/live/send
- `backend/live/actions.js` (182) mayJoin:50 joinPerson:64 act:106 callFriend:176 | data: users
- `backend/live/code.js` (80) codeLink:16 codeSession:18 openCode:24 canCode:37 codeState:46 codeAction:54 deleteUserCode:77 | data: codeshares,users
- `backend/live/colors.js` (2) ROOM_COLORS:1
- `backend/live/hub.js` (125) connOf:10 connsOf:11 membersOf:12 isLive:13 onGone:14 toTab:29 toUser:35 toChannel:39 +10
- `backend/live/ot.js` (126) baseLength:18 validOps:20 diffOps:22 applyOps:37 compose:51 transform:80 moveIndex:113
- `backend/live/places.js` (68) cleanPath:11 describe:22 openPath:58 shared:60 publicPlace:62
- `backend/live/spaces.js` (84) snapshot:26 setValue:32 openDoc:44 editDoc:56 clearView:79 dropSpace:83
- `frontend/live/anchor.js` (56) anchorOf:8 elementAt:29 pointOf:43
- `frontend/live/live.js` (335) inFrame:303 getLive:330
- `frontend/live/LiveCursors.jsx` (209) colorOf:16 LiveCursors:20
- `frontend/live/LiveProvider.jsx` (177) useVisit:21 LiveProvider:123
- `frontend/live/RoomLayer.jsx` (201) RoomLayer:187
- `frontend/live/roomView.js` (68) roomStore:10 setRoomView:30 setRoomMarks:37 useRoomView:55 useRoomMarks:62
- `frontend/live/shared.js` (221) useSpace:8 useSharedState:41 useSharedText:108 useRoomProgress:211
- `frontend/live/Status.jsx` (16) Status:7
- `frontend/live/useLive.js` (44) useLiveEvent:8 useLiveOnline:14 usePeers:22 useChannel:34
- `frontend/live/where.js` (19) placeText:3 usePlaceText:15
