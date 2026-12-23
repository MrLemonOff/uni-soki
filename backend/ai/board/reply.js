import { randomBytes } from "node:crypto";
import { getTrackChoice } from "../../courses/progress.js";
import { studyLabelEn } from "../../auth/filieres.js";
import { buildContext, rejectServerKey } from "../claude.js";
import { endTurn } from "../boardChat.js";
import { recordUsage, releaseStream } from "../store.js";
import { streamModel } from "../providers/index.js";
import { CATALOG } from "../providers/models.js";
import { BOARD_PROMPT } from "./prompt.js";
import { findLessons, lessonBlock } from "./lessonSearch.js";
import { BOARD_TOOL, createExtractor, createNormalizer } from "./steps.js";

const HISTORY_TURNS = 6;
const KINDS = ["text", "drawing", "shape", "arrow", "image", "tutor"];

const HEADERS = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
  "X-Content-Type-Options": "nosniff",
  "X-Accel-Buffering": "no",
};

const safe = (value, max) => String(value ?? "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function cleanBoard(raw) {
  const items = (Array.isArray(raw?.items) ? raw.items : []).slice(0, 60).map((item) => ({
    ref: safe(item?.ref, 16).replace(/[^a-z0-9.]/gi, ""),
    kind: KINDS.includes(item?.kind) ? item.kind : "shape",
    text: safe(item?.text, 200),
    selected: item?.selected === true,
    at: Array.isArray(item?.at) && item.at.length === 4 && item.at.every(Number.isFinite) ? item.at.map((v) => Math.round(Math.max(0, Math.min(100, v)))) : null,
  }));
  return items.filter((item) => item.ref);
}

function boardBlock(items, hasPicture, sees = true) {
  if (!items.length && !hasPicture) return "<board>\nThe board is empty.\n</board>";
  const lines = items.map((i) => `${i.ref}${i.selected ? " (selected)" : ""} ${i.kind}${i.text ? `: "${i.text}"` : i.kind === "drawing" ? (sees ? " (a hand drawing; a description of the picture is in the question)" : " (a hand drawing you cannot see)") : ""}${i.at ? ` at [${i.at.join(", ")}]` : ""}`);
  if (hasPicture) lines.push("A picture of this part of the board is attached.");
  return `<board>\n${lines.join("\n")}\n</board>`;
}

function describe(step) {
  const body =
    step.latex ??
    step.text ??
    step.note ??
    (step.items ? step.items.join(" | ") : null) ??
    (step.nodes ? step.nodes.map((n) => n.label).join(" -> ") : null) ??
    (step.functions ? step.functions.map((f) => f.expr).join(", ") : null) ??
    step.caption ??
    step.say;
  return `${step.id} ${step.type}${step.title ? ` "${step.title}"` : ""}: ${String(body ?? "").slice(0, 200)}`;
}

function historyTurns(messages, keep = HISTORY_TURNS) {
  const turns = [];
  for (const m of messages) {
    if (m.role === "user") {
      if (turns.length && turns[turns.length - 1].role === "user") turns.pop();
      turns.push({ role: "user", text: m.text, images: [] });
    } else if (turns.length && turns[turns.length - 1].role === "user") {
      const drawn = m.steps?.length ? `Record of what is now on the board from my previous answer:\n${m.steps.map(describe).join("\n")}` : "";
      const text = [m.text, drawn].filter(Boolean).join("\n\n");
      if (text) turns.push({ role: "assistant", text, images: [] });
      else turns.pop();
    }
  }
  if (turns.length && turns[turns.length - 1].role === "user") turns.pop();
  return turns.slice(-keep * 2);
}

async function modelEvents({ user, access, history, text, items, picture, signal }) {
  const { trackId } = await getTrackChoice(user);
  const context = buildContext({ trackId, language: user.prefs?.language, study: studyLabelEn(user) });
  const lesson = lessonBlock(findLessons([text, ...items.filter((i) => i.selected).map((i) => i.text)].join(" "), trackId, { max: 2 }), 7000);
  const sees = CATALOG[access.id]?.vision !== false;
  const blind = picture && !sees ? "\n\n[You cannot see pictures. If a hand drawing matters, say you cannot see it and ask the student to type what they drew. Never invent it.]" : "";
  const question = { role: "user", text: `${boardBlock(items, Boolean(picture) && sees, sees)}\n\n${text}${blind}`, images: picture && sees ? [picture] : [] };
  return streamModel({ access, system: lesson ? [BOARD_PROMPT, context, lesson.text] : [BOARD_PROMPT, context], turns: [...historyTurns(history, HISTORY_TURNS), question], tool: BOARD_TOOL, signal });
}

export function boardReply({ user, boardId, access, request, turn, history, text, items, picture }) {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const onAbort = () => abort.abort();
  request.signal?.addEventListener("abort", onAbort, { once: true });
  const expl = randomBytes(6).toString("hex");

  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (obj) => {
        try {
          ctrl.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        } catch {}
      };
      const extractor = createExtractor();
      const normalize = createNormalizer(turn);
      const steps = [];
      let said = "";
      let saved = false;
      const emit = (raws) => {
        for (const raw of raws) {
          const step = normalize(raw);
          if (!step) continue;
          steps.push(step);
          send({ t: "step", step });
        }
      };
      const save = async (stop, usage) => {
        if (saved) return;
        saved = true;
        if (usage) await recordUsage(user.id, { usage });
        if (steps.length || said.trim()) await endTurn(user.id, boardId, { turn, expl, steps, text: said.trim().slice(0, 4000), stop, createdAt: new Date().toISOString() });
      };
      try {
        send({ t: "start", turn, expl });
        const events = await modelEvents({ user, access, history, text, items, picture, signal: abort.signal });
        for await (const ev of events) {
          if (ev.type === "accepted") await recordUsage(user.id, { messages: 1 });
          else if (ev.type === "text") {
            said += ev.text;
            send({ t: "text", text: ev.text });
          } else if (ev.type === "tool_delta") emit(extractor.push(ev.call, ev.json));
          else if (ev.type === "tool_end") emit(extractor.end(ev.call));
          else if (ev.type === "done") {
            const stop = ev.stop === "refusal" || ev.stop === "max_tokens" ? ev.stop : "end_turn";
            await save(stop, ev.usage);
            if (!steps.length && !said.trim()) send({ t: "error", code: stop === "refusal" ? "refusal" : "failed" });
            else send({ t: "done", stop });
          } else if (ev.type === "error") {
            const serverRefused = ev.code === "bad_key" && access.source === "server";
            if (serverRefused) rejectServerKey();
            await save(ev.code === "aborted" ? "stopped" : "error", ev.usage);
            send({ t: "error", code: serverRefused ? "not_configured" : ev.code });
          }
        }
        await save(abort.signal.aborted ? "stopped" : "error");
      } catch (err) {
        console.warn("[soki-ai] Board reply failed:", err?.message ?? "unknown");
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
