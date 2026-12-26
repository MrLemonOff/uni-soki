"use client";

import { useMemo, useState } from "react";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { fullName } from "../finals/labels";
import styles from "./Together.module.css";

const TABS = [
  { key: "lessons", icon: "school" },
  { key: "tds", icon: "exam" },
  { key: "finals", icon: "history" },
  { key: "quiz", icon: "target" },
  { key: "lab", icon: "science" },
];
const fold = (s) => String(s ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Picker({ open, onClose, catalog, onPick, onBoard }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("lessons");
  const [q, setQ] = useState("");
  const label = (i, g) => (i.exp ? t(`labs.${i.exp}.name`) : i.session ? fullName({ ...i, subject: g.subject }, t) : i.part ? `${i.title} (${i.part})` : i.title);
  const tabs = TABS.filter((x) => catalog[x.key]?.length);
  const groups = useMemo(() => {
    const need = fold(q.trim());
    const from = need ? tabs.flatMap((x) => catalog[x.key].map((g) => ({ ...g, tab: x.key }))) : (catalog[tab] ?? []).map((g) => ({ ...g, tab }));
    return from.map((g) => ({ ...g, items: g.items.filter((i) => !need || fold(`${label(i, g)} ${t(`courses.subjects.${g.subject}`)}`).includes(need)) })).filter((g) => g.items.length);
  }, [catalog, tab, q, t]);
  const pick = (path) => {
    onPick(path);
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title={t("together.pick.title")} icon="book" wide>
      <div className={styles.quick}>
        <button type="button" onClick={() => { onBoard(); onClose(); }}>
          <Icon name="whiteboard" size={24} />
          <b>{t("together.pick.board")}</b>
        </button>
        <button type="button" onClick={() => pick("/lab/programmation")}>
          <Icon name="code" size={24} />
          <b>{t("together.pick.code")}</b>
        </button>
        <button type="button" onClick={() => pick("/lab/fonctions")}>
          <Icon name="chart" size={24} />
          <b>{t("together.pick.graph")}</b>
        </button>
      </div>
      <input className={styles.pickSearch} type="search" dir="auto" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("together.pick.search")} aria-label={t("together.pick.search")} />
      {!q.trim() && (
        <div className={styles.chips} role="tablist">
          {tabs.map((x) => (
            <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} data-on={tab === x.key || undefined} onClick={() => setTab(x.key)}>
              <Icon name={x.icon} size={18} />
              {t(`together.pick.${x.key}`)}
            </button>
          ))}
        </div>
      )}
      <div className={styles.pickList}>
        {groups.map((g) => (
          <section key={`${g.tab}-${g.subject}`} style={{ "--c": g.color }}>
            <h3>
              <img src={`/subjects/${g.subject}.png?v=1`} alt="" width="26" height="26" />
              {t(`courses.subjects.${g.subject}`)}
            </h3>
            <ul>
              {g.items.map((i) => (
                <li key={i.path}>
                  <button type="button" onClick={() => pick(i.path)}>
                    <span dir="auto">{label(i, g)}</span>
                    <Icon name="arrowForward" size={18} flipRtl />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!groups.length && <p className={styles.hint}>{t("together.watch.nothing")}</p>}
      </div>
    </Dialog>
  );
}
