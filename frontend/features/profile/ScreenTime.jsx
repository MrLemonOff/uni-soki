"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import { localDay } from "../../lib/useScreenTime";
import Dialog from "../../components/Dialog";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import SegmentedButton from "../../components/SegmentedButton";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./ScreenTime.module.css";

export const SECTIONS = {
  home: ["home", "#3b82f6"],
  courses: ["courses", "#8b5cf6"],
  tds: ["tds", "#ec4899"],
  finals: ["finals", "#7c5cd6"],
  "soki-ai": ["sokiAi", "#d946ef"],
  planner: ["planner", "#14b8a6"],
  whiteboard: ["whiteboard", "#6366f1"],
  challenges: ["challenges", "#1faa5a"],
  messages: ["messages", "#06b6d4"],
  arena: ["arena", "#e11d48"],
  together: ["together", "#2f6fd6"],
  easy: ["easy", "#c98a0e"],
  lab: ["lab", "#f4791f"],
  profile: ["profile", "#64748b"],
  settings: ["settings", "#94a3b8"],
  admin: ["admin", "#475569"],
  other: [null, "#9ca3af"],
};

const pad = (n) => String(n).padStart(2, "0");
const fromIso = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (iso, n) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return localDay(d);
};
const mondayOf = (iso) => addDays(iso, -((fromIso(iso).getDay() + 6) % 7));

function useTime() {
  const { t } = useI18n();
  return (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const h = Math.floor(minutes / 60);
    return h ? t("profile.screen.hm", { h, m: minutes % 60 }) : t("profile.screen.m", { m: minutes });
  };
}

function breakdown(data, days) {
  const sum = {};
  let total = 0;
  for (const day of days) {
    const seconds = data.days[day] ?? 0;
    total += seconds;
    let known = 0;
    for (const [section, value] of Object.entries(data.parts[day] ?? {})) {
      sum[section] = (sum[section] ?? 0) + value;
      known += value;
    }
    if (seconds > known) sum.other = (sum.other ?? 0) + seconds - known;
  }
  const list = Object.entries(sum)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  return { total, list };
}

function Donut({ total, list, children }) {
  const size = 220;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const sum = list.reduce((s, [, v]) => s + v, 0) || 1;
  let offset = 0;
  return (
    <div className={styles.donut}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={styles.track} />
        {total > 0 &&
          list.map(([key, value]) => {
            const len = (value / sum) * c;
            const dash = Math.max(0.5, len - (list.length > 1 ? 3 : 0));
            const node = <circle key={key} cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={SECTIONS[key]?.[1] ?? "#9ca3af"} strokeDasharray={`${dash} ${c - dash}`} strokeDashoffset={-offset} />;
            offset += len;
            return node;
          })}
      </svg>
      <div className={styles.donutInner}>{children}</div>
    </div>
  );
}

function Calendar({ open, onClose, data, selected, today, onPick }) {
  const { t, locale } = useI18n();
  const time = useTime();
  const [month, setMonth] = useState(selected.slice(0, 7));
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setMonth(selected.slice(0, 7));
  }
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const count = new Date(y, m, 0).getDate();
  const cells = Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`);
  const max = Math.max(3600, ...cells.map((d) => data.days[d] ?? 0));
  const shift = (n) => setMonth(localDay(new Date(y, m - 1 + n, 1)).slice(0, 7));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("screen.calendar")}
      actions={
        <>
          <Button variant="text" onClick={() => onPick(today)}>
            {t("screen.today")}
          </Button>
          <Button variant="text" onClick={onClose}>
            {t("common.cancel")}
          </Button>
        </>
      }
    >
      <div className={styles.calHead}>
        <IconButton icon="chevronLeft" flipRtl label={t("screen.prevMonth")} onClick={() => shift(-1)} />
        <span className={styles.calTitle}>
          <SokiMascot variant="full" className={styles.calCat} />
          <b>{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1))}</b>
        </span>
        <IconButton icon="chevronRight" flipRtl label={t("screen.nextMonth")} onClick={() => shift(1)} disabled={month >= today.slice(0, 7)} />
      </div>
      <div className={styles.cal}>
        {Array.from({ length: 7 }, (_, i) => (
          <small key={i} className={styles.calDay}>
            {weekday.format(new Date(2024, 0, 1 + i))}
          </small>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead${i}`} />
        ))}
        {cells.map((d) => {
          const seconds = data.days[d] ?? 0;
          return (
            <button
              key={d}
              type="button"
              className={styles.calCell}
              style={{ "--w": `${seconds ? 20 + Math.round((seconds / max) * 65) : 0}%` }}
              data-selected={d === selected || undefined}
              data-today={d === today || undefined}
              disabled={d > today}
              title={time(seconds)}
              onClick={() => onPick(d)}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>
    </Dialog>
  );
}

export default function ScreenTime({ data }) {
  const { t, locale } = useI18n();
  const time = useTime();
  const [today, setToday] = useState(null);
  const [day, setDay] = useState(null);
  const [view, setView] = useState("day");
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    const now = localDay(new Date());
    setToday(now);
    setDay(now);
  }, []);

  if (!day) return <div className={styles.page} />;

  const monday = mondayOf(day);
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const days = view === "day" ? [day] : week;
  const { total, list } = breakdown(data, days);
  const step = view === "day" ? 1 : 7;
  const before = breakdown(data, days.map((d) => addDays(d, -step))).total;
  const change = before ? Math.round(((total - before) / before) * 100) : null;
  const passed = week.filter((d) => d <= today).length || 1;
  const format = (iso, options) => new Intl.DateTimeFormat(locale, options).format(fromIso(iso));
  const title = view === "day" ? (day === today ? t("screen.today") : format(day, { weekday: "long", day: "numeric", month: "long" })) : `${format(week[0], { day: "numeric", month: "short" })} - ${format(week[6], { day: "numeric", month: "short" })}`;
  const hours = data.hours[day] ?? {};
  const bars = view === "day" ? Array.from({ length: 24 }, (_, h) => ({ key: h, value: hours[h] ?? 0, label: h % 6 === 0 ? `${pad(h)}h` : "", hint: `${pad(h)}h` })) : week.map((d) => ({ key: d, value: data.days[d] ?? 0, label: format(d, { weekday: "short" }), hint: format(d, { weekday: "long" }), pick: d <= today ? d : null }));
  const max = Math.max(view === "day" ? 600 : 3600, ...bars.map((b) => b.value));
  const go = (n) => {
    const next = addDays(day, n * step);
    setDay(next > today ? today : next);
  };
  const name = (key) => (SECTIONS[key]?.[0] ? t(`nav.${SECTIONS[key][0]}`) : t("screen.other"));

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <Link href="/profile" className={styles.back}>
          <Icon name="arrowBack" size={20} flipRtl />
          {t("nav.profile")}
        </Link>
        <h1 className="headline-medium">{t("profile.stats.screen")}</h1>
      </header>

      <SegmentedButton
        label={t("profile.stats.screen")}
        value={view}
        onChange={setView}
        options={[
          { value: "day", label: t("screen.day") },
          { value: "week", label: t("screen.week") },
        ]}
      />

      <div className={styles.nav}>
        <IconButton icon="chevronLeft" flipRtl label={t("screen.previous")} onClick={() => go(-1)} />
        <button type="button" className={styles.date} onClick={() => setPicking(true)}>
          <Icon name="calendar" size={20} />
          {title}
        </button>
        <IconButton icon="chevronRight" flipRtl label={t("screen.next")} onClick={() => go(1)} disabled={view === "day" ? day >= today : week[6] >= today} />
      </div>

      <section className={styles.panel}>
        <Donut total={total} list={list}>
          <b>{time(total)}</b>
          <span className="body-small muted">{view === "day" ? t("screen.onSoki") : t("screen.average", { time: time(total / passed) })}</span>
        </Donut>
        {change !== null && total > 0 && (
          <span className={styles.change}>{change === 0 ? t("screen.same") : t(change > 0 ? (view === "day" ? "screen.moreDay" : "screen.moreWeek") : view === "day" ? "screen.lessDay" : "screen.lessWeek", { n: Math.abs(change) })}</span>
        )}
      </section>

      <section className={styles.panel}>
        <h2 className="title-medium">{view === "day" ? t("screen.byHour") : t("screen.byDay")}</h2>
        <div className={styles.chart} data-view={view}>
          {bars.map((b) => (
            <button key={b.key} type="button" className={styles.col} title={`${b.hint}: ${time(b.value)}`} aria-label={`${b.hint}: ${time(b.value)}`} data-on={b.key === day || undefined} disabled={!b.pick} onClick={() => { setDay(b.pick); setView("day"); }}>
              <span className={styles.barWrap}>
                <span className={styles.bar} style={{ height: `${b.value ? Math.max(4, (b.value / max) * 100) : 0}%` }} />
              </span>
              <small>{b.label}</small>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className="title-medium">{t("screen.where")}</h2>
        {list.length === 0 ? (
          <p className="body-medium muted">{t("screen.empty")}</p>
        ) : (
          <ul className={styles.list}>
            {list.map(([key, value]) => (
              <li key={key} style={{ "--h": SECTIONS[key]?.[1] ?? "#9ca3af" }}>
                <span className={styles.dot} />
                <span className={styles.name}>{name(key)}</span>
                <span className={styles.time}>{time(value)}</span>
                <span className={styles.meter}>
                  <span style={{ width: `${(value / list[0][1]) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Calendar
        open={picking}
        onClose={() => setPicking(false)}
        data={data}
        selected={day}
        today={today}
        onPick={(d) => {
          setDay(d);
          setView("day");
          setPicking(false);
        }}
      />
    </div>
  );
}
