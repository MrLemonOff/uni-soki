# notifications

Uses: auth, core, live, messages, planner

- `app/api/notifications/device/route.js` (32) GET /api/notifications/device
- `app/api/notifications/push/route.js` (23) GET/POST/DELETE /api/notifications/push
- `app/api/notifications/route.js` (25) GET/POST/DELETE /api/notifications
- `backend/notifications/bell.js` (23) ring:3 waitForRing:7
- `backend/notifications/clock.js` (15) startPushClock:4
- `backend/notifications/deliver.js` (26) translate:10 languageOf:16 deliver:18 | data: users
- `backend/notifications/notifications.js` (124) publicNotification:12 syncNotifications:59 listNotifications:66 markRead:75 clearNotifications:82 exportNotifications:86 pushSocial:91 forgetActor:114 +1 | data: notifications
- `backend/notifications/webpush.js` (124) publicKey:33 validEndpoint:35 encrypt:44 subscribe:67 unsubscribe:79 deleteUserPush:86 subscribedUsers:100 sendPush:102 | data: pushSubs,sessions
