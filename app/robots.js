import { PRIVATE_PATHS, SITE_URL } from "@/frontend/site/routes";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: ["/login", "/legal"], disallow: PRIVATE_PATHS }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
