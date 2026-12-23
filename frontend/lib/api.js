async function send(method, url, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ...data, ok: res.ok && data.ok !== false };
  } catch {
    return { ok: false, status: 0, message: "network" };
  }
}

export const getJSON = (url) => send("GET", url);
export const postJSON = (url, body) => send("POST", url, body ?? {});
export const patchJSON = (url, body) => send("PATCH", url, body ?? {});
export const putJSON = (url, body) => send("PUT", url, body ?? {});
export const deleteJSON = (url, body) => send("DELETE", url, body);
