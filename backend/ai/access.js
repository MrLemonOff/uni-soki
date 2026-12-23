import { getSite } from "../admin/site.js";
import { nextMidnight } from "../challenges/days.js";
import { aiModel, serverKey, serverRejected } from "./claude.js";
import { listKeys, readKey } from "./keys.js";
import { ALIASES, CATALOG, DEFAULT_CHOICE } from "./providers/models.js";
import { usageToday } from "./store.js";

const serverCovers = (provider) => (provider === "anthropic" && Boolean(serverKey()) && !serverRejected());

export function cleanChoice(value) {
  const raw = String(value);
  const id = Object.hasOwn(ALIASES, raw) ? ALIASES[raw] : raw;
  return Object.hasOwn(CATALOG, id) ? id : DEFAULT_CHOICE;
}

async function fallbacksFor(userId, chosen, site) {
  const others = Object.entries(CATALOG).filter(([id, m]) => id !== chosen.id && m.price === "free" && !m.soon && site.providers[m.provider] !== false);
  others.sort(([, a], [, b]) => Number(a.provider === chosen.provider) - Number(b.provider === chosen.provider) || Number(b.vision) - Number(a.vision));
  const out = [];
  for (const [id, m] of others) {
    if (out.length >= 4) break;
    const own = await readKey(userId, m.provider);
    if (own) out.push({ id, provider: m.provider, apiModel: m.model, key: own, source: "own" });
  }
  return out;
}

export async function accessFor(userId, choice) {
  const id = cleanChoice(choice);
  const { provider, model, soon } = CATALOG[id];
  if (soon) return { id, provider, error: "soon" };
  const site = await getSite();
  if (site.providers[provider] === false) return { id, provider, error: "model_off" };
  const apiModel = model ?? aiModel();
  const own = await readKey(userId, provider);
  const fallbacks = await fallbacksFor(userId, { id, provider }, site);
  if (own) return { id, provider, apiModel, key: own, source: "own", fallbacks };
  if (serverCovers(provider)) return { id, provider, apiModel, key: serverKey(), source: "server", fallbacks };
  return { id, provider, error: "no_key" };
}

export async function modelStates(userId) {
  const [stored, site] = await Promise.all([listKeys(userId), getSite()]);
  return Object.entries(CATALOG).map(([id, entry]) => {
    const { provider } = entry;
    const off = site.providers[provider] === false;
    let source = null;
    if (entry.soon) return { id, provider, available: false, source, soon: true };
    if (off) return { id, provider, available: false, source, off };
    if (stored[provider]) source = "own";
    else if (serverCovers(provider)) source = "server";
    return { id, provider, available: Boolean(source), source };
  });
}

export async function aiStatus(userId) {
  const [site, models, usage] = await Promise.all([getSite(), modelStates(userId), usageToday(userId)]);
  return { available: site.aiOn && models.some((m) => m.available), on: site.aiOn, models, dailyLeft: usage.left, dailyLimit: usage.limit, dailyUsed: usage.used, resetAt: nextMidnight(), tokens: usage.tokens };
}

