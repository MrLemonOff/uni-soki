import { PUBLIC_PAGES, SITE_URL } from "@/frontend/site/routes";

export default function sitemap() {
  return PUBLIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: new Date(p.lastModified),
    changeFrequency: p.path === "/login" ? "monthly" : "yearly",
    priority: p.priority,
  }));
}
