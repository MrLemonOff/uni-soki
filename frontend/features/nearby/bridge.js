export function nearBridge() {
  if (typeof window === "undefined" || window.top !== window) return null;
  if (window.SokiNear)
    return {
      send: (op) => {
        if (!window.__sokiNearKey) return false;
        window.SokiNear.call(window.__sokiNearKey, JSON.stringify(op));
        return true;
      },
    };
  if (window.__TAURI_INTERNALS__)
    return {
      send: (op) => {
        window.__TAURI_INTERNALS__.invoke("near", { op: JSON.stringify(op) }).catch(() => {});
        return true;
      },
    };
  return null;
}
