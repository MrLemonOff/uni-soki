const plain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export default function merge(base, extra) {
  const out = { ...base };
  for (const [key, value] of Object.entries(extra)) out[key] = plain(value) && plain(out[key]) ? merge(out[key], value) : value;
  return out;
}
