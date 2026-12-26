"use client";

import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Flag from "../../components/Flag";
import Icon from "../../components/Icon";
import { spring } from "../../motion/springs";
import { Inline } from "./Inline";
import { TrueFalse } from "./Widgets";
export { Inline };
import { CODE_NAMES, codeLang, highlight } from "./highlight";
import { IMAGE_FILE, VIDEO_ID, imageUrl } from "../../../backend/courses/media.js";
import { handOff, runnable } from "../lab/ide/store";
import styles from "./Courses.module.css";

export function ProgressRing({ value = 0, size = 56, stroke = 5, color, children, label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <span className={styles.ring} style={{ width: size, height: size, "--c": color }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={styles.ringTrack} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={styles.ringFill}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ ...spring.iosSoft, delay: 0.15 }}
          style={{ opacity: pct > 0 ? 1 : 0 }}
        />
      </svg>
      <span className={styles.ringInner}>{children}</span>
    </span>
  );
}

const ART_FILES = ["analyse", "algebre", "electrostatique", "mecanique", "architecture", "programmation"];
const SUBJECT_ART = Object.fromEntries(ART_FILES.map((k) => [k, `/subjects/${k}.png?v=1`]));

export function SubjectBadge({ icon, image, imageBg, color, size = 44, artSize, subject }) {
  const art = SUBJECT_ART[subject];
  if (art) {
    size = artSize ?? size;
    return (
      <span className={styles.badge} data-art="" style={{ width: size, height: size }}>
        <img src={art} alt="" width={size} height={size} />
      </span>
    );
  }
  const flag = image?.startsWith("flag:") ? image.slice(5) : null;
  return (
    <span className={styles.badge} data-image={image ? "" : undefined} style={{ "--c": color, width: size, height: size, ...(image && imageBg ? { background: imageBg } : null) }}>
      {flag ? (
        <Flag code={flag} width={Math.round(size * 0.74)} />
      ) : image ? (
        <img src={image} alt="" width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} />
      ) : (
        <Icon name={icon} size={Math.round(size * 0.55)} />
      )}
    </span>
  );
}

export function StreakChip({ streak, t }) {
  return (
    <span className={styles.streakChip} data-on={streak.today || undefined} title={t("courses.streakBest", { n: streak.best })}>
      <Icon name="flame" size={18} />
      <span className={styles.streakNum}>{streak.current}</span>
    </span>
  );
}

export function Bar({ value, color }) {
  return (
    <span className={styles.bar} style={{ "--c": color }}>
      <motion.span initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} transition={{ ...spring.iosSoft, delay: 0.1 }} />
    </span>
  );
}

export function ChoiceQuestion({ q, choices, picked = null, answer = null, why = "", reveal = false, onPick, disabled = false, labels, extra }) {
  return (
    <>
      <h3 className={styles.quizQ}>
        <Inline text={q} />
      </h3>
      <div className={styles.choices}>
        {choices.map((c, i) => {
          const status = reveal ? (i === answer ? "right" : i === picked ? "wrong" : "dim") : i === picked ? "selected" : undefined;
          return (
            <button key={i} type="button" className={styles.choice} data-status={status} onClick={() => onPick?.(i)} disabled={disabled || reveal} aria-pressed={!reveal ? i === picked : undefined}>
              <span className={styles.choiceKey}>{String.fromCharCode(65 + i)}</span>
              <span className={styles.choiceText}>
                <Inline text={c} />
              </span>
              {status === "right" && <Icon name="checkCircle" size={20} />}
              {status === "wrong" && <Icon name="close" size={20} />}
            </button>
          );
        })}
      </div>
      <AnimatePresence initial={false}>
        {reveal && (
          <motion.div
            className={styles.explain}
            data-right={picked === answer || undefined}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ height: spring.iosSoft, opacity: { duration: 0.2 } }}
          >
            <div className={styles.explainInner}>
              <strong dir="auto">{picked === answer ? labels.right : labels.wrong}</strong>
              {why && (
                <span>
                  <Inline text={why} />
                </span>
              )}
              {extra}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function parseBody(body) {
  const blocks = [];
  let cur = null;
  const push = (b) => {
    blocks.push(b);
    cur = b;
  };
  const lines = String(body).split("\n");
  for (let n = 0; n < lines.length; n += 1) {
    const line = lines[n].trim();
    if (!line) {
      cur = null;
      continue;
    }
    if (line === ":code" || line.startsWith(":code ") || line.startsWith("```")) {
      const fence = line.startsWith("```");
      const end = fence ? "```" : ":end";
      const code = [];
      n += 1;
      while (n < lines.length && lines[n].trim() !== end) {
        code.push(lines[n].replace(/^(\s*)\u200b:end/, "$1:end"));
        n += 1;
      }
      push({ type: "code", lang: line.slice(fence ? 3 : 5).trim() || "text", code: dedent(code) });
      cur = null;
      continue;
    }
    if (line === ":table" || line.startsWith(":table ")) {
      const rows = [];
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        const row = lines[n].trim();
        if (row) rows.push(tableRow(row));
        n += 1;
      }
      push({ type: "table", caption: line.slice(6).trim(), head: rows[0] ?? [], rows: rows.slice(1) });
      cur = null;
      continue;
    }
    if (line.startsWith(":qcm ")) {
      const choices = [];
      let answer = 0;
      let why = "";
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        const row = lines[n].trim();
        if (row.startsWith("- ") || row.startsWith("* ")) {
          if (row.startsWith("* ")) answer = choices.length;
          choices.push(row.slice(2));
        } else if (row.startsWith("= ")) why = row.slice(2);
        n += 1;
      }
      push({ type: "qcm", q: line.slice(5), choices, answer, why });
      cur = null;
      continue;
    }
    if (line.startsWith(":check ")) {
      const [q, ans, ...why] = line.slice(7).split(" | ");
      push({ type: "check", q, answer: ans.trim() === "true", why: why.join(" | ") });
      cur = null;
      continue;
    }
    if (line.startsWith(":img ")) {
      const [file, ...caption] = line.slice(5).split(" | ");
      if (IMAGE_FILE.test(file.trim())) push({ type: "img", file: file.trim(), caption: caption.join(" | ") });
      cur = null;
      continue;
    }
    if (line.startsWith(":video ")) {
      const id = line.slice(7).trim();
      if (VIDEO_ID.test(id)) push({ type: "video", id });
      cur = null;
      continue;
    }
    if (line.startsWith(":task ")) {
      try {
        const task = JSON.parse(line.slice(6));
        if (task && typeof task === "object") push({ type: "task", id: `task-${n}`, task });
      } catch {}
      cur = null;
      continue;
    }
    if (line.startsWith(":try ")) {
      push({ type: "try", id: line.slice(5).trim() });
      cur = null;
      continue;
    }
    if (cur?.type === "ex" && (line.startsWith("= ") || line.startsWith("> "))) cur.steps.push(line.startsWith("= ") ? line.slice(2) : line);
    else if (line.startsWith("## ")) push({ type: "h", text: line.slice(3) });
    else if (line.startsWith("- ")) cur?.type === "list" ? cur.items.push(line.slice(2)) : push({ type: "list", items: [line.slice(2)] });
    else if (line.startsWith("> ")) cur?.type === "formula" ? cur.items.push(line.slice(2)) : push({ type: "formula", items: [line.slice(2)] });
    else if (/^\d+\.\s/.test(line)) {
      const item = line.replace(/^\d+\.\s/, "");
      cur?.type === "steps" ? cur.items.push(item) : push({ type: "steps", items: [item] });
    } else if (line.startsWith(":def ") || line.startsWith(":thm ")) {
      const [title, ...rest] = line.slice(5).split(" | ");
      push({ type: line.startsWith(":def") ? "def" : "thm", title: rest.length ? title : "", text: rest.length ? rest.join(" | ") : title });
    } else if (line.startsWith(":warn ")) cur?.type === "warn" ? cur.items.push(line.slice(6)) : push({ type: "warn", items: [line.slice(6)] });
    else if (line.startsWith(":tip ")) push({ type: "tip", text: line.slice(5) });
    else if (line.startsWith(":ex ")) push({ type: "ex", q: line.slice(4), steps: [] });
    else push({ type: "p", text: line });
  }
  return blocks;
}

function Qcm({ block: b, labels }) {
  const [picked, setPicked] = useState(null);
  return (
    <div className={styles.qcmCard}>
      <span className={styles.boxLabel}>
        <Icon name="help" size={16} />
        {labels.qcmTitle}
      </span>
      <ChoiceQuestion q={b.q} choices={b.choices} picked={picked} answer={b.answer} why={b.why} reveal={picked !== null} onPick={setPicked} labels={{ right: labels.checkRight, wrong: labels.checkWrong }} />
      {picked !== null && (
        <div className={styles.stepBar}>
          <button type="button" className={styles.stepBtn} onClick={() => setPicked(null)}>
            <Icon name="restart" size={16} />
            {labels.stepReset}
          </button>
        </div>
      )}
    </div>
  );
}

function tableRow(row) {
  const s = row.replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cell = "";
  let math = false;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === "\\" && i + 1 < s.length) {
      cell += ch + s[i + 1];
      i += 1;
    } else if (ch === "$") {
      math = !math;
      cell += ch;
    } else if (ch === "|" && !math) {
      cells.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

function dedent(lines) {
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}

export function CodeBlock({ code, lang, labels }) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const runs = labels.openCode ? runnable(codeLang(lang), code) : null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <figure className={styles.codeBlock} dir="ltr">
      <figcaption className={styles.codeHead}>
        <span className={styles.codeLang}>{CODE_NAMES[codeLang(lang)] ?? labels.langs?.[lang] ?? lang}</span>
        {runs && (
          <button type="button" className={styles.codeCopy} data-open="" data-part="lab" onClick={() => handOff(runs, code) && router.push("/lab/programmation")}>
            <Icon name="play" size={16} />
            <span>{labels.openCode}</span>
          </button>
        )}
        <button type="button" className={styles.codeCopy} onClick={copy}>
          <Icon name={copied ? "check" : "copy"} size={16} />
          <span>{copied ? labels.copied : labels.copy}</span>
        </button>
      </figcaption>
      <pre className={styles.codePre}>
        <code>
          {highlight(code, lang).map(([kind, text], i) => (
            <span key={i} data-t={kind || undefined}>
              {text}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

function WorkedExample({ block: b, labels }) {
  const stepped = Boolean(labels.stepShow) && b.steps.length > 1;
  const [shown, setShown] = useState(stepped ? 0 : b.steps.length);
  const visible = b.steps.slice(0, shown);
  const left = b.steps.length - shown;
  return (
    <div className={styles.example}>
      <span className={styles.boxLabel}>{labels.example}</span>
      <p className={styles.exQ}>
        <Inline text={b.q} />
      </p>
      {visible.length > 0 && (
        <div className={styles.exSol}>
          <span className={styles.exSolLabel}>{labels.solution}</span>
          {visible.map((x, j) => (
            <motion.div key={j} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              {x.startsWith("> ") ? (
                <span className={styles.exFormula} dir="ltr">
                  <Inline text={x.slice(2)} />
                </span>
              ) : (
                <p>
                  <Inline text={x} />
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}
      {stepped && (
        <div className={styles.stepBar}>
          {left > 0 && (
            <button type="button" className={styles.stepBtn} data-main onClick={() => setShown((n) => n + 1)}>
              <Icon name={shown === 0 ? "play" : "arrowForward"} size={18} flipRtl={shown > 0} />
              {shown === 0 ? labels.stepShow : labels.stepNext}
            </button>
          )}
          {left > 1 && (
            <button type="button" className={styles.stepBtn} onClick={() => setShown(b.steps.length)}>
              {labels.stepAll}
            </button>
          )}
          {shown > 0 && (
            <button type="button" className={styles.stepBtn} onClick={() => setShown(0)}>
              <Icon name="restart" size={16} />
              {labels.stepReset}
            </button>
          )}
          <span className={styles.small}>{labels.stepCount.replace("{n}", shown).replace("{total}", b.steps.length)}</span>
        </div>
      )}
    </div>
  );
}

export function sectionsOf(blocks) {
  return blocks.filter((b) => b.type === "h").map((b, i) => ({ id: `s-${i + 1}`, title: b.text }));
}

export function LessonBody({ blocks, labels, renderBlock }) {
  let h = 0;
  return blocks.map((b, i) => {
    switch (b.type) {
      case "h":
        h += 1;
        return (
          <h2 key={i} id={`s-${h}`} className={styles.secTitle}>
            <Inline text={b.text} />
          </h2>
        );
      case "list":
        return (
          <ul key={i} className={styles.list}>
            {b.items.map((x, j) => (
              <li key={j}>
                <Inline text={x} />
              </li>
            ))}
          </ul>
        );
      case "formula":
        return (
          <div key={i} className={styles.formula} dir="ltr">
            {b.items.map((x, j) => (
              <span key={j}>
                <Inline text={x} display />
              </span>
            ))}
          </div>
        );
      case "steps":
        return (
          <ol key={i} className={styles.steps}>
            {b.items.map((x, j) => (
              <li key={j}>
                <span className={styles.stepNum}>{j + 1}</span>
                <span>
                  <Inline text={x} />
                </span>
              </li>
            ))}
          </ol>
        );
      case "def":
      case "thm":
        return (
          <div key={i} className={styles.box} data-kind={b.type}>
            <span className={styles.boxLabel}>{b.title ? <Inline text={b.title} /> : b.type === "def" ? labels.def : labels.thm}</span>
            <p>
              <Inline text={b.text} />
            </p>
          </div>
        );
      case "warn":
        return (
          <div key={i} className={styles.box} data-kind="warn">
            <span className={styles.boxLabel}>
              <Icon name="warning" size={16} />
              {labels.warn}
            </span>
            <ul>
              {b.items.map((x, j) => (
                <li key={j}>
                  <Inline text={x} />
                </li>
              ))}
            </ul>
          </div>
        );
      case "tip":
        return (
          <div key={i} className={styles.box} data-kind="tip">
            <span className={styles.boxLabel}>
              <Icon name="lightbulb" size={16} />
              {labels.tip}
            </span>
            <p>
              <Inline text={b.text} />
            </p>
          </div>
        );
      case "ex":
        return <WorkedExample key={i} block={b} labels={labels} />;
      case "qcm":
        return <Qcm key={i} block={b} labels={labels} />;
      case "check":
        return <TrueFalse key={i} q={b.q} answer={b.answer} why={b.why} labels={labels} />;
      case "img":
        return (
          <figure key={i} className={styles.lessonFigure}>
            <img src={imageUrl(b.file)} alt={b.caption} loading="lazy" />
            {b.caption && (
              <figcaption>
                <Inline text={b.caption} />
              </figcaption>
            )}
          </figure>
        );
      case "video":
        return (
          <div key={i} className={styles.lessonVideo}>
            <iframe src={`https://www.youtube-nocookie.com/embed/${b.id}`} title="YouTube" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        );
      case "code":
        return <CodeBlock key={i} code={b.code} lang={b.lang} labels={labels} />;
      case "table":
        return (
          <figure key={i} className={styles.lessonTable}>
            {b.caption && (
              <figcaption>
                <Inline text={b.caption} />
              </figcaption>
            )}
            <div className={styles.lessonTableScroll}>
              <table>
                <thead>
                  <tr>
                    {b.head.map((c, k) => (
                      <th key={k}>
                        <Inline text={c} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, k) => (
                    <tr key={k}>
                      {r.map((c, m) => (
                        <td key={m}>
                          <Inline text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </figure>
        );
      case "task":
      case "try": {
        const node = renderBlock ? renderBlock(b) : null;
        return node ? <Fragment key={i}>{node}</Fragment> : null;
      }
      default:
        return (
          <p key={i} className={styles.para}>
            <Inline text={b.text} />
          </p>
        );
    }
  });
}
