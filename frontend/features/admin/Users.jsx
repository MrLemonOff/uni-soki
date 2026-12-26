"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import IconButton from "../../components/IconButton";
import { getJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { Card } from "./parts";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import Status from "../../live/Status";
import UserPanel from "./UserPanel";
import styles from "./Admin.module.css";

const FILTERS = ["all", "online", "new", "blocked", "admins"];

export default function Users({ initial, onChanged, start = null }) {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [data, setData] = useState(initial);
  const [open, setOpen] = useState(start);

  const load = async () => {
    const res = await getJSON(`/api/admin/users?q=${encodeURIComponent(query)}&page=${page}&filter=${filter}`);
    if (res.ok) setData(res);
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [query, page, filter]);

  if (open)
    return (
      <UserPanel
        id={open}
        onClose={() => {
          setOpen(null);
          load();
        }}
        onChanged={() => {
          load();
          onChanged();
        }}
      />
    );

  return (
    <Card>
      <input type="search" className={styles.input} value={query} placeholder={t("admin.search")} aria-label={t("admin.search")} onChange={(e) => (setQuery(e.target.value), setPage(0))} />
      <div className={styles.chips} role="radiogroup" aria-label={t("admin.sections.users")}>
        {FILTERS.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={filter === f} className={styles.chip} onClick={() => (setFilter(f), setPage(0))}>
            {t(`admin.filters.${f}`)}
          </button>
        ))}
      </div>
      <p className="body-small muted">{t("admin.total", { n: data.total })}</p>
      {!data.users.length && <p className="muted">{t("admin.noResults")}</p>}
      <ul className={styles.people}>
        {data.users.map((u) => (
          <li key={u.id} data-menu-item>
            <button type="button" className={styles.personRow} data-menu="edit" data-blocked={u.blocked || undefined} aria-label={`${t("admin.manage")} ${u.username}`} onClick={() => (setOpen(u.id), window.scrollTo({ top: 0 }))}>
              <span className={styles.face} data-online={u.online || undefined}>
                <Avatar avatar={u.avatar} name={u.displayName} size={52} />
              </span>
              <span className={styles.rowText}>
                <strong dir="auto">{u.displayName}</strong>
                <span className="muted body-small">
                  <bdi dir="ltr">@{u.username}</bdi>
                </span>
                {u.online ? <Status online place={u.place} /> : <span className="muted body-small">{u.seenAt ? t("admin.person.seen", { date: formatDate(u.seenAt, lang, { day: "numeric", month: "short" }) }) : t("admin.person.never")}</span>}
              </span>
              <span className={styles.personSide}>
                {u.admin && <span className={styles.tag}>{t("admin.adminTag")}</span>}
                {u.blocked && (
                  <span className={styles.tag} data-danger>
                    {t("admin.blockedTag")}
                  </span>
                )}
                <span className={styles.tiny}>
                  <Icon name="flame" size={16} />
                  {u.streak}
                </span>
                <span className={styles.tiny} dir="ltr">
                  <Icon name="school" size={16} />
                  {u.done}/{u.total}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {(page > 0 || data.more) && (
        <div className={styles.pager}>
          <IconButton icon="chevronLeft" label={t("admin.prev")} disabled={page === 0} onClick={() => setPage(page - 1)} />
          <span>{page + 1}</span>
          <IconButton icon="chevronRight" label={t("admin.next")} disabled={!data.more} onClick={() => setPage(page + 1)} />
        </div>
      )}
    </Card>
  );
}
