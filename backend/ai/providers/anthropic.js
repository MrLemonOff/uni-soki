import { classifyCommon } from "./http.js";

const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2026-10-21";
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

const FIELDS = [
  ["input_tokens", "input"],
  ["output_tokens", "output"],
  ["cache_read_input_tokens", "cacheRead"],
  ["cache_creation_input_tokens", "cacheWrite"],
];

function content(turn) {
  if (turn.role === "assistant") return turn.text;
  const blocks = (turn.images ?? []).map((img) => ({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.data } }));
  if (turn.text.trim()) blocks.push({ type: "text", text: turn.text });
  if (!blocks.length) return "(image)";
  return blocks.length === 1 && blocks[0].type === "text" ? blocks[0].text : blocks;
}

export function request({ key, model, system, turns, tool, maxTokens }) {
  const fallbacks = !model.includes("haiku");
  const [stable, ...rest] = system;
  const body = {
    model,
    max_tokens: maxTokens,
    stream: true,
    output_config: { effort: "medium" },
    system: [{ type: "text", text: stable, cache_control: { type: "ephemeral" } }, ...rest.map((text) => ({ type: "text", text }))],
    messages: turns.map((turn) => ({ role: turn.role, content: content(turn) })),
  };
  if (fallbacks) body.fallbacks = "default";
  if (tool) {
    body.tools = [{ name: tool.name, description: tool.description, input_schema: tool.schema, eager_input_streaming: true }];
    body.tool_choice = { type: "auto" };
  }
  const headers = { "content-type": "application/json", "x-api-key": key, "anthropic-version": API_VERSION };
  if (fallbacks) headers["anthropic-beta"] = FALLBACK_BETA;
  return { url: API_URL, headers, body };
}

export function testRequest({ key, model }) {
  return {
    url: API_URL,
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": API_VERSION },
    body: { model, max_tokens: 16, stream: true, messages: [{ role: "user", content: "Hi" }] },
  };
}

export function classify(status, error) {
  if (status === 400 && /credit balance/i.test(error.message)) return "no_credit";
  if (status === 529) return "busy";
  return classifyCommon(status);
}

export function translator() {
  const tools = new Set();
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  let stop = null;
  let finished = false;
  const addUsage = (u) => {
    for (const [from, to] of FIELDS) if (Number.isFinite(u?.[from]) && u[from] >= 0) usage[to] = u[from];
  };
  const stopName = () => (stop === null ? null : stop === "refusal" || stop === "max_tokens" ? stop : "end_turn");
  return {
    result: () => ({ stop: stopName(), usage, finished }),
    apply(ev) {
      const d = ev?.data;
      if (!d || typeof d !== "object") return [];
      const type = d.type ?? ev.event;
      if (type === "message_start") addUsage(d.message?.usage);
      else if (type === "content_block_start") {
        if (d.content_block?.type === "tool_use") tools.add(d.index);
        else if (d.content_block?.type === "text" && d.content_block.text) return [{ type: "text", text: d.content_block.text }];
      } else if (type === "content_block_delta") {
        if (d.delta?.type === "text_delta" && d.delta.text) return [{ type: "text", text: d.delta.text }];
        if (d.delta?.type === "input_json_delta" && tools.has(d.index) && d.delta.partial_json) return [{ type: "tool_delta", call: d.index, json: d.delta.partial_json }];
      } else if (type === "content_block_stop") {
        if (tools.has(d.index)) return [{ type: "tool_end", call: d.index }];
      } else if (type === "message_delta") {
        if (typeof d.delta?.stop_reason === "string") stop = d.delta.stop_reason;
        addUsage(d.usage);
      } else if (type === "message_stop") finished = true;
      else if (type === "error") {
        const kind = String(d.error?.type ?? "");
        const code = kind === "overloaded_error" || kind === "rate_limit_error" ? "busy" : kind === "billing_error" ? "no_credit" : "failed";
        return [{ type: "error", code }];
      }
      return [];
    },
  };
}
