"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { Flag, Pop, PopItem } from "./parts";
import { DateMenu, PriorityMenu } from "./Tasks";
import { COLORS, dueInfo, parseQuick } from "./plannerUtils";
import styles from "./Planner.module.css";

export default function AddBar({ lists, listId, defaultDue = null, today, onAdd, inputRef }) {
  const { t, locale } = useI18n();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(undefined);
  const [priority, setPriority] = useState(undefined);
  const [target, setTarget] = useState(null);

  const parsed = parseQuick(title, today);
  const finalDue = due !== undefined ? due : parsed.due !== undefined ? parsed.due : defaultDue;
  const finalPriority = priority !== undefined ? priority : parsed.priority ?? 0;
  const finalList = target ?? listId ?? lists[0]?.id ?? null;
  const theList = lists.find((l) => l.id === finalList);
  const info = dueInfo(finalDue, today, locale, t);

  function reset() {
    setTitle("");
    setDue(undefined);
    setPriority(undefined);
  }

  function submit(e) {
    e.preventDefault();
    if (!parsed.title) return;
    onAdd(finalList, { title: parsed.title, due: finalDue, priority: finalPriority });
    reset();
    inputRef.current?.focus();
  }

  return (
    <form className={styles.addBar} onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && (reset(), inputRef.current?.blur())}>
      <span className={styles.addIcon}>
        <Icon name="add" size={22} />
      </span>
      <input ref={inputRef} className={styles.addInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("planner.add.placeholder")} maxLength={200} dir="auto" aria-label={t("planner.addTask")} />
      <div className={styles.addChips}>
        <Pop
          align="end"
          trigger={({ toggle }) => (
            <button type="button" className={styles.chip} data-state={info?.state} data-set={finalDue ? true : undefined} onClick={toggle}>
              <Icon name="event" size={16} />
              <span>{info ? info.label : t("planner.when.date")}</span>
            </button>
          )}
        >
          {(c) => <DateMenu value={finalDue} today={today} onPick={setDue} close={c} />}
        </Pop>
        <Pop
          align="end"
          trigger={({ toggle }) => (
            <button type="button" className={styles.chip} data-set={finalPriority ? true : undefined} onClick={toggle} aria-label={t("planner.task.priority")} title={t("planner.task.priority")}>
              <Flag p={finalPriority} size={16} />
              {finalPriority ? <span>{t(`planner.priority.p${finalPriority}`)}</span> : null}
            </button>
          )}
        >
          {(c) => <PriorityMenu value={finalPriority} onPick={setPriority} close={c} />}
        </Pop>
        {lists.length > 1 && (
          <Pop
            align="end"
            trigger={({ toggle }) => (
              <button type="button" className={styles.chip} onClick={toggle}>
                <i className={styles.dot} style={{ background: COLORS[theList?.color ?? "blue"] }} />
                <span>{theList?.name ?? t("planner.inbox")}</span>
              </button>
            )}
          >
            {(c) => lists.map((l) => <PopItem key={l.id} iconNode={<i className={styles.dot} style={{ background: COLORS[l.color] }} />} label={l.name} selected={l.id === finalList} onClick={() => (setTarget(l.id), c())} />)}
          </Pop>
        )}
      </div>
      <button type="submit" className={styles.addBtn} disabled={!parsed.title}>
        {t("planner.task.add")}
      </button>
    </form>
  );
}
