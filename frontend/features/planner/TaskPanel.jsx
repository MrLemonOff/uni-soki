"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { formatDate } from "../../lib/format";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import { Flag, Pop, PopItem } from "./parts";
import { Check, DateMenu, DueChip } from "./Tasks";
import { COLORS, uid } from "./plannerUtils";
import ts from "./Tasks.module.css";

function Grow({ value, onChange, className, placeholder, maxLength }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} className={className} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} dir="auto" />;
}

export default function TaskPanel({ sel, data, today, onClose, editTask, moveTask, toggleTask, deleteTask }) {
  const { t, locale, rtl } = useI18n();
  const list = sel ? data.lists.find((l) => l.id === sel.listId) : null;
  const task = list?.tasks.find((x) => x.id === sel.taskId) ?? null;
  const [sub, setSub] = useState("");

  useEffect(() => {
    if (!task) return;
    const esc = (e) => e.key === "Escape" && !e.defaultPrevented && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [task, onClose]);

  useEffect(() => setSub(""), [sel?.taskId]);

  const set = (patch) => editTask(list.id, task.id, (x) => ({ ...x, ...(typeof patch === "function" ? patch(x) : patch) }));
  const setSubs = (fn) => set((x) => ({ subtasks: fn(x.subtasks ?? []) }));

  function addSub(e) {
    e.preventDefault();
    const title = sub.trim();
    if (!title) return;
    setSubs((s) => [...s, { id: uid(), title, done: false }]);
    setSub("");
  }

  const subs = task?.subtasks ?? [];
  const subDone = subs.filter((s) => s.done).length;

  return (
    <AnimatePresence>
      {task && (
        <>
          <motion.div className={ts.scrim} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className={ts.panel} role="dialog" aria-label={t("planner.task.edit")} initial={{ x: rtl ? -48 : 48, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: rtl ? -48 : 48, opacity: 0 }} transition={spring.ios}>
            <header className={ts.panelTop}>
              <Pop
                trigger={({ toggle }) => (
                  <button type="button" className={ts.crumb} onClick={toggle}>
                    <i className={ts.dot} style={{ background: COLORS[list.color] }} />
                    {list.name}
                    <Icon name="expand" size={16} />
                  </button>
                )}
              >
                {(c) =>
                  data.lists.map((l) => (
                    <PopItem key={l.id} iconNode={<i className={ts.dot} style={{ background: COLORS[l.color] }} />} label={l.name} selected={l.id === list.id} onClick={() => (l.id !== list.id && moveTask(list.id, l.id, task.id), c())} />
                  ))
                }
              </Pop>
              <span className={ts.grow} />
              <button type="button" className={ts.pinBtn} data-on={task.pinned || undefined} onClick={() => set({ pinned: !task.pinned })} aria-label={task.pinned ? t("planner.unpin") : t("planner.pin")} title={task.pinned ? t("planner.unpin") : t("planner.pin")}>
                <Icon name="pin" size={20} />
              </button>
              <IconButton icon="delete" label={t("planner.task.delete")} onClick={() => deleteTask(list.id, task.id)} className={ts.dangerIcon} />
              <IconButton icon="close" label={t("common.close")} onClick={onClose} />
            </header>

            <div className={ts.panelBody}>
              <div className={ts.titleRow}>
                <Check done={task.done} priority={task.priority} onClick={() => toggleTask(list.id, task.id)} label={task.done ? t("planner.task.undo") : t("planner.task.complete")} size={26} />
                <Grow className={ts.titleInput} value={task.title} onChange={(v) => set({ title: v.replace(/\n/g, " ") })} maxLength={200} placeholder={t("planner.quick.title")} />
              </div>
              <Grow className={ts.noteInput} value={task.note} onChange={(v) => set({ note: v })} maxLength={2000} placeholder={t("planner.quick.note")} />

              <div className={ts.props}>
                <div className={ts.prop}>
                  <span className={ts.propLabel}>
                    <Icon name="event" size={18} />
                    {t("planner.task.due")}
                  </span>
                  <div className={ts.propValue}>
                    <Pop
                      align="end"
                      trigger={({ toggle }) => (
                        <button type="button" className={ts.propBtn} onClick={toggle}>
                          {task.due ? <DueChip due={task.due} today={today} done={task.done} /> : <span className={ts.muted}>{t("planner.when.none")}</span>}
                        </button>
                      )}
                    >
                      {(c) => <DateMenu value={task.due} today={today} onPick={(d) => set((x) => ({ due: d, time: d ? x.time : null, repeat: d ? x.repeat : "none" }))} close={c} />}
                    </Pop>
                  </div>
                </div>
                <div className={ts.prop}>
                  <span className={ts.propLabel}>
                    <Icon name="timer" size={18} />
                    {t("planner.task.time")}
                  </span>
                  <div className={ts.propValue}>
                    <input type="time" className={ts.timeInput} value={task.time ?? ""} disabled={!task.due} onChange={(e) => set({ time: e.target.value || null })} />
                  </div>
                </div>
                <div className={ts.prop}>
                  <span className={ts.propLabel}>
                    <Flag p={0} />
                    {t("planner.task.priority")}
                  </span>
                  <div className={ts.propValue}>
                    <div className={ts.flags}>
                      {[3, 2, 1, 0].map((p) => (
                        <button key={p} type="button" className={ts.flagBtn} data-on={task.priority === p || undefined} onClick={() => set({ priority: p })} title={t(`planner.priority.p${p}`)} aria-label={t(`planner.priority.p${p}`)}>
                          <Flag p={p} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={ts.prop}>
                  <span className={ts.propLabel}>
                    <Icon name="repeat" size={18} />
                    {t("planner.task.repeat")}
                  </span>
                  <div className={ts.propValue}>
                    {task.due ? (
                      <Pop
                        align="end"
                        trigger={({ toggle }) => (
                          <button type="button" className={ts.propBtn} onClick={toggle}>
                            {t(`planner.repeat.${task.repeat}`)}
                            <Icon name="expand" size={16} />
                          </button>
                        )}
                      >
                        {(c) => ["none", "daily", "weekly", "monthly"].map((r) => <PopItem key={r} icon={r === "none" ? "close" : "repeat"} label={t(`planner.repeat.${r}`)} selected={task.repeat === r} onClick={() => (set({ repeat: r }), c())} />)}
                      </Pop>
                    ) : (
                      <span className={ts.muted}>{t("planner.task.repeatHint")}</span>
                    )}
                  </div>
                </div>
              </div>

              <section className={ts.subs}>
                <header className={ts.subsHead}>
                  <h3>{t("planner.panel.subtasks")}</h3>
                  {subs.length > 0 && (
                    <>
                      <span className={ts.count} dir="ltr">
                        {subDone}/{subs.length}
                      </span>
                      <span className={ts.subBar}>
                        <i style={{ width: `${(subDone / subs.length) * 100}%` }} />
                      </span>
                    </>
                  )}
                </header>
                <ul className={ts.subList}>
                  {subs.map((s) => (
                    <li key={s.id} className={ts.subItem} data-done={s.done || undefined}>
                      <Check done={s.done} priority={0} size={18} label={s.done ? t("planner.task.undo") : t("planner.task.complete")} onClick={() => setSubs((all) => all.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))} />
                      <input className={ts.subInput} value={s.title} maxLength={200} dir="auto" onChange={(e) => setSubs((all) => all.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)))} />
                      <button type="button" className={ts.subDel} onClick={() => setSubs((all) => all.filter((x) => x.id !== s.id))} aria-label={t("planner.task.delete")}>
                        <Icon name="close" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <form className={ts.subAdd} onSubmit={addSub}>
                  <Icon name="add" size={18} />
                  <input value={sub} onChange={(e) => setSub(e.target.value)} placeholder={t("planner.panel.addSubtask")} maxLength={200} dir="auto" />
                </form>
              </section>
            </div>

            <footer className={ts.panelFoot}>{t("planner.panel.created", { date: formatDate(task.createdAt, locale, { day: "numeric", month: "long", year: "numeric" }) })}</footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
