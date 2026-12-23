import { getTrackChoice } from "../courses/progress.js";
import { studyLabelEn } from "../auth/filieres.js";
import { SYSTEM_PROMPT, buildContext, rejectServerKey, selectHistory, withImages } from "./claude.js";
import { lessonContext } from "./lessons.js";
import { streamModel } from "./providers/index.js";
import { publicMessage, readMessages, recordUsage, releaseStream, saveAssistantReply } from "./store.js";

const HEADERS = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
  "X-Content-Type-Options": "nosniff",
  "X-Accel-Buffering": "no",
};

function withoutTrailingReply(messages) {
  let end = messages.length;
  while (end > 0 && messages[end - 1].role === "assistant") end -= 1;
  return messages.slice(0, end);
}

async function buildBody(user, conv) {
  const messages = withoutTrailingReply(await readMessages(conv.id));
  const turns = selectHistory(messages);
  if (!turns.length) return null;
  const { trackId } = await getTrackChoice(user);
  const lesson = conv.lessonRef ? lessonContext(conv.lessonRef) : null;
  const context = buildContext({ trackId, language: user.prefs?.language, lesson, study: studyLabelEn(user) });
  return { system: [SYSTEM_PROMPT, context], turns: withImages(turns) };
}

export function replyStream({ user, conv, request, access, first = null }) {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const onAbort = () => abort.abort();
  request.signal?.addEventListener("abort", onAbort, { once: true });

  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (obj) => {
        try {
          ctrl.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        } catch {}
      };
      let text = "";
      const finish = async (stop, usage) => {
        if (usage) await recordUsage(user.id, { usage });
        if (stop === "refusal") return saveAssistantReply(user.id, conv.id, "", "refusal");
        if (!text.trim()) return null;
        return saveAssistantReply(user.id, conv.id, text, stop);
      };
      try {
        if (first) send(first);
        const body = await buildBody(user, conv);
        if (!body) {
          send({ t: "error", code: "failed" });
          return;
        }
        const events = streamModel({ access, ...body, signal: abort.signal });
        for await (const ev of events) {
          if (ev.type === "accepted") {
            await recordUsage(user.id, { messages: 1 });
          } else if (ev.type === "text") {
            text += ev.text;
            send({ t: "delta", text: ev.text });
          } else if (ev.type === "done") {
            const stop = ev.stop === "refusal" ? "refusal" : ev.stop === "max_tokens" ? "max_tokens" : "end_turn";
            const saved = await finish(stop, ev.usage);
            if (!saved?.message) send({ t: "error", code: "failed" });
            else send({ t: "done", stop, message: publicMessage(conv.id, saved.message), conversation: saved.conversation });
          } else if (ev.type === "error") {
            const serverRefused = ev.code === "bad_key" && access.source === "server";
            if (serverRefused) rejectServerKey();
            const saved = await finish(ev.code === "aborted" ? "stopped" : "error", ev.usage);
            send({ t: "error", code: serverRefused ? "not_configured" : ev.code, message: saved?.message ? publicMessage(conv.id, saved.message) : null, conversation: saved?.conversation ?? null });
          }
        }
      } catch (err) {
        console.warn("[soki-ai] Reply failed:", err?.message ?? "unknown");
        send({ t: "error", code: "failed" });
      } finally {
        request.signal?.removeEventListener("abort", onAbort);
        releaseStream(user.id);
        try {
          ctrl.close();
        } catch {}
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, { headers: HEADERS });
}
