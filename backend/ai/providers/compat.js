import { classifyCommon } from "./http.js";

const headersFor = (key) => ({ "content-type": "application/json", authorization: `Bearer ${key}` });

function message(turn, vision) {
  if (turn.role === "assistant") return { role: "assistant", content: turn.text };
  const images = vision ? turn.images ?? [] : [];
  const text = turn.text.trim() ? turn.text : "(image)";
  if (!images.length) return { role: "user", content: text };
  return { role: "user", content: [...images.map((img) => ({ type: "image_url", image_url: { url: `data:${img.mediaType};base64,${img.data}` } })), { type: "text", text }] };
}

export function compatible({ url: base, vision, slowStatus = 0 }) {
  const urlOf = () => (typeof base === "function" ? base() : base);
  return {
    request({ key, model, system, turns, tool, maxTokens }) {
      const url = urlOf();
      const body = { model, messages: [{ role: "system", content: system.join("\n\n") }, ...turns.map((t) => message(t, vision(model)))], stream: true, max_tokens: maxTokens };
      if (tool) {
        body.tools = [{ type: "function", function: { name: tool.name, description: tool.description, parameters: tool.schema } }];
        body.tool_choice = "auto";
      }
      return { url, headers: headersFor(key), body };
    },
    testRequest({ key, model }) {
      const url = urlOf();
      return { url, headers: headersFor(key), body: { model, messages: [{ role: "user", content: "Hi" }], stream: true, max_tokens: 16 } };
    },
    classify(status) {
      if (slowStatus && status === slowStatus) return "timeout";
      return classifyCommon(status);
    },
    translator() {
      const calls = new Set();
      const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
      let stop = null;
      let done = false;
      return {
        result: () => ({ stop, usage, finished: done }),
        apply(ev) {
          if (ev?.raw === "[DONE]") {
            done = true;
            return [];
          }
          const d = ev?.data;
          if (!d || typeof d !== "object") return [];
          if (d.error) {
            const code = Number(d.error.code);
            return [{ type: "error", code: code === 429 ? "busy" : code === 402 ? "no_credit" : code >= 500 ? "provider_down" : "failed" }];
          }
          const u = d.usage ?? d.x_groq?.usage;
          if (u) {
            usage.input = u.prompt_tokens ?? 0;
            usage.output = u.completion_tokens ?? 0;
            usage.cacheRead = u.prompt_tokens_details?.cached_tokens ?? 0;
          }
          const choice = d.choices?.[0];
          if (!choice) return [];
          const out = [];
          if (choice.delta?.content) out.push({ type: "text", text: choice.delta.content });
          for (const call of choice.delta?.tool_calls ?? []) {
            const index = call.index ?? 0;
            calls.add(index);
            if (call.function?.arguments) out.push({ type: "tool_delta", call: index, json: call.function.arguments });
          }
          if (choice.finish_reason) {
            if (choice.finish_reason === "error") return [{ type: "error", code: "failed" }];
            stop = choice.finish_reason === "length" ? "max_tokens" : choice.finish_reason === "content_filter" ? "refusal" : "end_turn";
            for (const index of calls) out.push({ type: "tool_end", call: index });
            calls.clear();
          }
          return out;
        },
      };
    },
  };
}
