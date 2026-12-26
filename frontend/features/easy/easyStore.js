const KEY = "soki_easy";

export function readEasy() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function markEasy(id) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readEasy(), [id]: 1 }));
  } catch {}
}
