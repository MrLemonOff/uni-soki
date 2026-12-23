# challenges

Uses: auth, components, core, courses, i18n, messages, notifications, people, social

- `app/(app)/challenges/daily/page.jsx` (14) metadata:6 DailyPage:8
- `app/(app)/challenges/duels/[id]/page.jsx` (20) metadata:9 DuelPage:11
- `app/(app)/challenges/duels/page.jsx` (6) DuelsPage:3
- `app/(app)/challenges/leaderboard/page.jsx` (15) metadata:7 LeaderboardPage:9
- `app/(app)/challenges/page.jsx` (15) metadata:6 ChallengesPage:8
- `app/(app)/challenges/practice/page.jsx` (13) metadata:6 PracticePage:8
- `app/(app)/challenges/sprint/page.jsx` (16) metadata:6 SprintPage:8
- `app/api/challenges/attempts/[id]/answer/route.js` (13) POST /api/challenges/attempts/[id]/answer
- `app/api/challenges/attempts/[id]/route.js` (13) GET /api/challenges/attempts/[id]
- `app/api/challenges/daily/route.js` (18) GET/POST /api/challenges/daily
- `app/api/challenges/duels/[id]/answer/route.js` (13) POST /api/challenges/duels/[id]/answer
- `app/api/challenges/duels/[id]/route.js` (25) GET/POST /api/challenges/duels/[id]
- `app/api/challenges/duels/route.js` (20) GET/POST /api/challenges/duels
- `app/api/challenges/leaderboard/route.js` (11) GET /api/challenges/leaderboard
- `app/api/challenges/practice/route.js` (18) GET/POST /api/challenges/practice
- `app/api/challenges/route.js` (10) GET /api/challenges
- `app/api/challenges/sprint/[id]/route.js` (31) GET/PATCH/POST /api/challenges/sprint/[id]
- `app/api/challenges/sprint/route.js` (18) GET/POST /api/challenges/sprint
- `backend/challenges/bank.js` (180) hashText:7 seededShuffle:22 randomShuffle:32 poolOf:52 sourceKey:63 describeSource:65 trackSources:74 resolveRef:80 +5
- `backend/challenges/challenges.js` (483) ATTEMPTS:12 STATS:13 DAILY_SIZE:16 PRACTICE_SIZE:17 SPRINT_SIZE:18 SPRINT_MS:19 SPRINT_GRACE_MS:20 userTrack:28 +21 | data: challengeDaily,challengeAttempts,challengeStats,conversations,duels,users
- `backend/challenges/days.js` (67) todayIso:8 isIsoDay:10 shiftDay:12 weekdayIndex:17 weekStart:22 dayNumber:24 nextMidnight:29 runEndingAt:36 +2
- `backend/challenges/duels.js` (385) DUEL_SIZE:14 DUEL_WINDOW_MS:15 MAX_OPEN:16 MAX_PER_DAY:17 duelGate:31 decideWinner:43 settleRows:61 settleDuels:104 +9 | data: conversations,users,duels
- `backend/challenges/home.js` (22) challengesHome:7
- `backend/challenges/runs.js` (61) PER_QUESTION_CAP_MS:3 newRun:5 summarize:9 serve:22 answerRun:27 reviewItems:45 runView:52
- `frontend/features/challenges/Badges.jsx` (223) BadgeArt:159 BadgeStrip:172
- `frontend/features/challenges/ChallengesHome.jsx` (217) ChallengesHome:119
- `frontend/features/challenges/DailyScreen.jsx` (134) DailyScreen:19
- `frontend/features/challenges/DuelScreen.jsx` (223) DuelScreen:58
- `frontend/features/challenges/LeaderboardScreen.jsx` (121) BoardRows:16 LeaderboardScreen:44
- `frontend/features/challenges/NewDuelDialog.jsx` (133) NewDuelDialog:14
- `frontend/features/challenges/parts.jsx` (282) fmtTime:12 useNow:21 Countdown:31 subjectLabel:48 useQuizKeys:53 SubjectDot:77 Person:85 ScoreRing:122 +5
- `frontend/features/challenges/PracticeScreen.jsx` (178) PracticeScreen:45
- `frontend/features/challenges/RunPlayer.jsx` (135) RunPlayer:15
- `frontend/features/challenges/RunResult.jsx` (58) RunResult:11
- `frontend/features/challenges/SprintScreen.jsx` (445) SprintScreen:367
