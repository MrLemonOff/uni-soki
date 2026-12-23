const ONLINE_MS = 150_000;

const seen = (globalThis.__sokiSeen ??= new Map());

export function touchOnline(userId) {
  if (userId) seen.set(userId, Date.now());
}

export const isOnline = (userId) => Date.now() - (seen.get(userId) ?? 0) < ONLINE_MS;
