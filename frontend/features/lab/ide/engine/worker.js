import { execute } from "./run.js";

self.onmessage = ({ data }) => {
  if (data.kind === "check") {
    const results = data.tests.map((test) => {
      const r = execute(data.lang, { code: data.code, stdin: test.input.split("\n"), files: { ...data.files }, closed: true, limit: 4000 });
      return { status: r.status, out: r.out.filter((o) => o.t === "out").map((o) => o.s).join(""), error: r.error ?? null };
    });
    self.postMessage({ id: data.id, results });
    return;
  }
  const { times, files } = data.session;
  const result = execute(data.lang, data.session);
  self.postMessage({ id: data.id, result: { ...result, code: undefined, exit: result.code === undefined ? 0 : Number(result.code) }, times, files });
};
