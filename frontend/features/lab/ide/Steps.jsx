"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../../../components/Icon";
import IconButton from "../../../components/IconButton";
import styles from "./Ide.module.css";

const ALGO_TYPE = { int: "ENTIER", float: "REEL", str: "CHAINE", bool: "BOOLEEN", list: "TABLEAU" };
const algoValue = (v) => (v === undefined ? v : String(v).replace(/\bNone\b/g, "?").replace(/\bTrue\b/g, "VRAI").replace(/\bFalse\b/g, "FAUX"));

const keyOf = (f, i, v) => `${i}/${f.name}/${v.name}`;
const flat = (step) => {
  const m = new Map();
  step?.frames.forEach((f, i) =>
    f.vars.forEach((v) => {
      m.set(keyOf(f, i, v), v.v ?? "");
      v.cells?.forEach((c, k) => m.set(`${keyOf(f, i, v)}/${k}`, c));
      v.pairs?.forEach(([k, c]) => m.set(`${keyOf(f, i, v)}/${k}`, c));
    }),
  );
  return m;
};

export default function Steps({ tx, result, lang, index, onIndex }) {
  const [playing, setPlaying] = useState(false);
  const { steps } = result;
  const step = steps[index];
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => onIndex(index + 1), 550);
    return () => clearTimeout(timer);
  }, [playing, index, last, onIndex]);

  const before = useMemo(() => flat(steps[index - 1]), [steps, index]);
  const shared = useMemo(() => {
    const seen = new Map();
    step?.frames.forEach((f) => f.vars.forEach((v) => v.id && seen.set(v.id, (seen.get(v.id) ?? 0) + 1)));
    return seen;
  }, [step]);
  if (!step) return <p className={styles.quiet}>{tx.stepsEmpty}</p>;

  const value = lang === "algo" ? algoValue : (v) => v;
  const type = (t) => (lang === "algo" ? (ALGO_TYPE[t] ?? t) : t);
  const go = (i) => {
    setPlaying(false);
    onIndex(Math.max(0, Math.min(last, i)));
  };
  const base = lang === "algo" ? 1 : 0;

  return (
    <div className={styles.steps}>
      <div className={styles.player} dir="ltr">
        <IconButton icon="skipPrevious" label={tx.first} onClick={() => go(0)} disabled={!index} />
        <IconButton icon="chevronLeft" label={tx.back} onClick={() => go(index - 1)} disabled={!index} />
        <IconButton icon={playing ? "pause" : "play"} label={playing ? tx.pause : tx.play} onClick={() => (index >= last ? (onIndex(0), setPlaying(true)) : setPlaying(!playing))} />
        <IconButton icon="chevronRight" label={tx.next} onClick={() => go(index + 1)} disabled={index >= last} />
        <IconButton icon="skipNext" label={tx.last} onClick={() => go(last)} disabled={index >= last} />
      </div>
      <input type="range" min={0} max={last} value={index} onChange={(e) => go(Number(e.target.value))} aria-label={tx.stepSlider} className={styles.slider} dir="ltr" />
      <p className={styles.stepLine}>
        <span>{tx.stepOf.replace("{a}", index + 1).replace("{b}", steps.length)}</span>
        <b>{step.end ? tx.stepEnd : step.error ? tx.stepError : step.ret !== undefined ? tx.stepReturn.replace("{n}", step.line) : tx.stepAt.replace("{n}", step.line)}</b>
      </p>
      {result.cut && index === last && <p className={styles.quiet}>{tx.stepsCut}</p>}
      <div className={styles.frames} dir="ltr">
        {[...step.frames].reverse().map((f, r) => {
          const i = step.frames.length - 1 - r;
          const main = f.global || f.name === "__main__";
          return (
            <section key={i} className={styles.frame} data-top={r === 0 || undefined}>
              <header>
                <b>{f.global ? tx.globals : main ? tx.mainFrame : `${f.name}()`}</b>
                {!f.global && f.line > 0 && <small>{tx.lineShort.replace("{n}", f.line)}</small>}
              </header>
              {f.vars.length === 0 && <p className={styles.quiet}>{tx.noVars}</p>}
              {f.vars.map((v) => {
                const k = keyOf(f, i, v);
                const fresh = index > 0 && before.get(k) !== (v.v ?? "");
                return (
                  <div key={v.name} className={styles.variable}>
                    <span className={styles.varName}>
                      <b>{v.name}</b>
                      <small title={v.addr}>
                        {type(v.type)}
                        {shared.get(v.id) > 1 ? ` #${v.id}` : ""}
                      </small>
                    </span>
                    {v.cells ? (
                      <span className={styles.cells}>
                        {v.cells.map((c, n) => (
                          <span key={n} className={styles.cell} data-new={(index > 0 && before.get(`${k}/${n}`) !== c) || undefined}>
                            <small>{v.type === "set" ? "" : n + base}</small>
                            <b>{value(c)}</b>
                          </span>
                        ))}
                        {v.n > v.cells.length && <span className={styles.more}>+{v.n - v.cells.length}</span>}
                        {v.n === 0 && <span className={styles.more}>{tx.emptyList}</span>}
                      </span>
                    ) : v.pairs ? (
                      <span className={styles.pairs}>
                        {v.pairs.map(([name, c]) => (
                          <span key={name} data-new={(index > 0 && before.get(`${k}/${name}`) !== c) || undefined}>
                            <small>{name}</small>
                            <b>{value(c)}</b>
                          </span>
                        ))}
                        {v.n === 0 && <span className={styles.more}>{tx.emptyList}</span>}
                      </span>
                    ) : (
                      <code className={styles.value} data-new={fresh || undefined} data-none={v.v === "?" || (lang === "algo" && v.v === "None") || undefined}>
                        {value(v.v)}
                      </code>
                    )}
                  </div>
                );
              })}
              {r === 0 && step.ret !== undefined && (
                <p className={styles.returned}>
                  <Icon name="undo" size={16} />
                  {tx.returns} <code>{value(step.ret)}</code>
                </p>
              )}
            </section>
          );
        })}
        {step.heap && (
          <section className={styles.frame}>
            <header>
              <b>{tx.heap}</b>
            </header>
            {step.heap.map((h) => (
              <div key={h.addr} className={styles.variable}>
                <span className={styles.varName}>
                  <b>malloc</b>
                  <small>{h.addr}</small>
                </span>
                <code className={styles.value}>{tx.bytes.replace("{n}", h.n)}</code>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
