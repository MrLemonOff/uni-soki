(() => {
  if (window.top !== window || location.hostname === "tauri.localhost") return;
  let last = "";
  const send = () => {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const color = (name) => style.getPropertyValue(`--md-sys-color-${name}`).trim();
    const page = color("surface");
    const hex = /^#([0-9a-f]{6})$/i.exec(page);
    if (!hex) return;
    const value = parseInt(hex[1], 16);
    const theme = {
      lang: root.lang,
      dark: ((value >> 16) * 299 + ((value >> 8) & 255) * 587 + (value & 255) * 114) / 1000 < 128,
      bar: color("surface-container"),
      page,
      text: color("on-surface"),
      muted: color("on-surface-variant"),
      line: color("outline-variant"),
      primary: color("primary"),
      onPrimary: color("on-primary"),
    };
    const key = JSON.stringify(theme);
    if (key === last || !window.__TAURI_INTERNALS__) return;
    last = key;
    window.__TAURI_INTERNALS__.invoke("theme", { theme }).catch(() => {
      last = "";
    });
  };
  const start = () => {
    const css = document.createElement("style");
    css.textContent = 'a[href="/download"]{display:none!important}';
    document.head.append(css);
    send();
    new MutationObserver(send).observe(document.documentElement, { attributes: true });
    setInterval(send, 1500);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
