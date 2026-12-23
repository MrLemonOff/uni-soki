import { classifyCommon } from "./http.js";

const API_URL = "https://api.openai.com/v1/responses";
const NO_CREDIT = /insufficient_quota|credit_balance_exhausted|spend_limit_exceeded|usage_limit_exceeded/;

function input(turn) {
  if (turn.role === "assistant") return { role: "assistant", content: turn.text };
  const parts = (turn.images ?? []).map((img) => ({ type: "input_image", image_url: `data:${img.mediaType};base64,${img.data}` }));
  if (turn.text.trim() || !parts.length) parts.push({ type: "input_text", text: turn.text.trim() ? turn.text : "(image)" });
  return { role: "user", content: parts };
}

const headersFor = (key) => ({ "content-type": "application/json", authorization: `Bearer ${key}` });

export function request({ key, model, system, turns, tool, maxTokens }) {
  const body = { model, instructions: system.join("\n\n"), input: turns.map(input), stream: true, store: false, max_output_tokens: maxTokens };
  if (tool) {
    body.tools = [{ type: "function", name: tool.name, description: tool.description, parameters: tool.schema, strict: false }];
    body.tool_choice = "auto";
  }
  return { url: API_URL, headers: headersFor(key), body };
}

export function testRequest({ key, model }) {
  return { url: API_URL, headers: headersFor(key), body: { model, input: "Hi", stream: true, store: false, max_output_tokens: 16 } };
}

export function classify(status, error) {
  if (status === 429 && NO_CREDIT.test(`${error.code} ${error.type}`)) return "no_credit";
  return classifyCommon(status);
}

export function translator() {
  const streamed = new Set();
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  let stop = null;
  let refused = false;
  const addUsage = (u) => {
    if (!u) return;
    usage.input = u.input_tokens ?? 0;
    usage.output = u.output_tokens ?? 0;
    usage.cacheRead = u.input_tokens_details?.cached_tokens ?? 0;
  };
  return {
    result: () => ({ stop: stop && refused ? "refusal" : stop, usage, finished: stop !== null }),
    apply(ev) {
      const d = ev?.data;
      if (!d || typeof d !== "object") return [];
      const type = d.type ?? ev.event;
      if (type === "response.output_text.delta") return d.delta ? [{ type: "text", text: d.delta }] : [];
      if (type === "response.refusal.delta") {
        refused = true;
        return d.delta ? [{ type: "text", text: d.delta }] : [];
      }
      if (type === "response.function_call_arguments.delta") {
        streamed.add(d.output_index);
        return d.delta ? [{ type: "tool_delta", call: d.output_index, json: d.delta }] : [];
      }
      if (type === "response.output_item.done" && d.item?.type === "function_call") {
        const out = streamed.has(d.output_index) || !d.item.arguments ? [] : [{ type: "tool_delta", call: d.output_index, json: d.item.arguments }];
        return [...out, { type: "tool_end", call: d.output_index }];
      }
      if (type === "response.completed") {
        stop = "end_turn";
        addUsage(d.response?.usage);
      } else if (type === "response.incomplete") {
        stop = "max_tokens";
        addUsage(d.response?.usage);
      } else if (type === "response.failed" || type === "error") {
        const kind = String(d.response?.error?.code ?? d.code ?? d.error?.code ?? "");
        const code = NO_CREDIT.test(kind) ? "no_credit" : /rate_limit|slow_down/.test(kind) ? "busy" : /server|overloaded/.test(kind) ? "provider_down" : "failed";
        return [{ type: "error", code }];
      }
      return [];
    },
  };
}
