"use client";

import { inApp } from "./native";

export { inApp };

const KEY = "soki_offline_queue";

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};

const write = (list) => {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list.slice(-200)));
    else localStorage.removeItem(KEY);
  } catch {}
};

export const later = (url, body) => inApp() && write([...read(), { url, body }]);

export const forgetQueue = () => write([]);

let running = false;

export async function flush() {
  if (running) return;
  running = true;
  try {
    let list = read();
    while (list.length) {
      const { url, body } = list[0];
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.status >= 500 || res.status === 401) break;
      list = read().slice(1);
      write(list);
    }
  } catch {}
  running = false;
}

export function guess(entry, payload) {
  const { action, part, section } = payload;
  const parts = { ...(entry.parts ?? {}) };
  const sections = new Set(entry.sections ?? []);
  if (action === "part_on") parts[part] = true;
  if (action === "part_off") delete parts[part];
  if (action === "section_on") sections.add(section);
  if (action === "section_off") sections.delete(section);
  const done = action === "complete" ? true : action === "uncomplete" || action.endsWith("_off") ? false : entry.done;
  return { ...entry, parts, sections: [...sections], done };
}
