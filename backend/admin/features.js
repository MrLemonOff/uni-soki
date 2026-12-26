export const FEATURES = [
  { key: "courses", icon: "school", pages: ["/courses"], api: ["/api/courses"] },
  { key: "tds", icon: "exam", pages: ["/tds"], api: [] },
  { key: "finals", icon: "history", pages: ["/finals"], api: ["/api/finals"] },
  { key: "together", icon: "groups", pages: ["/together"], api: ["/api/together"] },
  { key: "easy", icon: "lightbulb", pages: ["/easy"], api: [], off: true },
  { key: "keys", icon: "lock", pages: ["/keys"], api: [], off: true },
  { key: "planner", icon: "checklist", pages: ["/planner"], api: ["/api/planner"] },
  { key: "whiteboard", icon: "whiteboard", pages: ["/whiteboard"], api: ["/api/boards"] },
  { key: "challenges", icon: "trophy", pages: ["/challenges"], api: ["/api/challenges"] },
  { key: "messages", icon: "chat", pages: ["/messages"], api: ["/api/messages"] },
  { key: "arena", icon: "swords", pages: ["/arena"], api: ["/arena-app", "/api/arena"] },
  { key: "lab", icon: "science", pages: ["/lab"], api: [] },
  { key: "nearby", icon: "devices", pages: ["/nearby"], api: ["/api/nearby"] },
  { key: "offline", icon: "cloudDone", pages: ["/offline"], api: ["/api/offline"] },
  { key: "badges", icon: "trophy", pages: [], api: [] },
];

export const AI_PAGE = { key: "ai", pages: ["/soki-ai"], api: [] };

export const AI_PROVIDERS = ["google", "groq", "openrouter"];


const within = (route, prefix) => route === prefix || route.startsWith(`${prefix}/`);

export function featureOfPath(path) {
  return [...FEATURES, AI_PAGE].find((f) => [...f.pages, ...f.api].some((p) => within(path, p)))?.key ?? null;
}

export const featureOfHref = (href) => [...FEATURES, AI_PAGE].find((f) => f.pages.some((p) => within(href, p)))?.key ?? null;
