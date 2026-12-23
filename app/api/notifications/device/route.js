import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { listNotifications } from "@/backend/notifications/notifications.js";
import { languageOf, translate } from "@/backend/notifications/deliver.js";
import { unreadSummary } from "@/backend/messages/messages.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const [notes, unread, lang] = await Promise.all([listNotifications(auth.user.id), unreadSummary(auth.user), languageOf(auth.user.id)]);
  const items = notes.filter((n) => !n.read).slice(0, 5).map((n) => ({ id: n.id, title: n.title, body: translate(lang, `notif.${n.body}`, n.vars ?? {}), href: n.href }));
  for (const c of unread.items.slice(0, 5)) {
    const text = String(c.text ?? "").slice(0, 160) || translate(lang, "messages.notifPhoto");
    items.push({ id: `msg-${c.id}-${c.seq}`, title: c.title || translate(lang, "messages.title"), body: c.group && c.by ? `${c.by}: ${text}` : text, href: `/messages/${c.id}` });
  }
  return json({ ok: true, items });
}
