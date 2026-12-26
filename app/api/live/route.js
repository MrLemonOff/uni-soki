import { unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getSession } from "@/backend/auth/sessions.js";
import { dropConn, openConn } from "@/backend/live/hub.js";
import { personOf } from "@/backend/social/shared.js";

export const dynamic = "force-dynamic";

const PING_MS = 20_000;
const CHECK_EVERY = 3;
const TAB = /^[a-f0-9-]{36}$/;
const ping = new TextEncoder().encode(": ping\n\n");

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const tab = new URL(request.url).searchParams.get("tab") ?? "";
  if (!TAB.test(tab)) return new Response("tab", { status: 400 });
  let stop = () => {};
  const stream = new ReadableStream(
    {
      start(controller) {
        let open = true;
        let beats = 0;
        let conn = null;
        let stamp = 0;
        const send = (bytes, volatile) => {
          if (!open) return false;
          if (controller.desiredSize < (volatile ? -200 : -4000)) return volatile;
          try {
            controller.enqueue(bytes);
            return true;
          } catch {
            stop();
            return false;
          }
        };
        const timer = setInterval(async () => {
          beats += 1;
          send(ping, false);
          if (beats % CHECK_EVERY === 0 && !(await getSession(auth.token).catch(() => true))) stop();
        }, PING_MS);
        stop = () => {
          if (!open) return;
          open = false;
          clearInterval(timer);
          if (conn) dropConn(tab, stamp);
          try {
            controller.close();
          } catch {}
        };
        controller.enqueue(new TextEncoder().encode("retry: 2000\n\n"));
        conn = openConn({ tab, userId: auth.user.id, me: { id: auth.user.id, ...personOf(auth.user) }, send });
        stamp = conn.stamp;
        request.signal.addEventListener("abort", () => stop());
      },
      cancel() {
        stop();
      },
    },
    { highWaterMark: 32 },
  );
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
}
