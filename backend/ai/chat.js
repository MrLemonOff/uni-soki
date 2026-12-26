import { getTrackChoice } from "../courses/progress.js";
import { studyLabelEn } from "../auth/filieres.js";
import { isRef, lessonList, searchLessons, wantsLesson } from "./library.js";
import { SYSTEM_PROMPT, buildContext, selectHistory, withImages } from "./claude.js";
import { cleanLessonRef, lessonContext, lessonInfo } from "./lessons.js";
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

async function buildBody(user, conv, at) {
  const messages = withoutTrailingReply(await readMessages(conv.id));
  const turns = selectHistory(messages);
  if (!turns.length) return null;
  const { trackId } = await getTrackChoice(user);
  const ref = cleanLessonRef(at) ?? conv.lessonRef;
  const lesson = ref ? lessonContext(ref) : null;
  const asked = turns.filter((x) => x.role === "user").map((x) => x.text);
  const last = asked.at(-1) ?? "";
  const open = wantsLesson(last);
  const query = last.length < 60 ? `${asked.at(-2)?.slice(0, 400) ?? ""} ${last}` : last.slice(0, 1500);
  const passages = searchLessons(query, { max: lesson ? 2600 : 8500, skip: ref });
  const context = buildContext({ trackId, language: user.prefs?.language, lesson, study: studyLabelEn(user), passages, library: lessonList(), open });
  return { open, system: [SYSTEM_PROMPT, context], turns: withImages(turns) };
}

const CARD = /\[\[(open|lesson):([^\]\s|]+)[^\]]*\]\]/g;

function tidy(text) {
  const opened = new Set([...text.matchAll(CARD)].filter((m) => m[1] === "open").map((m) => m[2]));
  const seen = new Set();
  return text
    .replace(CARD, (_, kind, ref) => {
      if (!isRef(ref) || seen.has(ref) || (kind === "lesson" && opened.has(ref))) return "";
      seen.add(ref);
      return `\n\n[[${kind}:${ref}|${lessonInfo(ref)?.title ?? ""}]]\n\n`;
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function replyStream({ user, conv, request, access, first = null, at = null }) {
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
        const body = await buildBody(user, conv, at);
        if (!body) {
          send({ t: "error", code: "failed" });
          return;
        }
        const { open, ...prompt } = body;
        const events = streamModel({ access, ...prompt, signal: abort.signal });
        for await (const ev of events) {
          if (ev.type === "accepted") {
            await recordUsage(user.id, { messages: 1 });
          } else if (ev.type === "text") {
            text += ev.text;
            send({ t: "delta", text: ev.text });
          } else if (ev.type === "done") {
            const stop = ev.stop === "refusal" ? "refusal" : ev.stop === "max_tokens" ? "max_tokens" : "end_turn";
            if (open && stop !== "refusal" && !text.includes("[[open:")) text += `\n\n[[open:${open.ref}]]`;
            text = tidy(text);
            const saved = await finish(stop, ev.usage);
            if (!saved?.message) send({ t: "error", code: "failed" });
            else send({ t: "done", stop, message: publicMessage(conv.id, saved.message), conversation: saved.conversation });
          } else if (ev.type === "error") {
            const saved = await finish(ev.code === "aborted" ? "stopped" : "error", ev.usage);
            send({ t: "error", code: ev.code, message: saved?.message ? publicMessage(conv.id, saved.message) : null, conversation: saved?.conversation ?? null });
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
