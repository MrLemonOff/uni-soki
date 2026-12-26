const EVENT = "soki-ai-window";

export const lessonRefOf = (pathname) => {
  const m = /^\/courses\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(String(pathname ?? ""));
  return m ? `courses:${m[1]}:${m[2]}` : null;
};

export function openAi(detail = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail }));
}

export function onAiOpen(fn) {
  const run = (e) => fn(e.detail ?? {});
  window.addEventListener(EVENT, run);
  return () => window.removeEventListener(EVENT, run);
}

export const quoted = (text) =>
  String(text ?? "")
    .trim()
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => `> ${l.trim()}`)
    .join("\n");

export function splitQuote(text) {
  const lines = String(text ?? "").split("\n");
  const parts = [];
  for (const line of lines) {
    const quote = line.startsWith("> ");
    const last = parts.at(-1);
    const value = quote ? line.slice(2) : line;
    if (last && last.quote === quote) last.text += `\n${value}`;
    else parts.push({ quote, text: value });
  }
  return parts.map((p) => ({ ...p, text: p.text.trim() })).filter((p) => p.text);
}
