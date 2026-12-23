"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import { ctx } from "../../components/ContextMenu";
import MoreMenu from "../../components/MoreMenu";
import { Flag, Pop, PopItem } from "./parts";
import { COLORS, PRIORITY_COLORS, addDays, dueInfo } from "./plannerUtils";
import ts from "./Tasks.module.css";
import styles from "./Planner.module.css";

export function Check({ done, priority, onClick, label, size = 22 }) {
  return (
    <button type="button" className={ts.check} data-done={done || undefined} style={{ "--pc": PRIORITY_COLORS[priority] ?? "var(--md-sys-color-outline)", "--cs": `${size}px` }} onClick={onClick} aria-pressed={done} aria-label={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 12.5l3.2 3.2L17 9" />
      </svg>
    </button>
  );
}

export function DueChip({ due, time, today, done }) {
  const { t, locale } = useI18n();
  const info = dueInfo(due, today, locale, t);
  if (!info) return null;
  return (
    <span className={ts.due} data-state={done ? "done" : info.state}>
      <Icon name="event" size={14} />
      {info.label}
      {time && <span dir="ltr">{time}</span>}
    </span>
  );
}

export function TaskRow({ task, list, showList, today, selected, onToggle, onOpen, onPin, onDelete }) {
  const { t } = useI18n();
  const [phase, setPhase] = useState(null);
  const subDone = task.subtasks?.filter((s) => s.done).length ?? 0;
  const subTotal = task.subtasks?.length ?? 0;

  const shown = phase ? phase === "check" : task.done;

  useEffect(() => setPhase(null), [task.done, task.due]);

  function toggle(e) {
    e.stopPropagation();
    if (phase) return;
    setPhase(task.done ? "uncheck" : "check");
    const repeating = !task.done && task.repeat !== "none" && task.due;
    setTimeout(
      () => {
        onToggle();
        if (repeating) setTimeout(() => setPhase(null), 60);
      },
      task.done ? 380 : 650
    );
  }

  const menuItems = [
    { icon: task.done ? "undo" : "checkCircle", label: task.done ? t("planner.task.undo") : t("planner.task.complete"), onSelect: onToggle },
    { icon: "edit", label: t("planner.task.edit"), onSelect: onOpen },
    !task.done && { icon: "pin", label: task.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: onPin },
    "-",
    { icon: "delete", label: t("planner.task.delete"), danger: true, onSelect: onDelete },
  ];

  return (
    <motion.li initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ height: { duration: 0.34, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.26 } }} className={ts.rowItem}>
      <div className={ts.row} data-selected={selected || undefined} data-done={shown || undefined} data-phase={phase ?? undefined} onClick={onOpen} {...ctx(menuItems)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onOpen()}>
        <Check done={shown} priority={task.priority} onClick={toggle} label={task.done ? t("planner.task.undo") : t("planner.task.complete")} />
        <div className={ts.rowBody}>
          <span className={ts.rowTitle}>
            <span className={ts.strike} dir="auto">{task.title}</span>
          </span>
          {task.note && (
            <span className={ts.rowNote} dir="auto">
              {task.note}
            </span>
          )}
          <span className={ts.meta}>
            <DueChip due={task.due} time={task.time} today={today} done={task.done} />
            {task.repeat !== "none" && (
              <span className={ts.metaItem} title={t(`planner.repeat.${task.repeat}`)}>
                <Icon name="repeat" size={14} />
                {t(`planner.repeat.${task.repeat}`)}
              </span>
            )}
            {subTotal > 0 && (
              <span className={ts.metaItem} data-full={subDone === subTotal || undefined}>
                <Icon name="checklist" size={14} />
                <span dir="ltr">
                  {subDone}/{subTotal}
                </span>
              </span>
            )}
            {showList && list && (
              <span className={ts.listTag}>
                <i style={{ background: COLORS[list.color] }} />
                {list.name}
              </span>
            )}
          </span>
        </div>
        <div className={ts.rowActions}>
          {!task.done && (
            <button type="button" className={ts.pinBtn} data-on={task.pinned || undefined} onClick={(e) => (e.stopPropagation(), onPin())} aria-label={task.pinned ? t("planner.unpin") : t("planner.pin")} title={task.pinned ? t("planner.unpin") : t("planner.pin")}>
              <Icon name="pin" size={18} />
            </button>
          )}
          <MoreMenu
            label={t("planner.options")}
            items={[
              { icon: "edit", label: t("planner.task.edit"), onSelect: onOpen },
              !task.done && { icon: "pin", label: task.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: onPin },
              { icon: "delete", label: t("planner.task.delete"), danger: true, onSelect: onDelete },
            ]}
          />
        </div>
      </div>
    </motion.li>
  );
}

export function DateMenu({ value, today, onPick, close }) {
  const { t, locale } = useI18n();
  const opts = today
    ? [
        { key: "today", icon: "event", day: today },
        { key: "tomorrow", icon: "calendar", day: addDays(today, 1) },
        { key: "nextWeek", icon: "flag", day: addDays(today, 7) },
      ]
    : [];
  const wd = (d) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(`${d}T12:00`));
  return (
    <>
      {opts.map((o) => (
        <PopItem key={o.key} icon={o.icon} label={t(`planner.when.${o.key}`)} hint={wd(o.day)} selected={value === o.day} onClick={() => (onPick(o.day), close())} />
      ))}
      <PopItem icon="close" label={t("planner.when.none")} selected={!value} onClick={() => (onPick(null), close())} />
      <label className={ts.popDate}>
        <span>{t("planner.when.pick")}</span>
        <input type="date" value={value ?? ""} onChange={(e) => e.target.value && (onPick(e.target.value), close())} />
      </label>
    </>
  );
}

export function PriorityMenu({ value, onPick, close }) {
  const { t } = useI18n();
  return [3, 2, 1, 0].map((p) => <PopItem key={p} iconNode={<Flag p={p} />} label={t(`planner.priority.p${p}`)} selected={value === p} onClick={() => (onPick(p), close())} />);
}

export function Group({ title, count, tone, action, children, id }) {
  return (
    <section className={styles.group} id={id}>
      <header className={styles.groupHead} data-tone={tone}>
        <h3>{title}</h3>
        {count !== undefined && <span className={styles.groupCount}>{count}</span>}
        <span className={styles.grow} />
        {action}
      </header>
      {children}
    </section>
  );
}

export function TaskList({ children }) {
  return (
    <ul className={ts.list}>
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </ul>
  );
}

export function Fold({ title, count, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!count) return null;
  return (
    <section className={ts.fold}>
      <button type="button" className={ts.foldHead} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Icon name="expand" size={18} className={ts.foldIcon} data-open={open || undefined} />
        {title}
        <motion.span key={count} className={ts.count} initial={{ scale: 1.5, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={spring.pop}>
          {count}
        </motion.span>
      </button>
      {open && children}
    </section>
  );
}
