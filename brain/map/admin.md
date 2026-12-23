# admin

Uses: auth, challenges, components, core, courses, i18n, legal, messages, offline, planner, whiteboard

- `app/(app)/admin/page.jsx` (16) metadata:7 AdminPage:9
- `app/api/admin/content/route.js` (18) GET/DELETE /api/admin/content
- `app/api/admin/keys/route.js` (26) GET/POST/DELETE /api/admin/keys
- `app/api/admin/log/route.js` (9) GET /api/admin/log
- `app/api/admin/route.js` (22) GET/PATCH /api/admin
- `app/api/admin/users/[id]/route.js` (25) GET/PATCH/POST /api/admin/users/[id]
- `app/api/admin/users/route.js` (11) GET /api/admin/users
- `backend/admin/admin.js` (179) overview:35 listUsers:63 userDetail:75 editUser:97 userAction:142 listContent:156 removeContent:168 | data: users
- `backend/admin/admins.js` (18) adminAccounts:6 isAdminName:12 isAdmin:17
- `backend/admin/features.js` (27) FEATURES:1 AI_PAGE:15 AI_PROVIDERS:17 featureOfPath:22 featureOfHref:26
- `backend/admin/guard.js` (9) getAdmin:4
- `backend/admin/site.js` (215) maintenanceActive:53 legalVersionOf:56 getSite:58 currentLegalVersion:63 offFeatures:67 offProviders:68 publicStatus:70 saveSection:170 +2 | data: site,adminLog
- `frontend/features/admin/AdminScreen.jsx` (96) AdminScreen:32
- `frontend/features/admin/Content.jsx` (74) Content:14
- `frontend/features/admin/Keys.jsx` (84) Keys:12
- `frontend/features/admin/Legal.jsx` (48) Legal:18
- `frontend/features/admin/LogList.jsx` (27) LogList:8
- `frontend/features/admin/Logs.jsx` (41) Logs:11
- `frontend/features/admin/logText.js` (43) logLabel:1 logDetail:31
- `frontend/features/admin/Maintenance.jsx` (42) Maintenance:15
- `frontend/features/admin/Overview.jsx` (64) Overview:14
- `frontend/features/admin/parts.jsx` (140) Card:14 Toggle:28 Field:41 Confirm:53 useCard:79
- `frontend/features/admin/Settings.jsx` (134) Settings:123
- `frontend/features/admin/UserDialog.jsx` (207) UserDialog:26
- `frontend/features/admin/Users.jsx` (87) Users:14
