const URL_RE = /(?:https?:\/\/[^\s<>"]*[^\s<>".,:;!?'()[\]])|(?:(?<=^|\s)\/(?:together|invite|u|soki-ai\/s|planner\/add|lab|courses|easy|tds|finals|quiz|arena)(?:\/[^\s<>"]*|\?[^\s<>"]*)?)/g;

export const linksOf = (text) => [...new Set(String(text ?? "").match(URL_RE) ?? [])].slice(0, 3);

export const isSitePath = (text) => /^\/(together|invite|u|soki-ai\/s|planner\/add|lab|courses|easy|tds|finals|quiz|arena)([/?]\S*)?$/.test(String(text ?? "").trim());

export const countdownLink = (c) => {
  const bytes = new TextEncoder().encode(JSON.stringify([c.title, c.target, c.color, c.icon, c.repeat]));
  let raw = "";
  for (const b of bytes) raw += String.fromCharCode(b);
  return `/planner/add/${btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
};

export function onlyLink(text) {
  const clean = String(text ?? "").trim();
  if (isSitePath(clean)) return clean;
  try {
    const url = new URL(clean);
    return typeof window !== "undefined" && url.host === window.location.host && !/\s/.test(clean) ? `${url.pathname}${url.search}` : null;
  } catch {
    return null;
  }
}
