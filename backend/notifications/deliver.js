import ar from "../../frontend/i18n/dictionaries/ar.js";
import fr from "../../frontend/i18n/dictionaries/fr.js";
import en from "../../frontend/i18n/dictionaries/en.js";
import { readAll } from "../db/jsonStore.js";
import { toUser } from "../live/hub.js";
import { sendPush } from "./webpush.js";

const DICTS = { ar, fr, en };

export function translate(lang, key, vars = {}) {
  const lookup = (dict) => key.split(".").reduce((node, part) => node?.[part], dict);
  const text = lookup(DICTS[lang] ?? DICTS.ar) ?? lookup(DICTS.en) ?? "";
  return typeof text === "string" ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`) : "";
}

export const languageOf = async (userId) => (await readAll("users")).find((u) => u.id === userId)?.prefs?.language ?? "ar";

export async function deliver(userId, items) {
  if (!items.length) return;
  toUser(userId, "note", {});
  const lang = await languageOf(userId);
  for (const n of items.slice(0, 5)) {
    await sendPush(userId, { id: n.id, title: n.title, body: translate(lang, `notif.${n.body}`, n.vars ?? {}), href: n.href });
  }
}
