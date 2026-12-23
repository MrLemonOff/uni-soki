"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { putJSON } from "../../lib/api";
import { smoothScrollTo } from "../../lib/smoothScroll";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import MoreMenu from "../../components/MoreMenu";
import SokiMascot from "../../mascot/SokiMascot";
import AddBar from "./AddBar";
import CountdownDialog from "./CountdownDialog";
import CountdownDock, { PLACES } from "./CountdownDock";
import TaskPanel from "./TaskPanel";
import { ListDialog } from "./parts";
import { Fold, Group, TaskList, TaskRow } from "./Tasks";
import { ctx } from "../../components/ContextMenu";
import useCountdowns from "./useCountdowns";
import { COLORS, addDays, clock, countdownLeft, dayDate, dayDiff, localDay, newTask, nextDue, splitMs, uid } from "./plannerUtils";
import styles from "./Planner.module.css";

const TAB_KEY = "soki_planner_tab";
const DOCK_KEY = "soki_planner_dock";
const TABS = ["today", "upcoming", "done"];

const byTime = (a, b) => Number(b.task.pinned) - Number(a.task.pinned) || (a.task.time ?? "99").localeCompare(b.task.time ?? "99") || b.task.priority - a.task.priority;
const byDue = (a, b) => (a.task.due ?? "9999").localeCompare(b.task.due ?? "9999") || byTime(a, b);

export default function PlannerScreen({ initial }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [data, setData] = useState({ lists: initial.lists ?? [], countdowns: initial.countdowns ?? [] });
  const [tab, setTabState] = useState("today");
  const [filter, setFilter] = useState(null);
  const [now, setNow] = useState(null);
  const [sel, setSel] = useState(null);
  const [listDialog, setListDialog] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [cdDialog, setCdDialog] = useState(null);
  const [dock, setDock] = useState({ place: "side", open: false });
  const first = useRef(true);
  const timer = useRef(0);
  const latest = useRef(data);
  const addInput = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(TAB_KEY);
      if (TABS.includes(saved)) setTabState(saved);
      const [place, state] = (localStorage.getItem(DOCK_KEY) ?? "").split(":");
      if (PLACES.includes(place) && (state === "open" || state === "closed")) setDock({ place, open: state === "open" });
      else setDock({ place: "side", open: initial.countdowns?.length > 0 });
    } catch {
      setDock({ place: "side", open: initial.countdowns?.length > 0 });
    }
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [initial.countdowns]);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    timer.current = 0;
    const res = await putJSON("/api/planner", latest.current);
    if (!res.ok) toast(t("planner.saveError"));
  }, [toast, t]);

  useEffect(() => {
    latest.current = data;
    if (first.current) {
      first.current = false;
      return;
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 600);
  }, [data, flush]);

  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && timer.current && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      if (timer.current) flush();
    };
  }, [flush]);

  const update = useCallback((fn) => setData((d) => fn(d)), []);
  const engine = useCountdowns({ countdowns: data.countdowns, now, update });
  const today = now ? localDay(new Date(now)) : null;

  const setTab = (v) => {
    setTabState(v);
    setSel(null);
    try {
      localStorage.setItem(TAB_KEY, v);
    } catch {}
  };

  const saveDock = (next) => {
    setDock(next);
    try {
      localStorage.setItem(DOCK_KEY, `${next.place}:${next.open ? "open" : "closed"}`);
    } catch {}
  };

  const focusAdd = useCallback(() => {
    setTabState((v) => (v === "done" ? "today" : v));
    requestAnimationFrame(() => addInput.current?.focus());
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key !== "q" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      focusAdd();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [focusAdd]);

  const editLists = (fn) => update((d) => ({ ...d, lists: fn(d.lists) }));
  const editTask = useCallback((listId, id, fn) => update((d) => ({ ...d, lists: d.lists.map((l) => (l.id !== listId ? l : { ...l, tasks: l.tasks.map((x) => (x.id === id ? fn(x) : x)) })) })), [update]);

  function addTask(listId, fields) {
    update((d) => {
      const lists = d.lists.length ? d.lists : [{ id: uid(), name: t("planner.inbox"), color: "blue", icon: "checklist", pinned: false, sort: "manual", createdAt: new Date().toISOString(), tasks: [] }];
      const target = lists.some((l) => l.id === listId) ? listId : lists[0].id;
      return { ...d, lists: lists.map((l) => (l.id === target ? { ...l, tasks: [newTask(fields), ...l.tasks] } : l)) };
    });
  }

  function toggleTask(listId, id) {
    const task = data.lists.find((l) => l.id === listId)?.tasks.find((x) => x.id === id);
    if (!task) return;
    if (!task.done && task.repeat !== "none" && task.due) {
      let next = nextDue(task.due, task.repeat);
      for (let i = 0; i < 500 && today && next < today; i++) next = nextDue(next, task.repeat);
      editTask(listId, id, (x) => ({ ...x, due: next, subtasks: (x.subtasks ?? []).map((s) => ({ ...s, done: false })) }));
      toast(t("planner.task.repeated", { date: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(dayDate(next)) }));
      return;
    }
    editTask(listId, id, (x) => ({ ...x, done: !x.done, doneAt: x.done ? null : new Date().toISOString() }));
  }

  function deleteTask(listId, id) {
    editLists((ls) => ls.map((l) => (l.id === listId ? { ...l, tasks: l.tasks.filter((x) => x.id !== id) } : l)));
    if (sel?.taskId === id) setSel(null);
    toast(t("planner.task.deleted"));
  }

  function moveTask(from, to, id) {
    editLists((ls) => {
      const task = ls.find((l) => l.id === from)?.tasks.find((x) => x.id === id);
      if (!task) return ls;
      return ls.map((l) => (l.id === from ? { ...l, tasks: l.tasks.filter((x) => x.id !== id) } : l.id === to ? { ...l, tasks: [task, ...l.tasks] } : l));
    });
    setSel({ listId: to, taskId: id });
  }

  function saveList(list) {
    editLists((ls) => (ls.some((l) => l.id === list.id) ? ls.map((l) => (l.id === list.id ? list : l)) : [...ls, list]));
    setListDialog(null);
    if (!data.lists.some((l) => l.id === list.id)) setFilter(list.id);
  }

  const activeFilter = filter && data.lists.some((l) => l.id === filter) ? filter : null;
  const currentList = activeFilter ? data.lists.find((l) => l.id === activeFilter) : null;
  const scope = currentList ? [currentList] : data.lists;
  const all = scope.flatMap((l) => l.tasks.map((task) => ({ task, list: l })));
  const open = all.filter((x) => !x.task.done);
  const overdue = today ? open.filter((x) => x.task.due && x.task.due < today).sort((a, b) => a.task.due.localeCompare(b.task.due) || byTime(a, b)) : [];
  const dueToday = today ? open.filter((x) => x.task.due === today).sort(byTime) : [];
  const doneToday = today ? all.filter((x) => x.task.done && x.task.doneAt && localDay(new Date(x.task.doneAt)) === today) : [];
  const upcomingOpen = today ? open.filter((x) => x.task.due && x.task.due > today) : [];
  const doneAll = all.filter((x) => x.task.done);
  const lists = [...data.lists].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const total = overdue.length + dueToday.length + doneToday.length;
  const left = overdue.length + dueToday.length;
  const pct = total ? doneToday.length / total : 0;

  const row = (x, showList = !currentList) => (
    <TaskRow
      key={x.task.id}
      task={x.task}
      list={x.list}
      showList={showList}
      today={today}
      selected={sel?.taskId === x.task.id}
      onToggle={() => toggleTask(x.list.id, x.task.id)}
      onOpen={() => setSel({ listId: x.list.id, taskId: x.task.id })}
      onPin={() => editTask(x.list.id, x.task.id, (y) => ({ ...y, pinned: !y.pinned }))}
      onDelete={() => deleteTask(x.list.id, x.task.id)}
    />
  );

  const empty = (title, body) => (
    <div className={styles.empty}>
      <SokiMascot variant="full" className={styles.emptyCat} />
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyBody}>{body}</p>
    </div>
  );

  const moveOverdue = (
    <button type="button" className={styles.linkBtn} onClick={() => overdue.forEach((x) => editTask(x.list.id, x.task.id, (y) => ({ ...y, due: today })))}>
      {t("planner.reschedule")}
    </button>
  );

  let body = null;
  if (tab === "today") {
    body = (
      <>
        {overdue.length > 0 && (
          <Group title={t("planner.overdue")} count={overdue.length} tone="late" action={moveOverdue}>
            <TaskList>{overdue.map((x) => row(x))}</TaskList>
          </Group>
        )}
        {dueToday.length > 0 && (
          <Group title={t("planner.views.today")} count={dueToday.length}>
            <TaskList>{dueToday.map((x) => row(x))}</TaskList>
          </Group>
        )}
        {left === 0 && empty(doneToday.length ? t("planner.todayDoneTitle") : t("planner.todayEmptyTitle"), doneToday.length ? t("planner.todayDoneBody") : <><span className={styles.keyHint}>{t("planner.todayEmptyBody")}</span><span className={styles.touchHint}>{t("planner.todayEmptyTouch")}</span></>)}
        <Fold title={t("planner.completedToday")} count={doneToday.length}>
          <TaskList>{doneToday.map((x) => row(x))}</TaskList>
        </Fold>
      </>
    );
  } else if (tab === "upcoming") {
    const days = today ? Array.from({ length: 7 }, (_, i) => addDays(today, i)) : [];
    const later = today ? upcomingOpen.filter((x) => dayDiff(today, x.task.due) >= 7).sort(byDue) : [];
    const fmt = (d, o) => new Intl.DateTimeFormat(locale, o).format(dayDate(d));
    const nothing = overdue.length + upcomingOpen.length + dueToday.length === 0;
    body = (
      <>
        <div className={styles.week}>
          {days.map((d, i) => {
            const n = open.filter((x) => x.task.due === d).length;
            return (
              <button key={d} type="button" className={styles.weekDay} data-today={i === 0 || undefined} data-has={n > 0 || undefined} disabled={n === 0} onClick={() => smoothScrollTo(document.getElementById(`day-${d}`))}>
                <span>{fmt(d, { weekday: "short" })}</span>
                <strong>{Number(d.slice(8))}</strong>
                <i />
              </button>
            );
          })}
        </div>
        {overdue.length > 0 && (
          <Group title={t("planner.overdue")} count={overdue.length} tone="late" action={moveOverdue}>
            <TaskList>{overdue.map((x) => row(x))}</TaskList>
          </Group>
        )}
        {days.map((d, i) => {
          const items = open.filter((x) => x.task.due === d).sort(byTime);
          if (!items.length) return null;
          const name = i === 0 ? t("planner.today") : i === 1 ? t("planner.tomorrow") : fmt(d, { weekday: "long" });
          return (
            <Group key={d} id={`day-${d}`} title={`${name} · ${fmt(d, { day: "numeric", month: "short" })}`} count={items.length} tone={i === 0 ? "today" : undefined}>
              <TaskList>{items.map((x) => row(x))}</TaskList>
            </Group>
          );
        })}
        {later.length > 0 && (
          <Group title={t("planner.later")} count={later.length}>
            <TaskList>{later.map((x) => row(x))}</TaskList>
          </Group>
        )}
        {nothing && empty(t("planner.upcomingEmptyTitle"), t("planner.upcomingEmptyBody"))}
      </>
    );
  } else {
    const groups = new Map();
    for (const x of [...doneAll].sort((a, b) => (b.task.doneAt ?? "").localeCompare(a.task.doneAt ?? ""))) {
      const d = x.task.doneAt ? localDay(new Date(x.task.doneAt)) : "";
      if (!groups.has(d)) groups.set(d, []);
      groups.get(d).push(x);
    }
    body =
      doneAll.length === 0
        ? empty(t("planner.completedEmptyTitle"), t("planner.completedEmptyBody"))
        : (
          <>
            <div className={styles.doneBar}>
              <span>{t("planner.completedSub", { n: doneAll.length })}</span>
              <Button size="small" variant="tonal" icon="delete" onClick={() => setConfirm({ kind: "done" })}>
                {t("planner.clearAll")}
              </Button>
            </div>
            {[...groups].map(([d, items]) => (
              <Group key={d || "x"} title={d && today ? (d === today ? t("planner.today") : d === addDays(today, -1) ? t("planner.yesterday") : new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(dayDate(d))) : "-"} count={items.length}>
                <TaskList>{items.map((x) => row(x))}</TaskList>
              </Group>
            ))}
          </>
        );
  }

  const tabCounts = { today: left, upcoming: upcomingOpen.length, done: null };
  const defaultDue = tab === "upcoming" && today ? addDays(today, 1) : today;

  const running = now ? data.countdowns.filter((c) => c.kind === "timer" && c.endsAt).map((c) => countdownLeft(c, now)).sort((a, b) => a - b)[0] : undefined;
  const nextDate = now ? data.countdowns.filter((c) => c.kind === "date").map((c) => countdownLeft(c, now)).filter((ms) => ms > 0).sort((a, b) => a - b)[0] : undefined;
  let dockSummary = null;
  if (running !== undefined) dockSummary = clock(running);
  else if (nextDate !== undefined) dockSummary = splitMs(nextDate).d > 0 ? t("planner.daysLeft", { n: splitMs(nextDate).d }) : clock(nextDate);

  const dockEl = (key) => (
    <CountdownDock key={key} countdowns={data.countdowns} now={now} place={dock.place} onPlace={(p) => saveDock({ place: p, open: true })} onClose={() => saveDock({ ...dock, open: false })} engine={engine} onReorder={engine.move} onNew={(kind) => setCdDialog({ kind })} onEdit={(cd) => setCdDialog({ cd })} />
  );

  const sideDock = dock.open && dock.place === "side";

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <h1 dir="auto">{today ? new Intl.DateTimeFormat(locale, { weekday: "long" }).format(dayDate(today)) : " "}</h1>
          <p>{today ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(dayDate(today)) : " "}</p>
        </div>
        {total > 0 && (
          <div className={styles.progress} title={t("planner.progress", { done: doneToday.length, total })}>
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" className={styles.progTrack} />
              <circle cx="18" cy="18" r="15" className={styles.progBar} strokeDasharray={94.25} strokeDashoffset={94.25 * (1 - pct)} />
            </svg>
            <span>
              <strong dir="ltr">
                {doneToday.length}/{total}
              </strong>
              {t("planner.doneShort")}
            </span>
          </div>
        )}
        <button type="button" className={styles.dockBtn} data-on={dock.open || undefined} aria-pressed={dock.open} onClick={() => saveDock({ ...dock, open: !dock.open })}>
          <Icon name="hourglass" size={20} />
          <span>{t("planner.dock.title")}</span>
          {!dock.open && dockSummary && (
            <strong dir="ltr" data-live={running !== undefined || undefined}>
              {dockSummary}
            </strong>
          )}
        </button>
      </header>

      <AddBar lists={data.lists} listId={activeFilter} defaultDue={defaultDue} today={today} onAdd={addTask} inputRef={addInput} />

      <AnimatePresence initial={false}>{dock.open && dock.place === "top" && dockEl("top")}</AnimatePresence>

      <div className={styles.layout} data-side={sideDock || undefined}>
        <main className={styles.main}>
          <div className={styles.tabs} role="tablist">
            {TABS.map((id) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} className={styles.tab} data-on={tab === id || undefined} onClick={() => setTab(id)}>
                {t(`planner.views.${id === "done" ? "completed" : id}`)}
                {tabCounts[id] ? <span className={styles.tabCount}>{tabCounts[id]}</span> : null}
              </button>
            ))}
          </div>

          <div className={styles.chips}>
            <button type="button" className={styles.listChip} data-on={!activeFilter || undefined} onClick={() => setFilter(null)}>
              {t("planner.allLists")}
            </button>
            {lists.map((l) => {
              const n = l.tasks.filter((x) => !x.done).length;
              return (
                <button key={l.id} type="button" className={styles.listChip} data-on={activeFilter === l.id || undefined} style={{ "--accent": COLORS[l.color] }} onClick={() => setFilter(activeFilter === l.id ? null : l.id)} {...ctx([
                    { icon: "edit", label: t("planner.list.edit"), onSelect: () => setListDialog({ list: l }) },
                    { icon: "pin", label: l.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: () => editLists((ls) => ls.map((x) => (x.id === l.id ? { ...x, pinned: !x.pinned } : x))) },
                    l.tasks.some((x) => x.done) && { icon: "doneAll", label: t("planner.list.clearDone"), onSelect: () => editLists((ls) => ls.map((x) => (x.id === l.id ? { ...x, tasks: x.tasks.filter((y) => !y.done) } : x))) },
                    "-",
                    { icon: "delete", label: t("planner.list.delete"), danger: true, onSelect: () => setConfirm({ kind: "list", list: l }) },
                  ])}>
                  <Icon name={l.icon} size={16} />
                  <span>{l.name}</span>
                  {n ? <em>{n}</em> : null}
                </button>
              );
            })}
            <button type="button" className={styles.listChip} data-ghost="" onClick={() => setListDialog({})} aria-label={t("planner.list.new")} title={t("planner.list.new")}>
              <Icon name="add" size={16} />
              {lists.length === 0 && <span>{t("planner.list.new")}</span>}
            </button>
            {currentList && (
              <span className={styles.chipsEnd}>
                <MoreMenu
                  label={t("planner.options")}
                  items={[
                    { icon: "edit", label: t("planner.list.edit"), onSelect: () => setListDialog({ list: currentList }) },
                    { icon: "pin", label: currentList.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: () => editLists((ls) => ls.map((x) => (x.id === currentList.id ? { ...x, pinned: !x.pinned } : x))) },
                    currentList.tasks.some((x) => x.done) && { icon: "doneAll", label: t("planner.list.clearDone"), onSelect: () => editLists((ls) => ls.map((x) => (x.id === currentList.id ? { ...x, tasks: x.tasks.filter((y) => !y.done) } : x))) },
                    { icon: "delete", label: t("planner.list.delete"), danger: true, onSelect: () => setConfirm({ kind: "list", list: currentList }) },
                  ]}
                />
              </span>
            )}
          </div>

          <motion.div key={`${tab}-${activeFilter}`} className={styles.body} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring.ios}>
            {body}
          </motion.div>
        </main>

        <AnimatePresence initial={false}>
          {sideDock && (
            <div className={styles.sideSlot} key="side">
              {dockEl("side")}
            </div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>{dock.open && dock.place === "float" && dockEl("float")}</AnimatePresence>

      <TaskPanel sel={sel} data={data} today={today} onClose={() => setSel(null)} editTask={editTask} moveTask={moveTask} toggleTask={toggleTask} deleteTask={deleteTask} />
      <ListDialog state={listDialog} onClose={() => setListDialog(null)} onSave={saveList} />
      <CountdownDialog
        state={cdDialog}
        onClose={() => setCdDialog(null)}
        onSave={(cd) => {
          engine.save(cd);
          setCdDialog(null);
          if (!dock.open) saveDock({ ...dock, open: true });
        }}
      />
      <Dialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        icon="delete"
        title={confirm?.kind === "list" ? t("planner.list.deleteTitle") : t("planner.clearAllTitle")}
        actions={
          <>
            <Button type="button" variant="text" onClick={() => setConfirm(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              size="small"
              className={styles.dangerBtn}
              onClick={() => {
                if (confirm.kind === "list") {
                  editLists((ls) => ls.filter((x) => x.id !== confirm.list.id));
                  setFilter(null);
                } else editLists((ls) => ls.map((l) => (currentList && l.id !== currentList.id ? l : { ...l, tasks: l.tasks.filter((x) => !x.done) })));
                setConfirm(null);
              }}
            >
              {t("planner.task.delete")}
            </Button>
          </>
        }
      >
        <p className="body-medium" style={{ margin: 0 }}>
          {confirm?.kind === "list" ? t("planner.list.deleteBody", { name: confirm.list.name, count: confirm.list.tasks.length }) : t("planner.clearAllBody", { n: doneAll.length })}
        </p>
      </Dialog>
    </div>
  );
}
