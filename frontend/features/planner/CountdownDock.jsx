"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { formatDate } from "../../lib/format";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import { ctx } from "../../components/ContextMenu";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import MoreMenu from "../../components/MoreMenu";
import SendTo from "../embeds/SendTo";
import { countdownLink } from "../embeds/links";
import SokiMascot from "../../mascot/SokiMascot";
import { Pop, PopItem } from "./parts";
import { COLORS, countdownLeft, dateTarget, splitMs } from "./plannerUtils";
import styles from "./Planner.module.css";

export const PLACES = ["side", "top", "float"];
const PLACE_ICONS = { side: "dockSide", top: "dockTop", float: "dockFloat" };

function NewMenu({ onNew, up }) {
  const { t } = useI18n();
  return (
    <Pop
      align="end"
      up={up}
      trigger={({ toggle }) => <IconButton icon="add" label={t("planner.cd.new")} onClick={toggle} />}
    >
      {(close) => (
        <>
          <PopItem icon="event" label={t("planner.cd.newDate")} onClick={() => (onNew("date"), close())} />
          <PopItem icon="timer" label={t("planner.cd.newTimer")} onClick={() => (onNew("timer"), close())} />
        </>
      )}
    </Pop>
  );
}

function PlaceMenu({ place, onPlace, up }) {
  const { t } = useI18n();
  return (
    <Pop
      align="end"
      up={up}
      trigger={({ toggle }) => <IconButton icon={PLACE_ICONS[place]} label={t("planner.dock.where")} onClick={toggle} />}
    >
      {(close) => PLACES.map((p) => <PopItem key={p} icon={PLACE_ICONS[p]} label={t(`planner.dock.${p}`)} selected={place === p} onClick={() => (onPlace(p), close())} />)}
    </Pop>
  );
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function Units({ parts, timer, t }) {
  const hours = parts.d * 24 + parts.h;
  const cells = timer
    ? hours > 0
      ? [[pad2(hours), "h"], [pad2(parts.m), "m"], [pad2(parts.s), "s"]]
      : [[pad2(parts.m), "m"], [pad2(parts.s), "s"]]
    : [[String(parts.d).padStart(2, "0"), "d"], [pad2(parts.h), "h"], [pad2(parts.m), "m"], [pad2(parts.s), "s"]];
  return (
    <div className={styles.cdUnits}>
      {cells.map(([value, key]) => (
        <div key={key} className={styles.cdUnit}>
          <strong>{value}</strong>
          <small>{t(`planner.cd.u.${key}`)}</small>
        </div>
      ))}
    </div>
  );
}

function Card({ c, now, engine, onEdit, drag }) {
  const { t, locale } = useI18n();
  const [send, setSend] = useState(false);
  const left = now ? countdownLeft(c, now) : null;
  const timer = c.kind === "timer";
  const running = timer && Boolean(c.endsAt);
  const done = left !== null && left <= 0;
  const parts = left !== null ? splitMs(Math.max(left, 0)) : null;
  const progress = timer && left !== null ? 1 - left / (c.duration * 1000) : 0;

  const sub = timer
    ? c.autoRestart
      ? t("planner.cd.cooldownLabel", { time: lengthLabel(c.duration) })
      : t("planner.cd.timerLabel", { time: lengthLabel(c.duration) })
    : formatDate(new Date(now ? dateTarget(c, now) : Date.parse(c.target)).toISOString(), locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  const playLabel = running ? t("planner.cd.pause") : done ? t("planner.cd.again") : t("planner.cd.start");
  const menuItems = [
    timer && { icon: running ? "pause" : "play", label: playLabel, onSelect: () => engine.startPause(c) },
    timer && (running || c.remaining < c.duration) && { icon: "restart", label: t("planner.cd.reset"), onSelect: () => engine.reset(c) },
    { icon: "edit", label: t("planner.cd.edit"), onSelect: () => onEdit(c) },
    ...(c.kind === "date" ? [{ icon: "send", label: t("planner.share.menu"), onSelect: () => setSend(true) }] : []),
    { icon: "pin", label: c.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: () => engine.pin(c.id) },
    { icon: c.notify ? "notificationsOff" : "notifications", label: c.notify ? t("planner.cd.mute") : t("planner.cd.unmute"), onSelect: () => engine.edit(c.id, (x) => ({ ...x, notify: !x.notify })) },
    "-",
    { icon: "delete", label: t("planner.cd.delete"), danger: true, onSelect: () => engine.remove(c.id) },
  ];
  const showMessage = parts && done && (!timer || !running);

  return (
    <motion.li layout="position" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={spring.ios} className={styles.cdItem} data-cd={c.id} data-dragging={drag.active === c.id || undefined}>
      <article className={styles.cd} {...ctx(menuItems)} style={{ "--accent": COLORS[c.color] }} data-done={done || undefined} data-running={running || undefined}>
        <div className={styles.cdTop}>
          <button type="button" className={styles.cdGrip} onPointerDown={(e) => drag.start(e, c.id)} aria-label={t("planner.cd.drag")} title={t("planner.cd.drag")}>
            <Icon name="dragHandle" size={18} />
          </button>
          <span className={styles.cdIcon}>
            <Icon name={c.icon} size={20} />
          </span>
          <div className={styles.cdMain}>
            <span className={styles.cdName} dir="auto">
              {c.title}
            </span>
            <span className={styles.cdSub}>{sub}</span>
          </div>
          <MoreMenu
            label={t("planner.options")}
            items={[
              { icon: "edit", label: t("planner.cd.edit"), onSelect: () => onEdit(c) },
              ...(c.kind === "date" ? [{ icon: "send", label: t("planner.share.menu"), onSelect: () => setSend(true) }] : []),
              { icon: "pin", label: c.pinned ? t("planner.unpin") : t("planner.pin"), onSelect: () => engine.pin(c.id) },
              { icon: c.notify ? "notificationsOff" : "notifications", label: c.notify ? t("planner.cd.mute") : t("planner.cd.unmute"), onSelect: () => engine.edit(c.id, (x) => ({ ...x, notify: !x.notify })) },
              { icon: "delete", label: t("planner.cd.delete"), danger: true, onSelect: () => engine.remove(c.id) },
            ]}
          />
          {send && <SendTo open onClose={() => setSend(false)} url={`${window.location.origin}${countdownLink(c)}`} title={t("planner.share.menu")} />}
        </div>
        <div className={styles.cdBottom}>
          {!parts ? (
            <div className={styles.cdMessage}>--</div>
          ) : showMessage ? (
            <div className={styles.cdMessage}>{timer ? t("planner.cd.done") : t("planner.cd.arrived")}</div>
          ) : (
            <Units parts={parts} timer={timer} t={t} />
          )}
          {timer && (
            <div className={styles.cdControls}>
              {(running || c.remaining < c.duration) && <IconButton icon="restart" label={t("planner.cd.reset")} onClick={() => engine.reset(c)} />}
              <button type="button" className={styles.cdPlay} data-on={running || undefined} onClick={() => engine.startPause(c)} aria-label={playLabel} title={playLabel}>
                <Icon name={running ? "pause" : "play"} size={22} />
              </button>
            </div>
          )}
        </div>
        {timer && (
          <span className={styles.cdBar} aria-hidden="true">
            <i style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} />
          </span>
        )}
      </article>
    </motion.li>
  );
}

function lengthLabel(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

export default function CountdownDock({ countdowns, now, place, onPlace, onClose, engine, onNew, onEdit, onReorder }) {
  const { t } = useI18n();
  const up = place === "float";
  const items = countdowns;
  const listRef = useRef(null);
  const [active, setActive] = useState(null);

  const start = (e, id) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    setActive(id);
    const move = (ev) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.("[data-cd]");
      if (!el || !listRef.current?.contains(el)) return;
      const over = el.getAttribute("data-cd");
      if (over && over !== id) onReorder(id, over);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setActive(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  const drag = { active, start };

  return (
    <motion.aside className={styles.dock} data-place={place} aria-label={t("planner.dock.title")} initial={{ opacity: 0, y: place === "float" ? 18 : -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: place === "float" ? 18 : -8 }} transition={spring.ios}>
      <header className={styles.dockHead}>
        <span className={styles.dockIcon}>
          <Icon name="hourglass" size={18} />
        </span>
        <h2 className={styles.dockTitle}>{t("planner.dock.title")}</h2>
        <NewMenu onNew={onNew} up={up} />
        <PlaceMenu place={place} onPlace={onPlace} up={up} />
        <IconButton icon="close" label={t("planner.dock.hide")} onClick={onClose} />
      </header>
      {items.length === 0 ? (
        <div className={styles.dockEmpty}>
          <SokiMascot variant="full" className={styles.dockMascot} />
          <p>{t("planner.dock.emptyBody")}</p>
          <div className={styles.dockEmptyBtns}>
            <Button size="small" icon="event" onClick={() => onNew("date")}>
              {t("planner.dock.addDate")}
            </Button>
            <Button size="small" icon="timer" variant="tonal" onClick={() => onNew("timer")}>
              {t("planner.dock.addTimer")}
            </Button>
          </div>
        </div>
      ) : (
        <ul className={styles.dockList} ref={listRef} data-dragging={active ? "" : undefined}>
          <AnimatePresence initial={false}>
            {items.map((c) => (
              <Card key={c.id} c={c} now={now} engine={engine} onEdit={onEdit} drag={drag} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </motion.aside>
  );
}
