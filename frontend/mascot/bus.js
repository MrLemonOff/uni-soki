export const MASCOT_EVENT = "soki-mascot";

export function mascotEvent(mood) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(MASCOT_EVENT, { detail: mood }));
}
