"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { patchJSON, postJSON } from "../../lib/api";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { friendErrorKey } from "./msgUtils";
import styles from "./Messages.module.css";

export default function FriendBar({ other, relation, onChange }) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const state = relation?.state ?? "none";
  const name = other.displayName;

  const send = async (request, next) => {
    setBusy(true);
    const res = await request();
    setBusy(false);
    if (!res.ok) return toast(t(friendErrorKey(res.errors?.friends)), { icon: "error" });
    onChange(next(res));
  };

  const add = () =>
    send(
      () => postJSON("/api/friends", { username: other.username }),
      (res) => ({ state: res.state === "friends" ? "friends" : "outgoing", id: res.id }),
    );
  const answer = (action) =>
    send(
      () => patchJSON(`/api/friends/${relation.id}`, { action }),
      () => ({ state: action === "accept" ? "friends" : "none" }),
    );

  return (
    <div className={styles.friendBar} role="status" data-state={state}>
      <Icon name={state === "outgoing" ? "check" : state === "incoming" ? "personAdd" : state === "friends" ? "check" : "block"} size={22} />
      <span className={styles.friendText}>
        {state === "outgoing" && t("chat.bar.sent", { name })}
        {state === "incoming" && t("chat.bar.incoming", { name })}
        {state === "friends" && t("chat.friends.nowFriends", { name })}
        {state === "none" && t("chat.readOnly.notFriends")}
      </span>
      {state === "none" && (
        <Button size="small" icon="personAdd" onClick={add} loading={busy}>
          {t("chat.friends.add")}
        </Button>
      )}
      {state === "outgoing" && (
        <Button variant="text" size="small" onClick={() => answer("cancel")} loading={busy} disabled={!relation.id}>
          {t("chat.bar.cancel")}
        </Button>
      )}
      {state === "incoming" && (
        <span className={styles.friendActions}>
          <Button size="small" icon="check" onClick={() => answer("accept")} loading={busy}>
            {t("chat.friends.accept")}
          </Button>
          <Button variant="text" size="small" onClick={() => answer("decline")} disabled={busy}>
            {t("chat.friends.decline")}
          </Button>
        </span>
      )}
    </div>
  );
}
