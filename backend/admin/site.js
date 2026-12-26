import { mutate, readAll } from "../db/jsonStore.js";
import { LANGUAGES, LOCK_MINUTES, MAX_FAILED_LOGINS, TERMS_VERSION } from "../config.js";
import { OWNER, LOCALIZED_OWNER, PLAIN_OWNER } from "../../frontend/legal/owner.js";
import { AI_PROVIDERS, FEATURES } from "./features.js";

const STORE = "site";
const LOG = "adminLog";
const LOG_KEEP = 600;
const NOTE_MAX = 301;
const LEGAL_MAX = 201;
const OPTIONAL_OWNER = ["host", "hostCountry", "cndp"];
const LINKS = ["website", "instagram", "discord", "other"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const defaults = () => ({
  signupsOpen: true,
  aiOn: true,
  providers: Object.fromEntries(AI_PROVIDERS.map((p) => [p, true])),
  announcement: { on: false, ar: "", fr: "", en: "" },
  features: Object.fromEntries(FEATURES.map((f) => [f.key, !f.off])),
  maintenance: { on: false, until: "", ar: "", fr: "", en: "" },
  identity: { siteName: "Soki", links: { website: "", instagram: "", discord: "", other: "" } },
  legal: {},
  legalVersion: "",
  limits: { maxLogins: MAX_FAILED_LOGINS, lockMinutes: LOCK_MINUTES, aiDaily: 0 },
});

const text = (v, max) => String(v ?? "").trim().slice(0, max);
const whole = (v, min, max, fallback) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const langs = (v, max) => Object.fromEntries(LANGUAGES.map((l) => [l, text(v?.[l], max)]));

function fillLangs(value, base) {
  const first = LANGUAGES.map((l) => value?.[l]).find(Boolean);
  if (!first) return { ...base };
  return Object.fromEntries(LANGUAGES.map((l) => [l, value?.[l] || first]));
}

function mergeLegal(stored = {}) {
  const out = {};
  for (const key of LOCALIZED_OWNER) out[key] = stored[key] ? fillLangs(stored[key], OWNER[key]) : OWNER[key];
  for (const key of PLAIN_OWNER) {
    if (!Object.hasOwn(stored, key)) out[key] = OWNER[key];
    else out[key] = stored[key] || (OPTIONAL_OWNER.includes(key) ? null : "");
  }
  return out;
}

const readStored = async () => storedFrom((await readAll(STORE))[0]);

export const maintenanceActive = (site, now = Date.now()) =>
  Boolean(site.maintenance?.on) && (!site.maintenance.until || Date.parse(site.maintenance.until) > now);

export const legalVersionOf = (site) => [TERMS_VERSION, site.legalVersion].filter(Boolean).sort().at(-1);

export async function getSite() {
  const stored = await readStored();
  return { ...stored, legal: mergeLegal(stored.legal), maintenanceActive: maintenanceActive(stored), legalVersion: legalVersionOf(stored), legalChangedAt: stored.legalVersion };
}

export async function currentLegalVersion() {
  return legalVersionOf(await readStored());
}

export const offFeatures = (site) => [...FEATURES.filter((f) => site.features[f.key] === false).map((f) => f.key), ...(site.aiOn ? [] : ["ai"])];
export const offProviders = (site) => AI_PROVIDERS.filter((p) => site.providers[p] === false);

export function publicStatus(site) {
  return {
    maintenance: { active: site.maintenanceActive, until: site.maintenance.until, message: { ar: site.maintenance.ar, fr: site.maintenance.fr, en: site.maintenance.en } },
    off: offFeatures(site),
    providersOff: offProviders(site),
    siteName: site.identity.siteName,
    links: site.identity.links,
  };
}

const SECTIONS = {
  access(site, body) {
    const next = { signupsOpen: site.signupsOpen, aiOn: site.aiOn, features: { ...site.features }, providers: { ...site.providers } };
    if (typeof body.signupsOpen === "boolean") next.signupsOpen = body.signupsOpen;
    if (typeof body.aiOn === "boolean") next.aiOn = body.aiOn;
    for (const p of AI_PROVIDERS) if (typeof body.providers?.[p] === "boolean") next.providers[p] = body.providers[p];
    for (const f of FEATURES) if (typeof body.features?.[f.key] === "boolean") next.features[f.key] = body.features[f.key];
    return { patch: next };
  },
  announcement(site, body) {
    const a = { ...site.announcement };
    if (typeof body.on === "boolean") a.on = body.on;
    for (const lang of LANGUAGES) if (typeof body[lang] === "string") a[lang] = text(body[lang], NOTE_MAX);
    return { patch: { announcement: a } };
  },
  identity(site, body) {
    const name = text(body.siteName, 40);
    if (!name) return { errors: { siteName: "required" } };
    const links = { ...site.identity.links };
    for (const key of LINKS) {
      if (typeof body.links?.[key] !== "string") continue;
      const value = text(body.links[key], 200);
      if (value && !/^https?:\/\/\S+$/i.test(value)) return { errors: { [key]: "url" } };
      links[key] = value;
    }
    return { patch: { identity: { siteName: name, links } } };
  },
  limits(site, body) {
    return {
      patch: {
        limits: {
          maxLogins: whole(body.maxLogins, 3, 50, site.limits.maxLogins),
          lockMinutes: whole(body.lockMinutes, 1, 240, site.limits.lockMinutes),
          aiDaily: whole(body.aiDaily, 0, 10_000, site.limits.aiDaily),
        },
      },
    };
  },
  maintenance(site, body) {
    const m = { ...site.maintenance };
    if (typeof body.on === "boolean") m.on = body.on;
    for (const lang of LANGUAGES) if (typeof body[lang] === "string") m[lang] = text(body[lang], NOTE_MAX);
    if (typeof body.until === "string") {
      const t = Date.parse(body.until);
      if (body.until && Number.isNaN(t)) return { errors: { until: "date" } };
      m.until = body.until ? new Date(t).toISOString() : "";
    }
    if (m.on && m.until && Date.parse(m.until) <= Date.now()) return { errors: { until: "past" } };
    return { patch: { maintenance: m } };
  },
  legal(site, body, current) {
    const next = {};
    for (const key of LOCALIZED_OWNER) {
      const value = langs(body[key], LEGAL_MAX);
      if (!LANGUAGES.some((l) => value[l])) {
        if (key === "operator") return { errors: { operator: "required" } };
        next[key] = current[key];
      } else next[key] = fillLangs(value, current[key]);
    }
    for (const key of PLAIN_OWNER) {
      const value = text(body[key], LEGAL_MAX);
      if (key === "contact" && !EMAIL.test(value)) return { errors: { contact: "email" } };
      next[key] = value || (OPTIONAL_OWNER.includes(key) ? null : "");
    }
    const changed = diffKeys(current, next).length > 0;
    return { patch: { legal: next, ...(changed ? { legalVersion: new Date().toISOString() } : {}) }, bumped: changed };
  },
};

const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]));
const SECTION_KEYS = {
  access: ["signupsOpen", "aiOn", "features", "providers"],
  announcement: ["announcement"],
  identity: ["identity"],
  limits: ["limits"],
  maintenance: ["maintenance"],
  legal: ["legal", "legalVersion"],
};

function diffKeys(before, after, prefix = "") {
  const out = [];
  for (const key of new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])) {
    const a = before?.[key];
    const b = after?.[key];
    if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a)) out.push(...diffKeys(a, b, `${prefix}${key}.`));
    else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${prefix}${key}`);
  }
  return out;
}

export async function saveSection(section, body = {}) {
  if (!Object.hasOwn(SECTIONS, section)) return { status: 400, errors: { section: "unknown" } };
  return mutate(STORE, async (rows) => {
    const stored = await storedFrom(rows[0]);
    const view = { ...stored, legal: mergeLegal(stored.legal) };
    const { patch, errors, bumped } = SECTIONS[section](view, body, view.legal);
    if (errors) return { rows: null, result: { status: 400, errors } };
    const merged = { ...(rows[0] ?? {}), ...stored, ...patch };
    const keys = SECTION_KEYS[section];
    const changed = diffKeys(pick(view, keys), pick({ ...view, ...patch }, keys)).filter((k) => k !== "legalVersion");
    return { rows: [merged], result: { ok: true, changed, bumped: Boolean(bumped), version: merged.legalVersion } };
  });
}

async function storedFrom(row) {
  const d = defaults();
  return {
    ...d,
    ...row,
    announcement: { ...d.announcement, ...row?.announcement },
    features: { ...d.features, ...row?.features },
    providers: { ...d.providers, ...row?.providers },
    maintenance: { ...d.maintenance, ...row?.maintenance },
    identity: { ...d.identity, ...row?.identity, links: { ...d.identity.links, ...row?.identity?.links } },
    limits: { ...d.limits, ...row?.limits },
    legal: row?.legal && typeof row.legal === "object" ? row.legal : {},
    legalVersion: typeof row?.legalVersion === "string" ? row.legalVersion : "",
  };
}

export function logAction(admin, action, target = "", detail = "") {
  const entry = {
    at: new Date().toISOString(),
    admin: admin.username,
    action: String(action).slice(0, 60),
    target: String(target).slice(0, 120),
    ...(detail ? { detail: String(detail).slice(0, 240) } : {}),
  };
  return mutate(LOG, (rows) => ({ rows: [entry, ...rows].slice(0, LOG_KEEP), result: true }));
}

export async function readLog(limit = 40) {
  return (await readAll(LOG)).slice(0, limit);
}

