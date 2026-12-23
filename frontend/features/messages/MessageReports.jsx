"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { EmptyState, RichText } from "../social/parts";
import cs from "../social/Social.module.css";
import { Confirm } from "./parts";
import styles from "./Messages.module.css";

export default function MessageReports({ initialItems, url = "/api/messages/moderation", lead }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [items, setItems] = useState(initialItems ?? []);
  const [busy, setBusy] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    const res = await getJSON(url);
    setRefreshing(false);
    if (res.ok) setItems(res.items);
    else toast(t("messages.toasts.error"), { icon: "error" });
  };

  useEffect(() => {
    if (!initialItems) refresh();
  }, []);

  const act = async (item, action) => {
    setBusy(`${item.id}:${action}`);
    const res = await postJSON(url, { id: item.id, action });
    setBusy(null);
    setConfirm(null);
    if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
    setItems((list) => list.filter((x) => x.id !== item.id));
    toast(action === "keep" ? t("community.moderation.kept") : t("messages.mod.removed"), { icon: action === "keep" ? "check" : "delete" });
  };

  return (
    <div className={cs.feed}>
      <div className={styles.modBar}>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {lead ?? t("messages.mod.lead")}
        </p>
        <Button variant="tonal" icon="restart" loading={refreshing} onClick={refresh}>
          {t("community.moderation.refresh")}
        </Button>
      </div>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <motion.article key={item.id} className={cs.modCard} layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }} transition={spring.iosSoft}>
            <header className={cs.modHead}>
              <span className={cs.badge}>{item.type === "message" ? t("messages.mod.message") : t("messages.mod.user")}</span>
              <span className={cs.modCount}>{t("community.moderation.reports", { n: item.count })}</span>
              <span className={cs.footSpacer} />
              {item.roomName && (
                <span className={cs.time} dir="auto">
                  {item.roomName}
                </span>
              )}
              {item.sentAt && <span className={cs.time}>{t("messages.mod.sentAt", { date: new Date(item.sentAt).toLocaleString(locale) })}</span>}
            </header>
            <span className={styles.modWho}>
              {item.author ? (
                <>
                  <Avatar avatar={item.author.avatar} name={item.author.displayName} size={24} />
                  <strong dir="auto">{item.author.displayName}</strong>
                  <span className="muted" dir="ltr">
                    @{item.author.username}
                  </span>
                </>
              ) : (
                <span className="muted">{t("messages.deletedAccount")}</span>
              )}
            </span>
            {item.text && <RichText text={item.text} links className={styles.modText} />}
            {item.image && (
              <a href={item.image} target="_blank" rel="noopener noreferrer" className={styles.modImage}>
                <img src={item.image} alt="" />
              </a>
            )}
            <div className={cs.badges}>
              {Object.entries(item.reasons).map(([r, n]) => (
                <span key={r} className={cs.badge} data-tone="report">
                  {t(`messages.report.reasons.${r}`)} · {n.toLocaleString(locale)}
                </span>
              ))}
            </div>
            {item.notes.length > 0 && (
              <ul className={cs.modNotes}>
                {item.notes.map((n, i) => (
                  <li key={i} dir="auto">
                    {n}
                  </li>
                ))}
              </ul>
            )}
            <footer className={cs.modActions}>
              {item.author && (
                <Link href={`/u/${item.author.username}`} className={cs.textAction} target="_blank">
                  <Icon name="openNew" size={16} />
                  {t("messages.mod.profile")}
                </Link>
              )}
              <span className={cs.footSpacer} />
              <Button variant="tonal" size="small" icon="check" loading={busy === `${item.id}:keep`} onClick={() => act(item, "keep")}>
                {item.type === "message" ? t("messages.mod.keep") : t("messages.mod.dismiss")}
              </Button>
              {item.type === "message" && (
                <Button variant="danger" size="small" icon="delete" onClick={() => setConfirm(item)}>
                  {t("messages.mod.remove")}
                </Button>
              )}
            </footer>
          </motion.article>
        ))}
      </AnimatePresence>
      {items.length === 0 && <EmptyState title={t("messages.mod.emptyTitle")} body={t("messages.mod.emptyBody")} />}
      <Confirm open={Boolean(confirm)} onClose={() => setConfirm(null)} title={t("messages.mod.removeTitle")} body={t("messages.mod.removeBody")} confirm={t("messages.mod.remove")} busy={Boolean(confirm) && busy === `${confirm.id}:remove`} onConfirm={() => confirm && act(confirm, "remove")} />
    </div>
  );
}
