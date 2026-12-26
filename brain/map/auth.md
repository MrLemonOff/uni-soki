# auth

Uses: admin, arena, challenges, components, core, courses, i18n, live, messages, notifications, planner, social, soki-ai, together, whiteboard

- `app/api/auth/available/route.js` (14) POST /api/auth/available
- `app/api/auth/login/route.js` (39) POST /api/auth/login
- `app/api/auth/logout/route.js` (10) POST /api/auth/logout
- `app/api/auth/me/route.js` (9) GET /api/auth/me
- `app/api/auth/signup/route.js` (38) POST /api/auth/signup
- `backend/auth/avatars.js` (56) randomDefault:10 defaultChoice:14 saveUpload:28 deleteUploadFile:43 readUploadFile:48
- `backend/auth/currentUser.js` (65) getAuth:7 getCurrentUser:16 setSessionCookie:21 readSessionToken:32 clearSessionCookie:37 setPrefCookies:42 readPrefCookies:54
- `backend/auth/deleteAccount.js` (52) deleteAccount:26
- `backend/auth/filieres.js` (30) SEMESTERS:1 LEVELS:3 FILIERE_GROUPS:5 TRACK_OF:7 levelKey:9 filiereIds:11 isOpenFiliere:13 isOpenLevel:15 +6
- `backend/auth/password.js` (33) hashPassword:16 verifyPassword:22
- `backend/auth/rateLimit.js` (40) isLocked:5 recordFailure:15 clientIp:24 tooMany:30 clearFailures:36
- `backend/auth/sessions.js` (67) createSession:10 getSession:29 listSessions:37 deleteSession:51 deleteSessionById:57 deleteUserSessions:61 | data: sessions
- `backend/auth/signin.js` (12) startSession:5
- `backend/auth/signupKeys.js` (53) KEY_RE:6 MAX_BATCH:7 cleanKey:11 createKeys:13 listKeys:26 claimKey:31 settleKey:40 removeKey:47 | data: signupKeys
- `backend/auth/studyHistory.js` (90) listFrozen:13 hasFreezable:56 changeStudy:60 unfreezeStudy:71 exportStudyHistory:79 deleteStudyHistory:84 | data: studyHistory
- `backend/auth/users.js` (175) publicUser:13 findUserById:37 checkTaken:42 createUser:60 updateUser:94 setPassword:110 deleteUser:115 checkPassword:119 +1 | data: users
- `backend/auth/validation.js` (98) cleanUsername:8 cleanName:9 validateUsername:11 validateDisplayName:17 validatePassword:23 normalizeStudy:29 studyErrors:33 normalizeSignup:39 +3
- `frontend/features/auth/AuthMascot.jsx` (122) AuthMascot:22
- `frontend/features/auth/AuthScreen.jsx` (89) AuthScreen:33
- `frontend/features/auth/LoginForm.jsx` (144) LoginForm:17
- `frontend/features/auth/SignupFlow.jsx` (221) SignupFlow:22
