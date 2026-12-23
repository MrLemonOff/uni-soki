"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { patchJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import IconButton from "../../components/IconButton";
import TextField from "../../components/TextField";
import AdminBadge from "../../components/AdminBadge";
import { Confirm, PeoplePicker } from "./parts";
import { LIMITS, errorKey } from "./msgUtils";
import { useGuardedClose } from "../../components/Unsaved";
import styles from "./Messages.module.css";

export default function GroupDialog({ open, onClose, conv, onChanged, onLeave, friends = [] }) {
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState(conv.title ?? "");
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(null);
  const [handover, setHandover] = useState(null);

  useEffect(() => {
    if (open) {
      setName(conv.title ?? "");
      setAdding(false);
      setPicked([]);
    }
  }, [open]);

  const run = async (key, body, okText) => {
    setBusy(key);
    const res = await patchJSON(`/api/messages/c/${conv.id}`, body);
    setBusy(null);
    if (!res.ok) {
      const who = picked.find((u) => u.username === res.errors?.username);
      toast(t(errorKey(res.errors?.messages), { name: who?.displayName ?? "" }), { icon: "error" });
      return false;
    }
    toast(okText, { icon: "check" });
    onChanged?.();
    return true;
  };

  const room = LIMITS.groupMax - conv.members.length;
  const close = useGuardedClose(open && (name !== (conv.title ?? "") || picked.length > 0), onClose);

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t("messages.groupDialog.title")}
      icon="groups"
      actions={
        <>
          <Button
            variant="text"
            icon="logout"
            onClick={() => {
              onClose();
              onLeave();
            }}
          >
            {t("messages.groupDialog.leave")}
          </Button>
          <Button variant="tonal" onClick={close}>
            {t("messages.cancel")}
          </Button>
        </>
      }
    >
      {conv.owner ? (
        <div className={styles.renameRow}>
          <TextField label={t("messages.groupDialog.name")} value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.groupName} dir="auto" />
          <Button size="small" variant="tonal" disabled={!name.trim() || name.trim() === conv.title} loading={busy === "name"} onClick={() => run("name", { name: name.trim() }, t("messages.toasts.renamed"))}>
            {t("messages.groupDialog.rename")}
          </Button>
        </div>
      ) : (
        <p className="title-medium" style={{ margin: 0 }} dir="auto">
          {conv.title}
        </p>
      )}
      <div className={styles.memberHead}>
        <span className="label-large">{t("messages.groupDialog.members", { n: conv.members.length })}</span>
        {conv.owner && room > 0 && !adding && (
          <Button size="small" variant="text" icon="personAdd" onClick={() => setAdding(true)}>
            {t("messages.groupDialog.add")}
          </Button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {adding && (
          <motion.div className={styles.groupFields} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
            <PeoplePicker people={friends} selected={picked} onChange={setPicked} max={room} exclude={conv.members.map((m) => m.username)} />
            <div className={styles.addActions}>
              <Button size="small" variant="text" onClick={() => setAdding(false)}>
                {t("messages.cancel")}
              </Button>
              <Button
                size="small"
                icon="personAdd"
                disabled={!picked.length}
                loading={busy === "add"}
                onClick={async () => {
                  if (await run("add", { add: picked.map((u) => u.username) }, t("messages.toasts.added"))) {
                    setPicked([]);
                    setAdding(false);
                  }
                }}
              >
                {t("messages.groupDialog.addBtn")}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ul className={styles.members}>
        {conv.members.map((m) => (
          <li key={m.username} className={styles.member}>
            <Link href={`/u/${m.username}`} className={styles.memberLink}>
              <Avatar avatar={m.avatar} name={m.displayName} size={36} />
              <span className={styles.personText}>
                <span className={styles.personName} dir="auto">
                  {m.displayName}
                  {m.admin && <AdminBadge size={14} />}
                  {m.me && <span className={styles.youTag}>{t("messages.groupDialog.you")}</span>}
                </span>
                <span className={styles.personUser} dir="ltr">
                  @{m.username}
                </span>
              </span>
            </Link>
            {m.owner && (
              <span className={styles.adminTag}>
                <AdminBadge size={13} />
                {t("messages.groupDialog.admin")}
              </span>
            )}
            {conv.owner && !m.me && (
              <IconButton icon="shield" label={t("messages.groupDialog.transfer")} onClick={() => setHandover(m)} />
            )}
            {conv.owner && !m.me && (
              <Button size="small" variant="text" icon="personRemove" loading={busy === `rm-${m.username}`} onClick={() => run(`rm-${m.username}`, { remove: m.username }, t("messages.toasts.removed"))}>
                {t("messages.groupDialog.remove")}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Confirm
        open={Boolean(handover)}
        onClose={() => setHandover(null)}
        icon="shield"
        tone="filled"
        title={t("messages.groupDialog.transferTitle", { name: handover?.displayName ?? "" })}
        body={t("messages.groupDialog.transferBody")}
        confirm={t("messages.groupDialog.transfer")}
        busy={busy === "transfer"}
        onConfirm={async () => {
          const target = handover;
          if (await run("transfer", { transfer: target.username }, t("messages.groupDialog.transferred", { name: target.displayName }))) setHandover(null);
        }}
      />
    </Dialog>
  );
}
