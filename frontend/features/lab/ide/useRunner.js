import { useCallback, useEffect, useRef, useState } from "react";

const IDLE = { phase: "idle", trace: false, result: null, name: null };

export default function useRunner() {
  const [state, setState] = useState(IDLE);
  const worker = useRef(null);
  const busy = useRef(false);
  const session = useRef(null);
  const id = useRef(0);
  const done = useRef(null);

  const kill = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    busy.current = false;
  }, []);

  useEffect(() => kill, [kill]);

  const post = useCallback(
    (message, onDone) => {
      if (busy.current) kill();
      if (!worker.current) {
        const w = new Worker(new URL("./engine/worker.js", import.meta.url), { type: "module" });
        w.onmessage = ({ data }) => {
          if (data.id !== id.current) return;
          busy.current = false;
          done.current?.(data);
        };
        w.onerror = () => {
          busy.current = false;
          worker.current = null;
          done.current?.({ result: { status: "error", out: [], steps: [], error: { type: "Internal", message: "", line: null, hint: "internal" } }, results: [] });
        };
        worker.current = w;
      }
      busy.current = true;
      done.current = onDone;
      worker.current.postMessage({ ...message, id: ++id.current });
    },
    [kill],
  );

  const go = useCallback(() => {
    const s = session.current;
    setState((x) => ({ ...x, phase: "running", trace: s.trace, name: s.name }));
    post({ kind: "run", lang: s.lang, session: { code: s.code, name: s.name, stdin: s.stdin, files: { ...s.files }, times: s.times, seed: s.seed, trace: s.trace, closed: s.closed } }, ({ result, times }) => {
      if (times) s.times = times;
      setState({ phase: result.status === "input" ? "input" : "done", trace: s.trace, name: s.name, result });
    });
  }, [post]);

  const run = useCallback(
    ({ lang, code, name, files, trace = false }) => {
      session.current = { lang, code, name, files, trace, stdin: [], times: [], seed: 1 + Math.floor(Math.random() * 1e9), closed: false };
      setState({ phase: "running", trace, name, result: null });
      go();
    },
    [go],
  );

  const feed = useCallback(
    (text) => {
      if (!session.current) return;
      session.current.stdin.push(...text.replace(/\r/g, "").split("\n"));
      go();
    },
    [go],
  );

  const endInput = useCallback(() => {
    if (!session.current) return;
    session.current.closed = true;
    go();
  }, [go]);

  const stop = useCallback(() => {
    kill();
    id.current++;
    setState((s) => ({ ...s, phase: "stopped" }));
  }, [kill]);

  const clear = useCallback(() => {
    kill();
    id.current++;
    session.current = null;
    setState(IDLE);
  }, [kill]);

  const check = useCallback((lang, code, files, tests) => new Promise((resolve) => post({ kind: "check", lang, code, files, tests }, ({ results }) => resolve(results))), [post]);

  return { state, run, feed, endInput, stop, clear, check };
}
