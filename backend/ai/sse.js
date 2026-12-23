function parseBlock(block) {
  let event = "message";
  const data = [];
  for (const line of block.split("\n")) {
    if (!line || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value;
    else if (field === "data") data.push(value);
  }
  if (!data.length) return null;
  const raw = data.join("\n");
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  return { event, data: parsed, raw };
}

export function createSseParser() {
  let buffer = "";
  let pendingCr = false;
  const drain = (final) => {
    const events = [];
    let cut = buffer.indexOf("\n\n");
    while (cut !== -1) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      const ev = parseBlock(block);
      if (ev) events.push(ev);
      cut = buffer.indexOf("\n\n");
    }
    if (final && buffer.trim()) {
      const ev = parseBlock(buffer);
      buffer = "";
      if (ev) events.push(ev);
    }
    return events;
  };
  return {
    push(chunk) {
      let text = (pendingCr ? "\r" : "") + String(chunk ?? "");
      pendingCr = text.endsWith("\r");
      if (pendingCr) text = text.slice(0, -1);
      buffer += text.replace(/\r\n?/g, "\n");
      return drain(false);
    },
    flush() {
      if (pendingCr) buffer += "\n";
      pendingCr = false;
      return drain(true);
    },
  };
}
