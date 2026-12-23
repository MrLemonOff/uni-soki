"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import IconButton from "../../components/IconButton";
import { getJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { Card } from "./parts";
import UserDialog from "./UserDialog";
import styles from "./Admin.module.css";

const FILTERS = ["all", "new", "blocked", "admins"];

export default function Users({ initial, onChanged }) {
  const { t, lang } = useI18n();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [data, setData] = useState(initial);
  const [open, setOpen] = useState(null);

  const load = async () => {
    const res = await getJSON(`/api/admin/users?q=${encodeURIComponent(query)}&page=${page}&filter=${filter}`);
    if (res.ok) setData(res);
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [query, page, filter]);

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
      <ul className={styles.list}>
        {data.users.map((u) => (
          <li key={u.id} data-menu-item>
            <button type="button" className={styles.row} data-menu="edit" aria-label={`${t("admin.manage")} ${u.username}`} onClick={() => setOpen(u.id)}>
              <span className={styles.rowText}>
                <strong dir="auto">{u.displayName}</strong>
                <span className="muted body-small">
                  <bdi dir="ltr">
                    @{u.username}
                  </bdi>
                </span>
              </span>
              {u.admin && <span className={styles.tag}>{t("admin.adminTag")}</span>}
              {u.blocked && (
                <span className={styles.tag} data-danger>
                  {t("admin.blockedTag")}
                </span>
              )}
              <span className="muted body-small" suppressHydrationWarning>
                {u.createdAt ? formatDate(u.createdAt, lang, { day: "numeric", month: "short", year: "numeric" }) : ""}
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
      <UserDialog
        id={open}
        onClose={() => setOpen(null)}
        onChanged={() => {
          load();
          onChanged();
        }}
      />
    </Card>
  );
}
