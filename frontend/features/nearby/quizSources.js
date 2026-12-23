import { readItem } from "../offline/store";

export async function loadQuizSources() {
  const saved = await readItem("tool/quiz");
  if (saved?.sources) return saved.sources;
  try {
    const res = await fetch("/api/offline?item=tool/quiz");
    return res.ok ? ((await res.json()).item?.data?.sources ?? []) : [];
  } catch {
    return [];
  }
}
