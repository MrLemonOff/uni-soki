import { syncNotifications } from "./notifications.js";
import { subscribedUsers } from "./webpush.js";

export function startPushClock() {
  if (globalThis.__sokiPushClock) return;
  globalThis.__sokiPushClock = setInterval(async () => {
    try {
      for (const userId of await subscribedUsers()) await syncNotifications(userId, true);
    } catch (err) {
      console.warn("[push] Reminder check failed:", err?.message ?? "unknown");
    }
  }, 60_000);
  globalThis.__sokiPushClock.unref?.();
}
