"use client";

import { useMemo, useState } from "react";
import { useWord } from "./kit";
import styles from "./Sims.module.css";

const PROGRAMS = {
  gcd: {
    inputs: { a: 48, b: 18 },
    code: ["while (b != 0) {", "    r = a % b;", "    a = b;", "    b = r;", "}", 'printf("%d", a);'],
    run({ a, b }, step) {
      let r;
      for (;;) {
        step(0, { a, b, r });
        if (b === 0) break;
        r = a % b;
        step(1, { a, b, r });
        a = b;
        step(2, { a, b, r });
        b = r;
        step(3, { a, b, r });
      }
      step(5, { a, b, r }, String(a));
    },
  },
  factorial: {
    inputs: { n: 5 },
    code: ["f = 1;", "for (i = 2; i <= n; i++)", "    f = f * i;", 'printf("%d", f);'],
    run({ n }, step) {
      let f = 1;
      let i;
      step(0, { n, f, i });
      for (i = 2; ; i++) {
        step(1, { n, f, i });
        if (i > n) break;
        f *= i;
        step(2, { n, f, i });
      }
      step(3, { n, f, i }, String(f));
    },
  },
  prime: {
    inputs: { n: 29 },
    code: ["premier = 1;", "for (d = 2; d * d <= n && premier; d++)", "    if (n % d == 0) premier = 0;", 'printf("%d", premier);'],
    run({ n }, step) {
      let premier = 1;
      let d;
      step(0, { n, premier, d });
      for (d = 2; ; d++) {
        step(1, { n, premier, d });
        if (d * d > n || !premier) break;
        if (n % d === 0) premier = 0;
        step(2, { n, premier, d });
      }
      step(3, { n, premier, d }, String(premier));
    },
  },
  change: {
    inputs: { reste: 18 },
    code: ["piece = {10, 5, 2, 1};", "for (i = 0; i < 4; i++) {", "    k = reste / piece[i];", "    reste = reste % piece[i];", '    if (k > 0) printf("%d x %d DH\\n", k, piece[i]);', "}"],
    run({ reste }, step) {
      const piece = [10, 5, 2, 1];
      let k;
      let i;
      step(0, { reste, i, k });
      for (i = 0; i < 4; i++) {
        step(1, { reste, i, k });
        k = Math.floor(reste / piece[i]);
        step(2, { reste, i, k });
        reste %= piece[i];
        step(3, { reste, i, k });
        step(4, { reste, i, k }, k > 0 ? `${k} x ${piece[i]} DH` : undefined);
      }
    },
  },
};

export function Tracer() {
  const w = useWord();
  const [name, setName] = useState("gcd");
  const [values, setValues] = useState(PROGRAMS.gcd.inputs);
  const [at, setAt] = useState(0);
  const program = PROGRAMS[name];
  const steps = useMemo(() => {
    const list = [];
    const printed = [];
    program.run({ ...values }, (line, vars, out) => {
      if (out !== undefined) printed.push(out);
      list.push({ line, vars, out: printed.join("\n") });
    });
    return list;
  }, [program, values]);
  const step = steps[Math.min(at, steps.length - 1)];
  const choose = (next) => {
    setName(next);
    setValues(PROGRAMS[next].inputs);
    setAt(0);
  };
  return (
    <>
      <div className={styles.chips}>
        {Object.keys(PROGRAMS).map((key) => (
          <button key={key} type="button" className={styles.chip} aria-pressed={key === name} onClick={() => choose(key)}>
            {w(key)}
          </button>
        ))}
      </div>
      <div className={styles.chips} dir="ltr">
        {Object.entries(values).map(([key, value]) => (
          <label key={key} className={styles.input}>
            {key}
            <input
              type="number"
              min="0"
              max={key === "n" && name === "factorial" ? 12 : 9999}
              value={value}
              onChange={(e) => {
                const limit = key === "n" && name === "factorial" ? 12 : 9999;
                setValues((v) => ({ ...v, [key]: Math.max(0, Math.min(limit, Math.trunc(Number(e.target.value) || 0))) }));
                setAt(0);
              }}
            />
          </label>
        ))}
      </div>
      <div className={styles.tracer}>
        <ol className={styles.code} dir="ltr">
          {program.code.map((line, i) => (
            <li key={i} data-on={i === step.line ? "" : undefined}>
              {line}
            </li>
          ))}
        </ol>
        <div className={styles.state}>
          <span>{w("variables")}</span>
          <dl dir="ltr">
            {Object.entries(step.vars).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value ?? "?"}</dd>
              </div>
            ))}
          </dl>
          <span>{w("output")}</span>
          <pre dir="ltr">{step.out}</pre>
        </div>
      </div>
      <div className={styles.chips}>
        <button type="button" className={styles.chip} onClick={() => setAt(0)} disabled={at === 0}>
          {w("restart")}
        </button>
        <button type="button" className={styles.chip} onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0}>
          {w("previous")}
        </button>
        <button type="button" className={styles.chip} data-main="" onClick={() => setAt(at + 1)} disabled={at >= steps.length - 1}>
          {w("next")}
        </button>
        <span className={styles.hint} dir="ltr">
          {Math.min(at, steps.length - 1) + 1} / {steps.length}
        </span>
      </div>
    </>
  );
}

export function Bits() {
  const w = useWord();
  const [value, setValue] = useState(150);
  const bits = Array.from({ length: 8 }, (_, i) => (value >> (7 - i)) & 1);
  const used = bits.map((b, i) => (b ? 2 ** (7 - i) : null)).filter(Boolean);
  return (
    <>
      <div className={styles.bits} dir="ltr">
        {bits.map((bit, i) => (
          <button key={i} type="button" aria-pressed={bit === 1} onClick={() => setValue((v) => v ^ (1 << (7 - i)))}>
            <small>{2 ** (7 - i)}</small>
            <strong>{bit}</strong>
          </button>
        ))}
      </div>
      <p className={styles.sum} dir="ltr">
        {used.length ? used.join(" + ") : 0} = {value}
      </p>
      <div className={styles.chips} dir="ltr">
        <label className={styles.input}>
          {w("decimal")}
          <input type="number" min="0" max="255" value={value} onChange={(e) => setValue(Math.max(0, Math.min(255, Math.trunc(Number(e.target.value) || 0))))} />
        </label>
      </div>
      <dl className={styles.readouts}>
        {[
          [w("binary"), bits.join("")],
          [w("hex"), value.toString(16).toUpperCase().padStart(2, "0")],
          [w("octal"), value.toString(8)],
          [w("signed"), value > 127 ? value - 256 : value],
        ].map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd dir="ltr">{text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
