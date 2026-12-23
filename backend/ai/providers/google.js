import { classifyCommon } from "./http.js";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const REVISION = "2026-05-20";

function step(turn) {
  if (turn.role === "assistant") return { type: "model_output", content: [{ type: "text", text: turn.text }] };
  const parts = (turn.images ?? []).map((img) => ({ type: "image", data: img.data, mime_type: img.mediaType }));
  if (turn.text.trim() || !parts.length) parts.push({ type: "text", text: turn.text.trim() ? turn.text : "(image)" });
  return { type: "user_input", content: parts };
}

const headersFor = (key) => ({ "content-type": "application/json", "x-goog-api-key": key, "api-revision": REVISION });

export function request({ key, model, system, turns, tool, maxTokens }) {
  const body = { model, system_instruction: system.join("\n\n"), input: turns.map(step), stream: true, store: false, generation_config: { max_output_tokens: maxTokens } };
  if (tool) body.tools = [{ type: "function", name: tool.name, description: tool.description, parameters: tool.schema }];
  return { url: API_URL, headers: headersFor(key), body };
}

export function testRequest({ key, model }) {
  return {
    url: API_URL,
    headers: headersFor(key),
    body: { model, input: [{ type: "user_input", content: [{ type: "text", text: "Hi" }] }], stream: true, store: false, generation_config: { max_output_tokens: 16 } },
  };
}

export function classify(status, error) {
  const about = `${error.message} ${error.status} ${error.code} ${JSON.stringify(error.details ?? "")}`;
  if (status === 400 && /api.?key/i.test(about)) return "bad_key";
  if (status === 403 && /billing|payment|credit/i.test(about)) return "no_credit";
  return classifyCommon(status);
}

export function translator() {
  const calls = new Set();
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  let stop = null;
  return {
    result: () => ({ stop, usage, finished: stop !== null }),
    apply(ev) {
      const d = ev?.data;
      if (!d || typeof d !== "object") return [];
      const type = d.event_type ?? ev.event;
      if (type === "step.start" && d.step?.type === "function_call") {
        calls.add(d.index);
        const args = d.step.arguments;
        const full = args && typeof args === "object" && Object.keys(args).length;
        return full ? [{ type: "tool_delta", call: d.index, json: JSON.stringify(args) }] : [];
      }
      if (type === "step.delta") {
        if (d.delta?.type === "text" && d.delta.text) return [{ type: "text", text: d.delta.text }];
        if (d.delta?.type === "arguments_delta" && calls.has(d.index) && d.delta.arguments) return [{ type: "tool_delta", call: d.index, json: d.delta.arguments }];
        return [];
      }
      if (type === "step.stop") return calls.has(d.index) ? [{ type: "tool_end", call: d.index }] : [];
      if (type === "interaction.completed") {
        const status = d.interaction?.status;
        const u = d.interaction?.usage;
        usage.input = u?.total_input_tokens ?? 0;
        usage.output = (u?.total_output_tokens ?? 0) + (u?.total_thought_tokens ?? 0);
        usage.cacheRead = u?.total_cached_tokens ?? 0;
        if (status === "failed" || status === "cancelled") return [{ type: "error", code: "failed" }];
        stop = status === "incomplete" ? "max_tokens" : "end_turn";
        return [];
      }
      if (type === "error") {
        const code = Number(d.error?.code);
        return [{ type: "error", code: code === 429 ? "busy" : code >= 500 ? "provider_down" : "failed" }];
      }
      return [];
    },
  };
}
