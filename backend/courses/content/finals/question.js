export const R = String.raw;

export const Q = (q, choices, why, more = {}) => ({
  q,
  choices: choices.map((c) => c.replace(/^\*/, "")),
  ok: choices.flatMap((c, i) => (c.startsWith("*") ? [i] : [])),
  why,
  ...more,
});
