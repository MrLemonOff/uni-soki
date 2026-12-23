const SHELL = "/offline";

const FALLBACK = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soki</title><body style="font:16px system-ui;background:#111416;color:#e2e2e5;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><p>Offline · Hors ligne · دون اتصال</p>';

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function page(request, url) {
  try {
    return await fetch(request);
  } catch {
    const shell = await caches.match(SHELL, { ignoreVary: true });
    if (!shell) return new Response(FALLBACK, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
    if (url.pathname === SHELL) return shell;
    return Response.redirect(`${SHELL}?p=${encodeURIComponent(url.pathname)}`, 302);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  if (request.mode === "navigate") return event.respondWith(page(request, url));
  if (request.headers.has("rsc") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/api/") && !url.pathname.startsWith("/api/studio/images/")) return;
  event.respondWith(fetch(request).catch(async () => (await caches.match(request, { ignoreVary: true })) || Response.error()));
});

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {}
  const href = message.href || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((tabs) => {
      if (href.startsWith("/messages/") && tabs.some((tab) => tab.visibilityState === "visible" && new URL(tab.url).pathname === href)) return;
      return self.registration.showNotification(message.title || "Soki", { body: message.body || "", icon: "/icon.png", tag: message.id, data: { href } });
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.href || "/", location.origin);
  if (target.origin !== location.origin) return;
  event.waitUntil(
    (async () => {
      const [tab] = await self.clients.matchAll({ type: "window" });
      if (!tab) return self.clients.openWindow(target.href);
      await tab.focus();
      return tab.navigate(target.href).catch(() => self.clients.openWindow(target.href));
    })(),
  );
});
