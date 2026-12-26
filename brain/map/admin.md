# admin

Uses: account, auth, challenges, components, core, courses, i18n, legal, live, messages, offline, planner, site, social, together, whiteboard

- `app/(app)/admin/page.jsx` (17) generateMetadata:8 AdminPage:10
- `app/api/admin/content/route.js` (18) GET/DELETE /api/admin/content
- `app/api/admin/keys/route.js` (36) GET/POST/DELETE /api/admin/keys | data: users
- `app/api/admin/log/route.js` (9) GET /api/admin/log
- `app/api/admin/route.js` (22) GET/PATCH /api/admin
- `app/api/admin/users/[id]/route.js` (25) GET/PATCH/POST /api/admin/users/[id]
- `app/api/admin/users/route.js` (11) GET /api/admin/users
- `backend/admin/admin.js` (176) overview:37 listUsers:66 userDetail:80 editUser:94 userAction:139 listContent:153 removeContent:165 | data: users
- `backend/admin/admins.js` (18) adminAccounts:6 isAdminName:12 isAdmin:17
- `backend/admin/features.js` (31) FEATURES:1 AI_PAGE:19 AI_PROVIDERS:21 featureOfPath:26 featureOfHref:30
- `backend/admin/guard.js` (9) getAdmin:4
- `backend/admin/people.js` (94) where:17 glance:25 portrait:37
- `backend/admin/site.js` (215) maintenanceActive:53 legalVersionOf:56 getSite:58 currentLegalVersion:63 offFeatures:67 offProviders:68 publicStatus:70 saveSection:170 +2 | data: site,adminLog
- `frontend/features/admin/AdminScreen.jsx` (98) AdminScreen:32
- `frontend/features/admin/Content.jsx` (74) Content:14
- `frontend/features/admin/Keys.jsx` (100) Keys:15
- `frontend/features/admin/Legal.jsx` (48) Legal:18
- `frontend/features/admin/LogList.jsx` (27) LogList:8
- `frontend/features/admin/Logs.jsx` (41) Logs:11
- `frontend/features/admin/logText.js` (43) logLabel:1 logDetail:31
- `frontend/features/admin/Maintenance.jsx` (42) Maintenance:15
- `frontend/features/admin/Overview.jsx` (64) Overview:14
- `frontend/features/admin/parts.jsx` (140) Card:14 Toggle:28 Field:41 Confirm:53 useCard:79
- `frontend/features/admin/Settings.jsx` (132) Settings:121
- `frontend/features/admin/UserPanel.jsx` (390) UserPanel:167
- `frontend/features/admin/Users.jsx` (106) Users:17
