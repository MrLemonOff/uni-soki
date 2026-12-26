# core

Uses: account, auth, notifications

- `backend/activity/screenTime.js` (66) SCREEN_SECTIONS:8 getScreenTime:20 getScreenDetail:24 addScreenTime:29 deleteScreenTime:60 | data: screenTime
- `backend/activity/studyDays.js` (175) RESTORES_PER_MONTH:6 studyDay:12 recordStudy:60 restoreStreak:109 getStreak:146 exportStudyDays:163 deleteStudyDays:169 | data: studyDays
- `backend/config.js` (24) SECURE_COOKIES:2 SESSION_COOKIE:3 SESSION_DAYS:4 LANGUAGES:7 THEMES:8 PALETTES:9 PREF_COOKIES:10 DEFAULT_PREFS:11 +8
- `backend/db/jsonStore.js` (63) readAll:47 mutate:52
- `backend/http.js` (11) json:3 fail:5 unauthorized:8 readBody:10
- `frontend/lib/api.js` (20) getJSON:15 postJSON:16 patchJSON:17 putJSON:18 deleteJSON:19
- `frontend/lib/avatar.js` (34) DEFAULT_COLORS:1 isDefault:17 randomDefault:18 defaultColors:19 avatarSrc:22 checkImageFile:29
- `frontend/lib/format.js` (27) formatDate:1 parseDevice:9
- `frontend/lib/graphMath.js` (243) compile:65 splitTop:175 parseRow:191 formatNumber:238
- `frontend/lib/mathText.js` (132) repairLatex:10 plainMath:40 splitMath:111
- `frontend/lib/notify.js` (96) notifySupported:13 notifyEnabled:21 refreshNotify:42 startNotify:49 enableNotify:57 disableNotify:70 showNotification:82
- `frontend/lib/prefs.js` (33) PREF_COOKIES:2 setCookie:4 applyPalette:8 applyTheme:14 applyVision:20 saveToAccount:26
- `frontend/lib/smoothScroll.js` (31) smoothScrollTo:5
- `frontend/lib/study.js` (6) filiereLabel:3 studyText:5
- `frontend/lib/useScreenTime.js` (69) localDay:8 sectionOf:15 useScreenTime:21
