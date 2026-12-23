# notifications

Uses: auth, core, messages, planner

- `app/api/notifications/device/route.js` (18) GET /api/notifications/device
- `app/api/notifications/push/route.js` (23) GET/POST/DELETE /api/notifications/push
- `app/api/notifications/route.js` (25) GET/POST/DELETE /api/notifications
- `backend/notifications/clock.js` (15) startPushClock:4
- `backend/notifications/deliver.js` (24) translate:9 languageOf:15 deliver:17 | data: users
- `backend/notifications/notifications.js` (124) publicNotification:12 syncNotifications:59 listNotifications:66 markRead:75 clearNotifications:82 exportNotifications:86 pushSocial:91 forgetActor:114 +1 | data: notifications
- `backend/notifications/webpush.js` (122) publicKey:32 validEndpoint:34 encrypt:43 subscribe:66 unsubscribe:78 deleteUserPush:85 subscribedUsers:99 sendPush:101 | data: pushSubs,sessions
