"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, getJSON, postJSON } from "../../lib/api";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import SokiQr from "../../components/SokiQr";
import Switch from "../../components/Switch";
import styles from "./Invite.module.css";

const INK = ["#0b0d10", "#0b0d10"];

function Person({ p, children, sub }) {
  return (
    <li className={styles.person}>
      <span className={styles.avatarWrap}>
        <Avatar avatar={p.avatar} name={p.displayName} size={38} />
        {p.online !== undefined && <span className={styles.presence} data-on={p.online || undefined} aria-hidden="true" />}
      </span>
      <span className={styles.personText}>
        <span className={styles.personName}>{p.displayName}</span>
        <span className={styles.personSub}>{sub ?? `@${p.username}`}</span>
      </span>
      <span className={styles.personActions}>{children}</span>
    </li>
  );
}

export default function InviteDialog({ open, onClose, boardId, onLeave }) {
  const { t } = useI18n();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(null);
  const [showQr, setShowQr] = useState(false);
  const [query, setQuery] = useState("");
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    const res = await getJSON(`/api/boards/${boardId}/invite`);
    if (res.ok) setData(res.invite);
  }, [boardId]);

  useEffect(() => {
    if (!open) return undefined;
    setConfirm(null);
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [open, load]);

  const act = async (body, key = body.action) => {
    setBusy(key);
    const res = await postJSON(`/api/boards/${boardId}/invite`, body);
    setBusy(null);
    if (!res.ok) return toast(t(res.errors?.invite === "banned" ? "whiteboard.invite.isBanned" : "errors.unknown"), { icon: "error" });
    setData(res.invite);
    return res;
  };

  const owner = data?.role === "owner";
  const url = useMemo(() => (data?.link && typeof window !== "undefined" ? new URL(data.link, window.location.origin).href : ""), [data?.link]);
  const pretty = url.replace(/^https?:\/\//, "");
  const contacts = (data?.contacts ?? []).filter((c) => {
    const q = query.trim().toLowerCase();
    return !q || c.username.includes(q) || c.displayName.toLowerCase().includes(q);
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast(t("share.copied"), { icon: "check" });
    } catch {
      toast(url);
    }
  };

  const invite = async (c) => {
    const res = await act({ action: "invite", username: c.username }, `inv-${c.username}`);
    if (res?.ok) toast(t("whiteboard.invite.sent", { name: c.displayName }), { icon: "send" });
  };

  const leave = async () => {
    const res = await deleteJSON(`/api/boards/${boardId}/invite`);
    if (res.ok) onLeave?.();
  };

  const runConfirm = async () => {
    const c = confirm;
    setConfirm(null);
    await act({ action: c.type, username: c.person.username }, `${c.type}-${c.person.username}`);
  };

  return (
    <Dialog open={open} onClose={onClose} icon="groups" title={t("whiteboard.invite.title")} wide actions={<Button type="button" variant="text" onClick={onClose}>{t("common.close")}</Button>}>
      {!data ? (
        <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
          {t("whiteboard.loading")}
        </p>
      ) : (
        <div className={styles.body}>
          {owner && (
            <section className={styles.linkBox} data-closed={!data.open || undefined}>
              <div className={styles.linkRow}>
                <Icon name="link" size={18} />
                <span className={styles.linkText} dir="ltr">
                  {pretty}
                </span>
                <button type="button" className={styles.pill} onClick={copy}>
                  <Icon name="copy" size={16} />
                  {t("share.copy")}
                </button>
                <button type="button" className={styles.pill} data-on={showQr || undefined} onClick={() => setShowQr((v) => !v)} aria-pressed={showQr}>
                  <Icon name="qrCode" size={16} />
                  QR
                </button>
              </div>
              {showQr && url && (
                <div className={styles.qrTile}>
                  <SokiQr value={url} ink={INK} className={styles.qr} label={t("share.qrLabel", { title: data.name })} />
                </div>
              )}
              <div className={styles.rules}>
                <label className={styles.rule}>
                  <span>
                    <strong>{t("whiteboard.invite.openLabel")}</strong>
                    <small>{data.open ? t("whiteboard.invite.openOn") : t("whiteboard.invite.openOff")}</small>
                  </span>
                  <Switch checked={data.open} onChange={(v) => act({ action: "open", value: v })} label={t("whiteboard.invite.openLabel")} />
                </label>
                <div className={styles.rule}>
                  <span>
                    <strong>{t("whiteboard.invite.privacy")}</strong>
                    <small>{t(`whiteboard.invite.privacyHint.${data.privacy}`)}</small>
                  </span>
                  <SegmentedButton label={t("whiteboard.invite.privacy")} value={data.privacy} onChange={(v) => act({ action: "privacy", value: v })} check={false} options={["link", "private"].map((v) => ({ value: v, label: t(`whiteboard.invite.privacyOpt.${v}`) }))} />
                </div>
                <button type="button" className={styles.reset} onClick={() => act({ action: "regenerate" })} disabled={busy === "regenerate"}>
                  <Icon name="restart" size={16} />
                  {t("whiteboard.invite.reset")}
                </button>
              </div>
            </section>
          )}

          {owner && (
            <section className={styles.section}>
              <h3 className={styles.h}>{t("whiteboard.invite.contacts")}</h3>
              {data.contacts.length > 4 && <input className={styles.search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("whiteboard.invite.search")} aria-label={t("whiteboard.invite.search")} dir="auto" />}
              {contacts.length === 0 ? (
                <p className={styles.empty}>{t("whiteboard.invite.noContacts")}</p>
              ) : (
                <ul className={styles.list}>
                  {contacts.map((c) => {
                    const sent = data.invited.includes(c.username);
                    return (
                      <Person key={c.username} p={c}>
                        <button type="button" className={styles.action} data-done={sent || undefined} onClick={() => invite(c)} disabled={busy === `inv-${c.username}`}>
                          <Icon name={sent ? "check" : "send"} size={16} />
                          {sent ? t("whiteboard.invite.invited") : t("whiteboard.invite.send")}
                        </button>
                      </Person>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          <section className={styles.section}>
            <h3 className={styles.h}>
              {t("whiteboard.invite.members")} <span className={styles.count}>{data.members.length + 1}</span>
            </h3>
            <ul className={styles.list}>
              {data.owner && (
                <Person p={data.owner} sub={t("whiteboard.invite.roles.owner")}>
                  <span className={styles.badge}>{t("whiteboard.invite.roles.owner")}</span>
                </Person>
              )}
              {data.members.map((m) => (
                <Person key={m.username} p={m} sub={t(`whiteboard.invite.roles.${m.role}`)}>
                  {owner && (
                    <>
                      <select className={styles.select} value={m.role} onChange={(e) => act({ action: "role", username: m.username, value: e.target.value }, `role-${m.username}`)} aria-label={t("whiteboard.invite.role")}>
                        <option value="editor">{t("whiteboard.invite.roles.editor")}</option>
                        <option value="viewer">{t("whiteboard.invite.roles.viewer")}</option>
                      </select>
                      <button type="button" className={styles.icon} onClick={() => setConfirm({ type: "kick", person: m })} title={t("whiteboard.invite.kick")} aria-label={t("whiteboard.invite.kick")}>
                        <Icon name="personRemove" size={18} />
                      </button>
                      <button type="button" className={styles.icon} data-danger="" onClick={() => setConfirm({ type: "ban", person: m })} title={t("whiteboard.invite.ban")} aria-label={t("whiteboard.invite.ban")}>
                        <Icon name="block" size={18} />
                      </button>
                    </>
                  )}
                </Person>
              ))}
            </ul>
            {data.members.length === 0 && <p className={styles.empty}>{t("whiteboard.invite.alone")}</p>}
          </section>

          {owner && data.banned.length > 0 && (
            <section className={styles.section}>
              <h3 className={styles.h}>{t("whiteboard.invite.banned")}</h3>
              <ul className={styles.list}>
                {data.banned.map((b) => (
                  <Person key={b.username} p={b}>
                    <button type="button" className={styles.action} onClick={() => act({ action: "unban", username: b.username }, `unban-${b.username}`)}>
                      {t("whiteboard.invite.unban")}
                    </button>
                  </Person>
                ))}
              </ul>
            </section>
          )}

          {!owner && (
            <button type="button" className={styles.reset} onClick={leave}>
              <Icon name="logout" size={16} />
              {t("whiteboard.invite.leave")}
            </button>
          )}

          {confirm && (
            <div className={styles.confirm} role="alertdialog" aria-label={t(`whiteboard.invite.${confirm.type}`)}>
              <p>{t(`whiteboard.invite.${confirm.type}Body`, { name: confirm.person.displayName })}</p>
              <span>
                <Button type="button" variant="text" onClick={() => setConfirm(null)}>
                  {t("common.cancel")}
                </Button>
                <Button type="button" variant="danger" size="small" onClick={runConfirm}>
                  {t(`whiteboard.invite.${confirm.type}`)}
                </Button>
              </span>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
