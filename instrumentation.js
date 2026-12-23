export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startPushClock } = await import("./backend/notifications/clock.js");
    startPushClock();
  }
}
