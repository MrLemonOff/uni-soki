"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, getJSON, patchJSON, postJSON } from "../../lib/api";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import MoreMenu from "../../components/MoreMenu";
import SokiMascot from "../../mascot/SokiMascot";
import { useVisit } from "../../live/LiveProvider";
import { placeText } from "../../live/where";
import { useInbox } from "./MessagesLayout";
import { Confirm } from "./parts";
import { errorKey, friendErrorKey } from "./msgUtils";
import styles from "./Messages.module.css";

const TABS = ["online", "all", "pending", "blocked", "add"];

const fold = (s) => String(s ?? "").toLowerCase();

function Person({ user, online, sub, children }) {
  return (
    <li className={styles.friend}>
      <span className={styles.avatarDot}>
        <Avatar avatar={user.avatar} name={user.displayName} size={36} />
        {online && <span className={styles.presence} />}
      </span>
      <span className={styles.personMain}>
        <span className={styles.personTitle}>
          <bdi>{user.displayName}</bdi>
          <bdi className={styles.handle} dir="ltr">
            @{user.username}
          </bdi>
        </span>
        <span className={styles.personSub}>{sub}</span>
      </span>
      <span className={styles.personActions}>{children}</span>
    </li>
  );
}

function RoundButton({ icon, label, tone, onClick }) {
  return (
    <button type="button" className={styles.round} data-tone={tone} onClick={onClick} aria-label={label} title={label}>
      <Icon name={icon} size={20} />
    </button>
  );
}

export default function FriendsView() {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const inbox = useInbox();
  const { visit } = useVisit();
  const data = inbox?.friends ?? { friends: [], incoming: [], outgoing: [] };
  const [tab, setTab] = useState("online");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState(null);
  const [blocked, setBlocked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const loadBlocked = useCallback(async () => {
    const res = await getJSON("/api/messages/blocks");
    if (res.ok) setBlocked(res.blocked);
  }, []);

  useEffect(() => {
    if (tab === "blocked") loadBlocked();
  }, [tab, loadBlocked]);

  const fail = (res) => toast(t(res.errors?.friends ? friendErrorKey(res.errors.friends) : errorKey(res.errors?.messages)), { icon: "error" });

  const add = async (e) => {
    e.preventDefault();
    const username = name.trim().replace(/^@/, "");
    if (!username || busy) return;
    setBusy(true);
    const res = await postJSON("/api/friends", { username });
    setBusy(false);
    if (!res.ok) return setNote({ error: true, text: t(friendErrorKey(res.errors?.friends)) });
    setName("");
    setNote({ text: t(res.state === "friends" ? "chat.friends.nowFriends" : "chat.friends.sent", { name: `@${username}` }) });
    inbox?.refreshFriends();
  };

  const answer = async (row, action) => {
    const res = await patchJSON(`/api/friends/${row.id}`, { action });
    if (!res.ok) return fail(res);
    if (action === "accept") toast(t("chat.friends.nowFriends", { name: row.user.displayName }), { icon: "check" });
    inbox?.refreshFriends();
    inbox?.refresh();
  };

  const open = async (row) => {
    const res = await postJSON("/api/messages", { kind: "dm", username: row.user.username });
    if (!res.ok) return fail(res);
    router.push(`/messages/${res.id}`);
  };

  const unblock = async (user) => {
    const res = await postJSON("/api/messages/blocks", { username: user.username, on: false });
    if (!res.ok) return fail(res);
    toast(t("messages.toasts.unblocked", { name: user.displayName }), { icon: "check" });
    loadBlocked();
    inbox?.refresh();
  };

  const run = async () => {
    const c = confirm;
    setBusy(true);
    const res = c.kind === "block" ? await postJSON("/api/messages/blocks", { username: c.row.user.username, on: true }) : await deleteJSON(`/api/friends/${c.row.id}`);
    setBusy(false);
    setConfirm(null);
    if (!res.ok) return fail(res);
    toast(t(c.kind === "block" ? "messages.toasts.blocked" : "chat.friends.removed", { name: c.row.user.displayName }), { icon: "check" });
    inbox?.refreshFriends();
    inbox?.refresh();
  };

  const q = fold(query.trim().replace(/^@/, ""));
  const match = (user) => !q || fold(user.displayName).includes(q) || user.username.includes(q);
  const online = data.friends.filter((f) => f.online);
  const list = tab === "online" ? online : data.friends;
  const count = tab === "pending" ? data.incoming.length + data.outgoing.length : tab === "blocked" ? blocked?.length ?? 0 : list.length;
  const emptyKey = tab === "online" ? "noOnline" : tab === "all" ? "noFriends" : tab === "pending" ? "noPending" : "noBlocked";

  return (
    <div className={styles.view}>
      <header className={styles.viewHead}>
        <button type="button" className={styles.backBtn} onClick={inbox?.hideFriends} aria-label={t("messages.back")}>
          <Icon name="arrowBack" flipRtl />
        </button>
        <h2 className={styles.viewTitle}>
          <Icon name="groups" size={22} />
          {t("chat.friends.title")}
        </h2>
        <div className={styles.tabs} role="tablist">
          {TABS.map((id) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={styles.tab} data-kind={id} onClick={() => setTab(id)}>
              {t(`chat.tabs.${id}`)}
              {id === "pending" && data.incoming.length > 0 && <span className={styles.count}>{data.incoming.length}</span>}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.viewBody}>
        {tab === "add" ? (
          <div className={styles.addBox}>
            <h3>{t("chat.tabs.add")}</h3>
            <p>{t("chat.addHint")}</p>
            <form className={styles.addForm} onSubmit={add} data-error={note?.error || undefined}>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNote(null);
                }}
                placeholder={t("chat.friends.addPlaceholder")}
                aria-label={t("chat.friends.addPlaceholder")}
                dir="auto"
                autoComplete="off"
                spellCheck={false}
                maxLength={31}
              />
              <Button type="submit" size="small" loading={busy} disabled={!name.trim()}>
                {t("chat.friends.send")}
              </Button>
            </form>
            {note && (
              <p className={styles.addNote} data-error={note.error || undefined} role="status">
                {note.text}
              </p>
            )}
          </div>
        ) : (
          <>
            <label className={styles.viewSearch}>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("chat.friends.pickSearch")} aria-label={t("chat.friends.pickSearch")} />
              <Icon name="search" size={18} />
            </label>
            <p className={styles.viewCount}>
              {t(`chat.tabs.${tab}`)} · {count}
            </p>
            {count === 0 && (
              <div className={styles.viewEmpty}>
                <SokiMascot variant="full" className={styles.viewMascot} />
                <p>{t(`chat.empty.${emptyKey}`)}</p>
              </div>
            )}
            <ul className={styles.people}>
              {(tab === "online" || tab === "all") &&
                list
                  .filter((r) => match(r.user))
                  .map((r) => (
                    <Person key={r.id} user={r.user} online={r.online} sub={r.online ? placeText(t, r.place) ?? t("chat.status.online") : t("chat.status.offline")}>
                      {r.joinable && <RoundButton icon="visibility" label={t("live.joinTitle", { name: r.user.displayName })} onClick={() => visit(r.user.username)} />}
                      <RoundButton icon="chat" label={t("chat.friends.message")} onClick={() => open(r)} />
                      <MoreMenu
                        label={t("messages.actions.more")}
                        items={[
                          { icon: "person", label: t("messages.viewProfile"), onSelect: () => router.push(`/u/${r.user.username}`) },
                          { icon: "personRemove", label: t("chat.friends.remove"), onSelect: () => setConfirm({ kind: "remove", row: r }), danger: true },
                          { icon: "block", label: t("messages.block"), onSelect: () => setConfirm({ kind: "block", row: r }), danger: true },
                        ]}
                      />
                    </Person>
                  ))}
              {tab === "pending" &&
                data.incoming
                  .filter((r) => match(r.user))
                  .map((r) => (
                    <Person key={r.id} user={r.user} sub={t("chat.status.incoming")}>
                      <RoundButton icon="check" label={t("chat.friends.accept")} tone="ok" onClick={() => answer(r, "accept")} />
                      <RoundButton icon="close" label={t("chat.friends.decline")} tone="no" onClick={() => answer(r, "decline")} />
                    </Person>
                  ))}
              {tab === "pending" &&
                data.outgoing
                  .filter((r) => match(r.user))
                  .map((r) => (
                    <Person key={r.id} user={r.user} sub={t("chat.status.outgoing")}>
                      <RoundButton icon="close" label={t("chat.bar.cancel")} tone="no" onClick={() => answer(r, "cancel")} />
                    </Person>
                  ))}
              {tab === "blocked" &&
                (blocked ?? []).filter(match).map((u) => (
                  <Person key={u.username} user={u} sub={t("chat.tabs.blocked")}>
                    <Button variant="tonal" size="small" onClick={() => unblock(u)}>
                      {t("messages.unblock")}
                    </Button>
                  </Person>
                ))}
            </ul>
          </>
        )}
      </div>

      <Confirm
        open={Boolean(confirm)}
        onClose={() => !busy && setConfirm(null)}
        title={confirm ? t(confirm.kind === "block" ? "messages.confirm.blockTitle" : "chat.friends.removeTitle", { name: confirm.row.user.displayName }) : ""}
        body={confirm ? t(confirm.kind === "block" ? "messages.confirm.blockBody" : "chat.friends.removeBody") : ""}
        confirm={confirm ? t(confirm.kind === "block" ? "messages.confirm.block" : "chat.friends.remove") : ""}
        onConfirm={run}
        busy={busy}
        icon={confirm?.kind === "block" ? "block" : "personRemove"}
      />
    </div>
  );
}
