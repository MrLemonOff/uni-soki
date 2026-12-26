"use client";

import { useEffect, useMemo, useState } from "react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import { ShareButton } from "../../components/ShareSheet";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON, postJSON } from "../../lib/api";
import { LinkCard } from "./LinkCard";
import styles from "./Embeds.module.css";

const fold = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function SendTo({ open, onClose, url, title, onSend, preview = true }) {
  const { t } = useI18n();
  const toast = useToast();
  const [list, setList] = useState(null);
  const [query, setQuery] = useState("");
  const [state, setState] = useState({});
  useEffect(() => {
    if (!open) return;
    setState({});
    setQuery("");
    Promise.all([getJSON("/api/friends"), getJSON("/api/messages")]).then(([f, m]) => {
      const friends = (f.friends ?? []).map((r) => ({ key: `u:${r.user.username}`, user: r.user, name: r.user.displayName, online: r.online }));
      const groups = onSend ? [] : (m.conversations ?? []).filter((c) => c.kind === "group" && !c.readOnly).map((c) => ({ key: `c:${c.id}`, conv: c.id, name: c.title }));
      setList([...friends, ...groups]);
    });
  }, [open, onSend]);
  const shown = useMemo(() => (list ?? []).filter((x) => !query.trim() || fold(x.name).includes(fold(query.trim())) || x.user?.username.includes(fold(query.trim()))), [list, query]);
  const send = async (row) => {
    setState((s) => ({ ...s, [row.key]: "busy" }));
    let ok = false;
    if (onSend) ok = (await onSend(row.user.username)) !== false;
    else {
      let id = row.conv;
      if (!id) {
        const made = await postJSON("/api/messages", { kind: "dm", username: row.user.username });
        id = made.id;
      }
      ok = Boolean(id) && (await postJSON(`/api/messages/c/${id}/messages`, { body: url })).ok;
    }
    setState((s) => ({ ...s, [row.key]: ok ? "sent" : null }));
    if (!ok) toast(t("embed.sendFailed"), { icon: "error" });
  };
  return (
    <Dialog open={open} onClose={onClose} title={title ?? t("embed.sendTitle")} icon="send" actions={<Button onClick={onClose}>{t("common.close")}</Button>}>
      {preview && url && open && <LinkCard url={url} small />}
      <input className={styles.search} type="search" dir="auto" value={query} placeholder={t("embed.search")} aria-label={t("embed.search")} onChange={(e) => setQuery(e.target.value)} />
      <ul className={styles.people}>
        {shown.map((row) => (
          <li key={row.key}>
            {row.user ? (
              <Avatar avatar={row.user.avatar} name={row.name} size={40} />
            ) : (
              <span className={styles.group}>
                <Icon name="groups" size={22} />
              </span>
            )}
            <span className={styles.words}>
              <b dir="auto">{row.name}</b>
              <small>{row.user ? (row.online ? t("live.online") : `@${row.user.username}`) : t("embed.group")}</small>
            </span>
            <Button size="small" variant={state[row.key] === "sent" ? "tonal" : "filled"} loading={state[row.key] === "busy"} disabled={state[row.key] === "sent"} onClick={() => send(row)}>
              {state[row.key] === "sent" ? t("embed.sent") : t("embed.send")}
            </Button>
          </li>
        ))}
        {list && !shown.length && <li className={styles.none}>{t(list.length ? "embed.nobody" : "embed.noFriends")}</li>}
      </ul>
      {url && (
        <ShareButton url={url} title={title ?? "Soki"} className={styles.linkBtn} icon="link">
          {t("embed.link")}
        </ShareButton>
      )}
    </Dialog>
  );
}

export function SendToButton({ url, title, className, children, icon = "send", label }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const link = typeof url === "function" ? url : () => url;
  return (
    <>
      <button type="button" className={className} aria-label={label ?? t("embed.sendTitle")} title={label ?? t("embed.sendTitle")} onClick={() => setOpen(true)}>
        <Icon name={icon} size={20} />
        {children}
      </button>
      <SendTo open={open} onClose={() => setOpen(false)} url={open ? link() : null} title={title} />
    </>
  );
}
