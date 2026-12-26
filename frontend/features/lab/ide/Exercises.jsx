"use client";

import { useState } from "react";
import Button from "../../../components/Button";
import Icon from "../../../components/Icon";
import SegmentedButton from "../../../components/SegmentedButton";
import { Inline } from "../../courses/Inline";
import { openAi, quoted } from "../../soki-ai/aiWindow";
import { EXERCISES, TOPICS } from "./exercises";
import { LANGS } from "./store";
import styles from "./Ide.module.css";

const OPTIONS = Object.entries(LANGS).map(([value, label]) => ({ value, label }));

export function ExerciseList({ tx, done, want, onWant, onPick }) {
  const solved = EXERCISES.filter((e) => done[e.id]?.length).length;
  const next = EXERCISES.find((e) => !done[e.id]?.length);
  return (
    <div className={styles.exList}>
      <SegmentedButton label={tx.language} value={want} onChange={onWant} check={false} options={OPTIONS} />
      {next && (
        <button type="button" className={styles.exNext} onClick={() => onPick(next.id)}>
          <small>{solved ? tx.goOn : tx.startHere}</small>
          <b>{next.title}</b>
          <Icon name="arrowForward" size={20} flipRtl />
        </button>
      )}
      <p className={styles.exProgress}>
        <span>{tx.solvedCount.replace("{a}", solved).replace("{b}", EXERCISES.length)}</span>
        <i style={{ "--p": solved / EXERCISES.length }} />
      </p>
      {TOPICS.map((topic) => (
        <section key={topic}>
          <h3>{tx.topics[topic]}</h3>
          {EXERCISES.map((e, i) =>
            e.topic === topic ? (
              <button key={e.id} type="button" className={styles.exItem} data-done={done[e.id]?.length ? "" : undefined} onClick={() => onPick(e.id)}>
                <i>{done[e.id]?.length ? <Icon name="check" size={16} /> : i + 1}</i>
                <span>{e.title}</span>
              </button>
            ) : null,
          )}
        </section>
      ))}
    </div>
  );
}

const clip = (s) => (s.length > 200 ? `${s.slice(0, 200)}...` : s);

function Demo({ tx, test }) {
  return (
    <div className={styles.demo} dir="ltr">
      {test.input && (
        <div>
          <small>{tx.youType}</small>
          <pre data-in="">{test.input}</pre>
        </div>
      )}
      <div>
        <small>{tx.itShows}</small>
        <pre>{test.output}</pre>
      </div>
    </div>
  );
}

export function ExerciseView({ tx, exercise: e, lang, want, onWant, done, checking, results, onBack, onCheck, onSolution, onReset }) {
  const [clues, setClues] = useState(0);
  const good = results?.filter((r) => r.ok).length ?? 0;
  const bad = results?.find((r) => !r.ok);
  const passed = results && good === results.length;
  const at = EXERCISES.indexOf(e);
  const next = EXERCISES[at + 1];
  return (
    <div className={styles.exView}>
      <div className={styles.exTop}>
        <button type="button" className={styles.linkBtn} onClick={() => onBack(null)}>
          <Icon name="arrowBack" size={18} flipRtl />
          {tx.allExercises}
        </button>
        <small>{tx.exerciseOf.replace("{a}", at + 1).replace("{b}", EXERCISES.length)}</small>
      </div>
      <h3>{e.title}</h3>
      <p dir="ltr" lang="fr" className={styles.exText}>
        <Inline text={e.text} />
      </p>
      <Demo tx={tx} test={e.tests[0]} />
      <SegmentedButton label={tx.language} value={lang ?? want} onChange={onWant} check={false} options={OPTIONS} />
      <Button icon="check" onClick={onCheck} loading={checking} fullWidth>
        {tx.check}
      </Button>

      {results && (
        <div className={styles.verdict} data-ok={passed || undefined} role="status">
          <p>
            <Icon name={passed ? "checkCircle" : "error"} size={22} />
            <b>{passed ? tx.passed : bad.error ? tx.crashed : tx.almost}</b>
          </p>
          {bad && bad.error && <p className={styles.verdictText}>{tx.hints[bad.error.hint] ? <Inline text={`${bad.error.line ? `${tx.lineShort.replace("{n}", bad.error.line)} : ` : ""}${tx.hints[bad.error.hint]}`} /> : `${bad.error.line ? `${tx.lineShort.replace("{n}", bad.error.line)} : ` : ""}${bad.error.message || bad.error.type}`}</p>}
          {bad && !bad.error && (
            <dl>
              {bad.input && (
                <div>
                  <dt>{tx.ifType}</dt>
                  <dd>
                    <pre dir="ltr">{bad.input}</pre>
                  </dd>
                </div>
              )}
              <div>
                <dt>{tx.mustShow}</dt>
                <dd>
                  <pre dir="ltr">{clip(bad.output)}</pre>
                </dd>
              </div>
              <div>
                <dt>{tx.yoursShows}</dt>
                <dd>
                  <pre dir="ltr" data-bad="">
                    {clip(bad.out.trim()) || tx.nothingShown}
                  </pre>
                </dd>
              </div>
            </dl>
          )}
          {passed && next && (
            <Button onClick={() => onBack(next.id)} fullWidth>
              {tx.nextExercise}
            </Button>
          )}
        </div>
      )}

      {clues > 0 && (
        <ol className={styles.clues} dir="ltr" lang="fr">
          {e.clues.slice(0, clues).map((c) => (
            <li key={c}>
              <Inline text={c} />
            </li>
          ))}
        </ol>
      )}
      <div className={styles.exHelp}>
        {clues < e.clues.length ? (
          <button type="button" onClick={() => setClues(clues + 1)}>
            <Icon name="lightbulb" size={18} />
            {clues ? tx.moreClue : tx.clue}
          </button>
        ) : (
          <button type="button" onClick={() => onSolution(e, lang ?? want)}>
            <Icon name="visibility" size={18} />
            {tx.solution}
          </button>
        )}
        <button type="button" data-needs-net="" data-part="ai" onClick={() => openAi({ text: `${quoted(`${e.title}\n${e.text}`)}\n\n${tx.askHint.replace("{lang}", LANGS[lang ?? want])}`, send: true })}>
          <Icon name="sparkle" size={18} />
          {tx.askSoki}
        </button>
        <button type="button" onClick={onReset}>
          <Icon name="restart" size={18} />
          {tx.restart}
        </button>
      </div>
      {done > 0 && !results && <p className={styles.quiet}>{tx.already}</p>}
    </div>
  );
}
