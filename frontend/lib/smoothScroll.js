const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

let frame = 0;

export function smoothScrollTo(el, { offset = 88, duration = 700 } = {}) {
  if (!el || typeof window === "undefined") return;
  const start = window.scrollY;
  const end = Math.max(0, Math.min(start + el.getBoundingClientRect().top - offset, document.documentElement.scrollHeight - window.innerHeight));
  const reduce = document.documentElement.hasAttribute("data-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cancelAnimationFrame(frame);
  if (reduce || Math.abs(end - start) < 2) {
    window.scrollTo(0, end);
    return;
  }
  const time = Math.min(1100, Math.max(420, duration * Math.min(1.4, Math.abs(end - start) / 700)));
  const t0 = performance.now();
  const stop = () => cancelAnimationFrame(frame);
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchstart", stop, { once: true, passive: true });
  const step = (now) => {
    const p = Math.min(1, (now - t0) / time);
    window.scrollTo(0, start + (end - start) * ease(p));
    if (p < 1) frame = requestAnimationFrame(step);
    else {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    }
  };
  frame = requestAnimationFrame(step);
}
