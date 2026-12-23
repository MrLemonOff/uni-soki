"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import TextField from "../../components/TextField";
import { PeoplePicker } from "./parts";
import { LIMITS, errorKey } from "./msgUtils";
import styles from "./Messages.module.css";

export default function NewMessageDialog({ open, onClose, friends = [] }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [selected, setSelected] = useState([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected([]);
      setName("");
      setBusy(false);
    }
  }, [open]);

  const group = selected.length > 1;
  const ready = selected.length === 1 || (group && name.trim());

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    const res = await postJSON("/api/messages", group ? { kind: "group", name: name.trim(), usernames: selected.map((u) => u.username) } : { kind: "dm", username: selected[0].username });
    setBusy(false);
    if (!res.ok) {
      const who = selected.find((u) => u.username === res.errors?.username) ?? selected[0];
      return toast(t(errorKey(res.errors?.messages), { name: who?.displayName ?? "" }), { icon: "error" });
    }
    onClose();
    router.push(`/messages/${res.id}`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("messages.newDialog.title")}
      icon="editNote"
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            {t("messages.cancel")}
          </Button>
          <Button onClick={submit} loading={busy} disabled={!ready} icon={group ? "groups" : "chat"}>
            {group ? t("messages.newDialog.createGroup") : t("messages.newDialog.startChat")}
          </Button>
        </>
      }
    >
      <PeoplePicker people={friends} selected={selected} onChange={setSelected} max={LIMITS.groupMax - 1} />
      <AnimatePresence initial={false}>
        {group && (
          <motion.div className={styles.groupFields} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
            <p className="body-small muted" style={{ margin: 0 }}>
              {t("messages.newDialog.groupHint", { n: selected.length })} {t("messages.newDialog.max")}
            </p>
            <TextField label={t("messages.newDialog.groupName")} value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.groupName} dir="auto" onKeyDown={(e) => e.key === "Enter" && submit()} />
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog>
  );
}
