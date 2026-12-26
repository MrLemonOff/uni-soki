import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { waitForRing } from "@/backend/notifications/bell.js";
import { listNotifications } from "@/backend/notifications/notifications.js";
import { languageOf, translate } from "@/backend/notifications/deliver.js";
import { unreadSummary } from "@/backend/messages/messages.js";

const WAIT_MS = 45_000;

async function read(user) {
  const [notes, unread, lang] = await Promise.all([listNotifications(user.id), unreadSummary(user), languageOf(user.id)]);
  const items = notes.filter((n) => !n.read).slice(0, 5).map((n) => ({ id: n.id, title: n.title, body: translate(lang, `notif.${n.body}`, n.vars ?? {}), href: n.href }));
  for (const c of unread.items.slice(0, 5)) {
    const raw = String(c.text ?? "");
    const text = (/^(https?:\/\/|\/[a-z])\S*$/.test(raw.trim()) ? translate(lang, "embed.preview") : raw.slice(0, 160)) || translate(lang, "messages.notifPhoto");
    items.push({ id: `msg-${c.id}-${c.seq}`, title: c.title || translate(lang, "messages.title"), body: c.group && c.by ? `${c.by}: ${text}` : text, href: `/messages/${c.id}` });
  }
  return { items, v: items.map((i) => i.id).join(",") || "none" };
}

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const known = new URL(request.url).searchParams.get("v");
  let now = await read(auth.user);
  if (known !== null && known === now.v) {
    await waitForRing(auth.user.id, WAIT_MS, request.signal);
    now = await read(auth.user);
  }
  return json({ ok: true, ...now });
}
