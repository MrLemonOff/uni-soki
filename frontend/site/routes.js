
import { LEGAL_DOCS, LEGAL_VERSION } from "../legal/meta";

export const NAV_GROUPS = [
  {
    key: "study",
    icon: "school",
    items: [
      { href: "/", key: "home", icon: "home" },
      { href: "/courses", key: "courses", icon: "school" },
      { href: "/tds", key: "tds", icon: "exam" },
      { href: "/finals", key: "finals", icon: "history" },
      { href: "/easy", key: "easy", icon: "lightbulb" },
      { href: "/lab", key: "lab", icon: "science" },
    ],
  },
  {
    key: "tools",
    icon: "apps",
    items: [
      { href: "/soki-ai", key: "sokiAi", icon: "sparkle" },
      { href: "/whiteboard", key: "whiteboard", icon: "whiteboard" },
      { href: "/planner", key: "planner", icon: "checklist" },
      { href: "/nearby", key: "nearby", icon: "devices", appOnly: true },
      { href: "/offline", key: "offline", icon: "cloudDone", appOnly: true },
    ],
  },
  {
    key: "social",
    icon: "groups",
    items: [
      { href: "/together", key: "together", icon: "groups" },
      { href: "/messages", key: "messages", icon: "chat" },
      { href: "/arena", key: "arena", icon: "target" },
      { href: "/challenges", key: "challenges", icon: "trophy" },
    ],
  },
];
export const FULL_PAGE = ["/whiteboard/", "/soki-ai", "/messages", "/lab/fonctions", "/lab/programmation"];
export const ROOM_PAGE = /^\/together\/[a-f0-9-]{36}/;

export const groupsFor = (app) => (app ? NAV_GROUPS : NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !i.appOnly) })));

export const NAV = NAV_GROUPS.flatMap((g) => g.items);

export const ACCOUNT_NAV = [
  { href: "/profile", key: "profile", icon: "person" },
  { href: "/settings", key: "settings", icon: "settings" },
  { href: "/download", key: "download", icon: "download" },
];

export const ADMIN_NAV = { href: "/admin", key: "admin", icon: "shield" };

export const ME_GROUP = { key: "me", icon: "person", items: ACCOUNT_NAV };

export const ME_EXTRA = [{ href: "/profile/screen-time", key: "screenTime", icon: "timer" }];

export const LEGAL_LINKS = LEGAL_DOCS.map((key) => ({ href: `/legal/${key}`, key }));

export const PUBLIC_PAGES = [
  { path: "/login", lastModified: "2026-12-23", priority: 1 },
  { path: "/legal", lastModified: LEGAL_VERSION, priority: 0.4 },
  ...LEGAL_DOCS.map((key) => ({ path: `/legal/${key}`, lastModified: LEGAL_VERSION, priority: 0.4 })),
];

export const PRIVATE_PATHS = ["/api/", "/arena-app/", "/u/", "/invite/", "/credits", ADMIN_NAV.href, ...[...NAV, ...ACCOUNT_NAV].map((n) => n.href).filter((h) => h !== "/")];

export const SITE_URL = (process.env.SITE_URL || "http://localhost:3300").replace(/\/+$/, "");
