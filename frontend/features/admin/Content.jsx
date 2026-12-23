"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import IconButton from "../../components/IconButton";
import { deleteJSON, getJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { Card, Confirm } from "./parts";
import styles from "./Admin.module.css";

const TYPES = ["boards"];

export default function Content({ onChanged }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [type, setType] = useState("boards");
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState(null);

  const load = async (kind) => {
    const res = await getJSON(`/api/admin/content?type=${kind}`);
    if (res.ok) setItems(res.items);
    else toast(t("admin.failed"), { icon: "error" });
  };

  useEffect(() => {
    setItems(null);
    load(type);
  }, [type]);

  const remove = async () => {
    const res = await deleteJSON("/api/admin/content", { type, id: removing.id });
    setRemoving(null);
    if (!res.ok) return toast(t("admin.failed"), { icon: "error" });
    toast(t("admin.removed"), { icon: "delete" });
    load(type);
    onChanged();
  };

  const q = query.trim().toLowerCase();
  const shown = (items ?? []).filter((i) => !q || `${i.title} ${i.owner}`.toLowerCase().includes(q));

  return (
    <Card>
      <div className={styles.chips} role="radiogroup" aria-label={t("admin.sections.content")}>
        {TYPES.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={type === v} className={styles.chip} onClick={() => setType(v)}>
            {t(`admin.types.${v}`)}
          </button>
        ))}
      </div>
      <input type="search" className={styles.input} value={query} placeholder={t("admin.contentSearch")} aria-label={t("admin.contentSearch")} onChange={(e) => setQuery(e.target.value)} />
      {!items && <p className="muted">{t("admin.loading")}</p>}
      {items && !shown.length && <p className="muted">{t(q ? "admin.noResults" : "admin.empty")}</p>}
      <ul className={styles.list}>
        {shown.map((item) => (
          <li key={item.id} className={styles.row} data-menu-item>
            <span className={styles.rowText}>
              <strong dir="auto">{item.title || t("admin.untitled")}</strong>
              <span className="muted body-small">
                <bdi dir="ltr">{item.owner ? `@${item.owner}` : ""}</bdi> <span suppressHydrationWarning>{item.at ? formatDate(item.at, lang, { day: "numeric", month: "short", year: "numeric" }) : ""}</span>
              </span>
            </span>
            <IconButton icon="delete" data-menu="delete" label={t("admin.remove")} onClick={() => setRemoving(item)} />
          </li>
        ))}
      </ul>
      <Confirm open={Boolean(removing)} icon="delete" action={t("admin.remove")} text={t("admin.removeBody", { name: removing?.title || t("admin.untitled") })} onCancel={() => setRemoving(null)} onConfirm={remove} />
    </Card>
  );
}
