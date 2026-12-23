const RETRY_MS = 1200;

export function endpoint(url) {
  const test = String(process.env.SOKI_AI_TEST_URL ?? "").trim().replace(/\/$/, "");
  if (process.env.NODE_ENV === "production" || !/^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(test)) return url;
  const target = new URL(url);
  return `${test}${target.pathname}${target.search}`;
}

export const isAbort = (err, signal) => signal?.aborted || err?.name === "AbortError";

function wait(ms, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });
}

async function errorBody(res) {
  try {
    const data = await res.json();
    const error = (Array.isArray(data) ? data[0]?.error : data?.error) ?? {};
    return { ...error, message: String(error.message ?? "") };
  } catch {
    return { message: "" };
  }
}

export async function openRequest({ spec, classify, signal, retry = true }) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let res;
    try {
      res = await fetch(endpoint(spec.url), { method: "POST", headers: spec.headers, body: JSON.stringify(spec.body), signal });
    } catch (err) {
      if (isAbort(err, signal)) return { error: "aborted" };
      return { error: "provider_down" };
    }
    if (res.ok && res.body) return { res };
    const code = classify(res.status, await errorBody(res));
    if (retry && attempt === 0 && (code === "busy" || code === "provider_down")) {
      await wait(RETRY_MS, signal);
      if (signal?.aborted) return { error: "aborted" };
      continue;
    }
    return { error: code, status: res.status };
  }
  return { error: "failed" };
}

export function classifyCommon(status) {
  if (status === 401 || status === 403) return "bad_key";
  if (status === 402) return "no_credit";
  if (status === 404) return "model_unavailable";
  if (status === 413) return "too_big";
  if (status === 429) return "busy";
  if (status >= 500) return "provider_down";
  return "failed";
}
