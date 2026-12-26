"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Inline } from "../courses/Inline";
import Icon from "../../components/Icon";
import styles from "./ChoiceInputs.module.css";

export function autoScore(item, value) {
  if (item.type === "tf") {
    const v = value || {};
    const right = item.statements.filter(([k, , truth]) => v[k] === truth).length;
    return right / item.statements.length;
  }
  if (item.type === "qcm") {
    const answers = [].concat(item.answer);
    const picked = [].concat(value || []);
    if (answers.length === 1) return picked[0] === answers[0] ? 1 : 0;
    const hits = picked.filter((k) => answers.includes(k)).length;
    const misses = picked.length - hits;
    return Math.max(0, (hits - misses) / answers.length);
  }
  if (item.type === "match") {
    const v = value || {};
    const keys = Object.keys(item.pairs);
    return keys.filter((k) => v[k] === item.pairs[k]).length / keys.length;
  }
  return 0;
}

export function ruledScore(item, value, rule) {
  if (item.type !== "qcm") return { f: autoScore(item, value) };
  const answers = [].concat(item.answer);
  const picked = [].concat(value ?? []).filter(Boolean);
  if (!picked.length) return { f: 0, blank: true };
  if (picked.length > 1 && answers.length === 1) return { f: (rule.multi ?? rule.wrong) / item.pts };
  const exact = picked.length === answers.length && picked.every((k) => answers.includes(k));
  return { f: exact ? 1 : rule.wrong / item.pts };
}

export function isComplete(item, value) {
  if (item.type === "tf") return item.statements.every(([k]) => typeof value?.[k] === "boolean");
  if (item.type === "qcm") return [].concat(value || []).length > 0;
  if (item.type === "match") return Object.keys(item.pairs).every((k) => value?.[k]);
  return false;
}

export function TfInput({ item, value, checked, onChange, lang, t, hl }) {
  const v = value || {};
  return (
    <ul className={styles.tf}>
      {item.statements.map(([k, text, truth]) => (
        <li key={k} data-result={checked ? (v[k] === truth ? "right" : "wrong") : undefined}>
          <b className={styles.key} dir="ltr">
            {k}-
          </b>
          <span className={styles.stmt} lang={lang} dir="ltr" data-hl={hl ? `${hl}-${k}` : undefined}>
            <Inline text={text} />
          </span>
          <span className={styles.tfBtns} role="radiogroup" aria-label={`${k}-`}>
            {[true, false].map((b) => {
              const on = v[k] === b;
              const tone = checked ? (b === truth ? (on ? "right" : "missed") : on ? "wrong" : undefined) : undefined;
              return (
                <button key={String(b)} type="button" role="radio" aria-checked={on} data-on={on || undefined} data-tone={tone} disabled={checked} onClick={() => onChange({ ...v, [k]: on ? undefined : b })}>
                  {b ? t("exams.page.true") : t("exams.page.false")}
                </button>
              );
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function QcmInput({ item, value, checked, onChange, lang }) {
  const multi = Array.isArray(item.answer);
  const answers = [].concat(item.answer);
  const picked = [].concat(value || []);
  const pick = (k) => {
    if (!multi) return onChange(picked[0] === k ? null : k);
    onChange(picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k]);
  };
  return (
    <ul className={styles.qcm} role={multi ? "group" : "radiogroup"}>
      {item.choices.map(([k, text]) => {
        const on = picked.includes(k);
        const good = answers.includes(k);
        const tone = checked ? (good ? (on ? "right" : "missed") : on ? "wrong" : undefined) : undefined;
        return (
          <li key={k}>
            <button type="button" role={multi ? "checkbox" : "radio"} aria-checked={on} data-on={on || undefined} data-tone={tone} disabled={checked} onClick={() => pick(k)}>
              <span className={styles.choiceKey} dir="ltr">
                {checked && tone === "right" ? <Icon name="check" size={16} /> : checked && tone === "wrong" ? <Icon name="close" size={16} /> : k}
              </span>
              <span className={styles.choiceText} lang={lang} dir="ltr">
                <Inline text={text} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function center(el, box, side) {
  const r = el.getBoundingClientRect();
  return { x: (side === "right" ? r.right : r.left) - box.left, y: r.top + r.height / 2 - box.top };
}

const NO_LINKS = {};

export function MatchInput({ item, value, checked, onChange, lang, t }) {
  const v = value || NO_LINKS;
  const wrap = useRef(null);
  const lefts = useRef({});
  const rights = useRef({});
  const [active, setActive] = useState(null);
  const [lines, setLines] = useState([]);
  const [drag, setDrag] = useState(null);

  const link = useCallback(
    (l, r) => {
      const next = { ...v };
      for (const k of Object.keys(next)) if (next[k] === r) delete next[k];
      next[l] = r;
      onChange(next);
      setActive(null);
    },
    [v, onChange],
  );

  const measure = useCallback(() => {
    const box = wrap.current?.getBoundingClientRect();
    if (!box) return;
    const out = [];
    for (const [l, r] of Object.entries(v)) {
      const a = lefts.current[l];
      const b = rights.current[r];
      if (!a || !b) continue;
      out.push({ l, r, from: center(a, box, "right"), to: center(b, box, "left"), tone: checked ? (item.pairs[l] === r ? "right" : "wrong") : undefined });
    }
    if (checked)
      for (const [l, r] of Object.entries(item.pairs)) {
        if (v[l] === r) continue;
        const a = lefts.current[l];
        const b = rights.current[r];
        if (a && b) out.push({ l, r, from: center(a, box, "right"), to: center(b, box, "left"), tone: "missed" });
      }
    setLines(out);
  }, [v, checked, item.pairs]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const startDrag = (l, e) => {
    if (checked) return;
    const box = wrap.current.getBoundingClientRect();
    setDrag({ l, from: center(lefts.current[l], box, "right"), to: { x: e.clientX - box.left, y: e.clientY - box.top }, moved: false });
  };

  useEffect(() => {
    if (!drag) return;
    const move = (e) => {
      const box = wrap.current.getBoundingClientRect();
      setDrag((d) => d && { ...d, to: { x: e.clientX - box.left, y: e.clientY - box.top }, moved: true });
    };
    const up = (e) => {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-match-right]");
      if (hit) link(drag.l, hit.getAttribute("data-match-right"));
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [drag, link]);

  const linkedRight = new Set(Object.values(v));

  return (
    <div className={styles.match} ref={wrap} data-checked={checked || undefined}>
      <p className={`body-small ${styles.matchHint}`}>{t("exams.page.matchHint")}</p>
      <div className={styles.matchCols}>
        <ul>
          {item.left.map(([k, text]) => (
            <li key={k}>
              <button
                type="button"
                ref={(el) => (lefts.current[k] = el)}
                data-on={active === k || undefined}
                data-linked={v[k] ? true : undefined}
                data-tone={checked ? (v[k] === item.pairs[k] ? "right" : "wrong") : undefined}
                disabled={checked}
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse" && e.button !== 0) return;
                  startDrag(k, e);
                }}
                onClick={() => setActive(active === k ? null : k)}
                aria-pressed={active === k}
              >
                <b dir="ltr">{k}</b>
                <span lang={lang} dir="ltr">
                  <Inline text={text} />
                </span>
                <i className={styles.dot} />
              </button>
            </li>
          ))}
        </ul>
        <ul>
          {item.right.map(([k, text]) => (
            <li key={k}>
              <button
                type="button"
                ref={(el) => (rights.current[k] = el)}
                data-match-right={k}
                data-linked={linkedRight.has(k) || undefined}
                disabled={checked}
                onClick={() => {
                  if (active) link(active, k);
                }}
              >
                <i className={styles.dot} />
                <b dir="ltr">{k}</b>
                <span lang={lang} dir="ltr">
                  <Inline text={text} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <svg className={styles.lines} aria-hidden="true">
        {lines.map((ln) => (
          <line key={`${ln.l}-${ln.r}-${ln.tone || ""}`} x1={ln.from.x} y1={ln.from.y} x2={ln.to.x} y2={ln.to.y} data-tone={ln.tone} />
        ))}
        {drag?.moved && <line x1={drag.from.x} y1={drag.from.y} x2={drag.to.x} y2={drag.to.y} data-drag />}
      </svg>
      {!checked && Object.keys(v).length > 0 && (
        <button type="button" className={styles.matchClear} onClick={() => onChange({})}>
          <Icon name="restart" size={16} />
          {t("exams.page.matchReset")}
        </button>
      )}
    </div>
  );
}
