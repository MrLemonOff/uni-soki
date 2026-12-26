"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../../i18n/I18nProvider";
import Icon from "../../../components/Icon";
import { useToast } from "../../../components/Providers";
import Tex from "../../courses/Tex";
import { EXPERIMENTS } from "../experiments";
import Stage from "./Stage";
import { analysis } from "./sims/analysis";
import { algebra } from "./sims/algebra";
import { electro } from "./sims/electro";
import { thermo } from "./sims/thermo";
import { logic } from "./sims/logic";
import { cpu, limit, mirror, truth, venn } from "./sims/more";
import styles from "./Bench.module.css";

const SETS = { analyse: [analysis[0], limit, ...analysis.slice(1)], algebre: [truth, venn, ...algebra], electrostatique: [...electro, mirror], mecanique: thermo, architecture: [cpu, ...logic] };
const MODE_KEY = "soki_lab_mode";

const defaults = (exp) => Object.fromEntries(exp.vars.map((v) => [v.id, v.init]));

function Field({ spec, value, name, hint, onChange }) {
  const [draft, setDraft] = useState(null);
  const read = (raw) => (raw.trim() === "" ? NaN : Number(raw.replace(",", ".")));
  const fit = (n) => Math.min(spec.max, Math.max(spec.min, +(Math.round((n - spec.min) / spec.step) * spec.step + spec.min).toFixed(4)));
  const type = (raw) => {
    setDraft(raw);
    const n = read(raw);
    if (n >= spec.min && n <= spec.max) onChange(fit(n));
  };
  const leave = () => {
    const n = draft === null ? NaN : read(draft);
    if (Number.isFinite(n)) onChange(fit(n));
    setDraft(null);
  };
  return (
    <div className={styles.field}>
      <div className={styles.fieldHead}>
        <div className={styles.fieldName}>
          <b>
            {name} <bdi>{spec.sym}</bdi>
          </b>
          <small>{hint}</small>
        </div>
        <label className={styles.number} dir="ltr">
          <input type="text" inputMode="decimal" value={draft ?? String(value)} onFocus={(e) => e.target.select()} onChange={(e) => type(e.target.value)} onBlur={leave} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label={name} />
          {spec.unit && <span>{spec.unit}</span>}
        </label>
      </div>
      <input type="range" min={spec.min} max={spec.max} step={spec.step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={name} />
    </div>
  );
}

const Results = memo(function Results({ rows, text }) {
  return rows.map(([formula, numbers, key]) => (
    <div key={key} className={styles.result}>
      <p>{text[key]}</p>
      <div className={styles.math}>
        <Tex src={formula} display />
        {numbers && <Tex src={numbers} display />}
      </div>
    </div>
  ));
});

const fits = (exp, patch) =>
  Object.fromEntries(
    Object.entries(patch).map(([k, v]) => {
      const spec = exp.vars.find((x) => x.id === k);
      return [k, spec.options ? v : Math.min(spec.max, Math.max(spec.min, +(Math.round((v - spec.min) / spec.step) * spec.step + spec.min).toFixed(4)))];
    }),
  );

export default function Bench({ lab, start, only }) {
  const { t, rtl } = useI18n();
  const toast = useToast();
  const experiments = useMemo(() => (only ? SETS[lab].filter((e) => only.includes(e.id)) : SETS[lab]), [lab, only]);
  const [id, setId] = useState(experiments.some((e) => e.id === start) ? start : experiments[0].id);
  const [wish, setMode] = useState("2d");
  const [saved, setSaved] = useState({});
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [again, setAgain] = useState(0);
  const [applied, setApplied] = useState(0);
  const [said, setSaid] = useState({ id, phase: 0 });

  useEffect(() => {
    try {
      if (localStorage.getItem(MODE_KEY) === "3d") setMode("3d");
    } catch {}
  }, []);

  const exp = experiments.find((x) => x.id === id);
  const mode = exp.build ? wish : "2d";
  const values = useMemo(() => ({ ...defaults(exp), ...saved[exp.id] }), [exp, saved]);
  const data = useMemo(() => exp.setup(values), [exp, values]);
  const rows = useMemo(() => exp.results(values, data), [exp, values, data]);
  const text = t(`labs.${id}`);
  const word = (key) => text.d?.[key] ?? key;
  const name = (x) => t(`labs.${x}.name`);
  const phase = said.id === id ? said.phase : 0;
  const index = experiments.indexOf(exp);
  const lesson = EXPERIMENTS.find((e) => e.id === id).lesson;

  const pickMode = (next) => {
    setMode(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {}
  };
  const open = (next) => {
    setId(next);
    setPlaying(true);
    if (!only) window.history.replaceState(null, "", `/lab/${lab}?exp=${next}`);
  };
  const go = (step) => open(experiments[(index + step + experiments.length) % experiments.length].id);
  const change = (patch) => {
    setSaved((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
    setPlaying(true);
  };

  return (
    <div className={styles.lab} data-only={only ? (experiments.length > 1 ? "many" : "one") : undefined}>
      <nav className={styles.list} aria-label={t("labs.ui.pick")}>
        {experiments.map((x, i) => (
          <button key={x.id} type="button" aria-current={x.id === id ? "true" : undefined} onClick={() => open(x.id)}>
            <b>{i + 1}</b>
            <span>{name(x.id)}</span>
          </button>
        ))}
      </nav>
      <div className={styles.picker}>
        <button type="button" onClick={() => go(-1)} aria-label={t("labs.ui.prev")}>
          <Icon name={rtl ? "chevronRight" : "chevronLeft"} size={22} />
        </button>
        <select value={id} onChange={(e) => open(e.target.value)} aria-label={t("labs.ui.pick")}>
          {experiments.map((x, i) => (
            <option key={x.id} value={x.id}>
              {i + 1}. {name(x.id)}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => go(1)} aria-label={t("labs.ui.next")}>
          <Icon name={rtl ? "chevronLeft" : "chevronRight"} size={22} />
        </button>
      </div>
      <div className={styles.main}>
        <header className={styles.intro}>
          <div>
            <h2>{text.name}</h2>
            <p>{text.what}</p>
          </div>
          {exp.build && <div className={styles.modes} role="radiogroup" aria-label={t("labs.ui.view")}>
            {["2d", "3d"].map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} data-on={mode === m || undefined} onClick={() => pickMode(m)}>
                {m.toUpperCase()}
              </button>
            ))}
          </div>}
        </header>
        <div className={styles.columns}>
          <section className={styles.watch}>
            <Stage
              key={mode}
              mode={mode}
              label={text.name}
              rtl={rtl}
              exp={exp}
              values={values}
              data={data}
              word={word}
              playing={playing}
              slow={slow}
              restart={`${id}${JSON.stringify(values)}${again}`}
              onPhase={setSaid}
              onTouch={(patch) => {
                setSaved((all) => ({ ...all, [id]: { ...all[id], ...fits(exp, patch) } }));
                setApplied((n) => n + 1);
              }}
              onFail={() => {
                setMode("2d");
                toast(t("labs.ui.no3d"), { icon: "error" });
              }}
            />
          </section>
          <section className={styles.story}>
            <p className={styles.say} aria-live="polite">
              {text.say[phase] ?? text.say[0]}
            </p>
            {!exp.still && (
            <div className={styles.buttons}>
              <button type="button" className={styles.primary} onClick={() => setPlaying(!playing)}>
                <Icon name={playing ? "pause" : "play"} size={20} />
                {t(playing ? "labs.ui.pause" : "labs.ui.play")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAgain(again + 1);
                  setPlaying(true);
                }}
              >
                <Icon name="restart" size={20} />
                {t("labs.ui.restart")}
              </button>
              <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}>
                <Icon name="hourglass" size={20} />
                {t("labs.ui.slow")}
              </button>
            </div>
            )}
            {(mode === "3d" || exp.drag || exp.tap) && <p className={styles.tip}>{t(mode === "3d" ? "labs.ui.drag" : exp.drag ? "labs.ui.grab" : "labs.ui.tap")}</p>}
          </section>
          <section className={styles.values}>
            <div className={styles.head}>
              <h3>{t("labs.ui.values")}</h3>
              {saved[id] && (
                <button
                  type="button"
                  onClick={() => {
                    setSaved((all) => ({ ...all, [id]: undefined }));
                    setApplied((n) => n + 1);
                  }}
                >
                  {t("labs.ui.reset")}
                </button>
              )}
            </div>
            {exp.vars.map((v) =>
              v.options ? (
                <div key={`${id}:${v.id}`} className={styles.field}>
                  <div className={styles.fieldName}>
                    <b>{text.v[v.id][0]}</b>
                    <small>{text.v[v.id][1]}</small>
                  </div>
                  <div className={styles.choices} role="group" aria-label={text.v[v.id][0]}>
                    {v.options.map((o) => (
                      <button key={o} type="button" aria-pressed={values[v.id] === o} onClick={() => change({ [v.id]: o })}>
                        {v.tex ? <Tex src={v.tex[o]} /> : (text.o?.[o] ?? o)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <Field key={`${id}:${v.id}:${applied}`} spec={v} value={values[v.id]} name={text.v[v.id][0]} hint={text.v[v.id][1]} onChange={(n) => change({ [v.id]: n })} />
              ),
            )}
          </section>
          <section className={styles.results}>
            <h3>{t("labs.ui.results")}</h3>
            <Results rows={rows} text={text.r} />
          </section>
          <section className={styles.tries}>
            <h3>{t("labs.ui.tries")}</h3>
            {exp.tries.map((patch, i) => (
              <button
                key={`${id}:${i}`}
                type="button"
                onClick={() => {
                  change({ ...defaults(exp), ...patch });
                  setApplied((n) => n + 1);
                }}
              >
                <b>{i + 1}</b>
                <span>{text.tries[i]}</span>
              </button>
            ))}
            {!only && (
              <Link href={`/courses/${lesson}`} className={styles.lesson}>
                <Icon name="book" size={20} />
                {t("labs.ui.lesson")}
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
