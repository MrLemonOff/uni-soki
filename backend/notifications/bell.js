const bells = (globalThis.__sokiBells ??= new Map());

export function ring(userId) {
  for (const wake of [...(bells.get(userId) ?? [])]) wake();
}

export function waitForRing(userId, ms, signal) {
  return new Promise((resolve) => {
    const set = bells.get(userId) ?? new Set();
    bells.set(userId, set);
    const done = () => {
      clearTimeout(timer);
      set.delete(done);
      if (!set.size && bells.get(userId) === set) bells.delete(userId);
      signal?.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    set.add(done);
    signal?.addEventListener("abort", done);
  });
}
