import { createSseParser } from "../sse.js";
import { isAbort, openRequest } from "./http.js";
import * as anthropic from "./anthropic.js";
import * as google from "./google.js";
import * as openai from "./openai.js";
import { compatible } from "./compat.js";
import { MODELS, PROVIDER_INFO, TEST_MODELS } from "./models.js";

const vision = (model) => MODELS.some((m) => m.model === model && m.vision);
const ADAPTERS = {
  anthropic,
  google,
  openai,
  groq: compatible({ url: "https://api.groq.com/openai/v1/chat/completions", vision }),
  openrouter: compatible({ url: "https://openrouter.ai/api/v1/chat/completions", vision }),
};

const RETRYABLE = new Set(["busy", "provider_down", "model_unavailable", "no_credit", "timeout"]);

export async function* streamModel(options) {
  const chain = [options.access, ...(options.access.fallbacks ?? [])];
  let accepted = false;
  for (let i = 0; i < chain.length; i += 1) {
    let next = false;
    for await (const ev of streamOnce({ ...options, access: chain[i] })) {
      if (ev.type === "accepted") {
        if (!accepted) yield ev;
        accepted = true;
        continue;
      }
      if (ev.type === "error" && !ev.sent && RETRYABLE.has(ev.code) && i < chain.length - 1) {
        next = true;
        break;
      }
      yield ev;
    }
    if (!next) return;
  }
}

async function* streamOnce({ access, system, turns, tool, signal, maxTokens = Infinity }) {
  const adapter = ADAPTERS[access.provider];
  const spec = adapter.request({ key: access.key, model: access.apiModel, system, turns, tool, maxTokens: Math.min(maxTokens, PROVIDER_INFO[access.provider].maxTokens) });
  const opened = await openRequest({ spec, classify: adapter.classify, signal });
  if (opened.error) {
    if (opened.status) console.warn(`[soki-ai] ${access.provider} returned HTTP ${opened.status} (${opened.error}, ${access.source} key).`);
    yield { type: "error", code: opened.error, sent: false };
    return;
  }
  yield { type: "accepted" };
  const parser = createSseParser();
  const reader = opened.res.body.getReader();
  const decoder = new TextDecoder();
  const translator = adapter.translator();
  let sent = false;
  const fail = (code) => ({ type: "error", code, sent, usage: translator.result().usage });
  try {
    for (;;) {
      const { value, done } = await reader.read();
      const events = done ? parser.flush() : parser.push(decoder.decode(value, { stream: true }));
      for (const ev of events) {
        for (const out of translator.apply(ev)) {
          if (out.type === "error") {
            yield fail(out.code);
            return;
          }
          sent = true;
          yield out;
        }
      }
      if (done || translator.result().finished) break;
    }
  } catch (err) {
    if (isAbort(err, signal)) yield fail("aborted");
    else {
      console.warn(`[soki-ai] The ${access.provider} stream broke:`, err?.message ?? "unknown");
      yield fail("failed");
    }
    return;
  } finally {
    reader.cancel().catch(() => {});
  }
  const { stop, usage } = translator.result();
  if (!stop) yield fail(signal?.aborted ? "aborted" : "failed");
  else yield { type: "done", stop, usage };
}

export async function testKey(provider, key, signal) {
  const adapter = ADAPTERS[provider];
  const opened = await openRequest({ spec: adapter.testRequest({ key, model: TEST_MODELS[provider] }), classify: adapter.classify, signal, retry: false });
  if (opened.error) return { ok: false, code: opened.error };
  await opened.res.body.cancel().catch(() => {});
  return { ok: true };
}
