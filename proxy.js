import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdmin } from "./backend/admin/admins.js";
import { FEATURES, featureOfPath } from "./backend/admin/features.js";
import { SESSION_COOKIE } from "./backend/config.js";

const DATA = path.join(process.cwd(), "data");
const OPEN = ["/maintenance", "/unavailable", "/login", "/legal", "/api/site", "/api/ping", "/api/auth/login", "/api/auth/logout", "/api/auth/me", "/api/auth/available", "/api/auth/code", "/api/auth/reset"];
const within = (p, prefix) => p === prefix || p.startsWith(`${prefix}/`);

let cache = { at: 0, site: null };

async function readRows(name) {
  try {
    const rows = JSON.parse((await fs.readFile(path.join(DATA, `${name}.json`), "utf8")) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function readSite() {
  if (Date.now() - cache.at < 1000) return cache.site;
  const [row] = await readRows("site");
  cache = { at: Date.now(), site: row ?? null };
  return cache.site;
}

async function fromAdmin(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const hash = createHash("sha256").update(String(token)).digest("hex");
  const session = (await readRows("sessions")).find((s) => s.tokenHash === hash);
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return false;
  const user = (await readRows("users")).find((u) => u.id === session.userId);
  return isAdmin(user);
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
};

function crossSite(request) {
  if (SAFE_METHODS.has(request.method)) return false;
  const origin = request.headers.get("origin");
  if (!origin) {
    const from = request.headers.get("sec-fetch-site");
    return Boolean(from) && from !== "same-origin" && from !== "none";
  }
  const host = hostOf(origin);
  const own = [request.headers.get("host"), request.headers.get("x-forwarded-host")?.split(",")[0].trim(), hostOf(process.env.SITE_URL)];
  return !host || !own.includes(host);
}

const OFF_AT_START = FEATURES.filter((f) => f.off).map((f) => f.key);
const isApi = (p) => p.startsWith("/api/") || p.startsWith("/arena-app");

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const secure = process.env.SITE_URL?.startsWith("https://");
  if (secure && request.headers.get("cf-visitor")?.includes('"scheme":"http"')) return NextResponse.redirect(new URL(`${pathname}${search}`, process.env.SITE_URL), 308);
  if (crossSite(request)) return NextResponse.json({ ok: false, message: "cross_site" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  const site = (await readSite()) ?? {};

  const m = site.maintenance;
  const maintenance = Boolean(m?.on) && (!m.until || Date.parse(m.until) > Date.now()) && !OPEN.some((p) => within(pathname, p));
  const feature = featureOfPath(pathname);
  const off = !maintenance && feature && (feature === "ai" ? site.aiOn === false : (site.features?.[feature] ?? !OFF_AT_START.includes(feature)) === false);
  if (!maintenance && !off) return NextResponse.next();
  if (maintenance && (await fromAdmin(request))) return NextResponse.next();

  if (maintenance) {
    if (isApi(pathname)) {
      return NextResponse.json(
        { ok: false, message: "maintenance", maintenance: { until: m.until || null, message: { ar: m.ar ?? "", fr: m.fr ?? "", en: m.en ?? "" } } },
        { status: 503, headers: { "Retry-After": "300", "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.rewrite(new URL("/maintenance", request.url), { status: 503 });
  }

  if (isApi(pathname)) {
    return NextResponse.json({ ok: false, message: "feature_off", feature }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const target = new URL("/unavailable", request.url);
  target.searchParams.set("feature", feature);
  return NextResponse.rewrite(target);
}

export const config = { matcher: ["/((?!_next/|.*\\..*).*)", "/api/:path*", "/arena-app/:path*"] };
