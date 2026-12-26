"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { AssistantMessage, UserMessage } from "./parts";
import styles from "./SokiAi.module.css";
import win from "./AiWindow.module.css";

export default function SharedChat({ chat }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const keep = async () => {
    setBusy(true);
    const res = await postJSON(`/api/ai/share/${chat.id}`);
    if (res.ok) return router.push(`/soki-ai?c=${res.id}`);
    setBusy(false);
    toast(t(res.message === "too_many" ? "sokiAi.toasts.tooMany" : "sokiAi.toasts.failed"), { icon: "error" });
  };
  return (
    <div className={win.shared}>
      <header className={win.sharedHead}>
        <Link href={`/u/${chat.by.username}`} aria-label={chat.by.displayName}>
          <Avatar avatar={chat.by.avatar} name={chat.by.displayName} size={48} />
        </Link>
        <div className={win.sharedWords}>
          <h1 className="headline-small" dir="auto">
            {chat.title || t("sokiAi.untitled")}
          </h1>
          <p className="body-medium muted">{t("sokiAi.window.sharedBy", { name: chat.by.displayName })}</p>
          {chat.lesson?.href && (
            <Link href={chat.lesson.href} className={win.sharedLesson} dir="auto">
              <Icon name="book" size={16} />
              {chat.lesson.title}
            </Link>
          )}
        </div>
        <Button icon="editNote" onClick={keep} loading={busy}>
          {t("sokiAi.window.keep")}
        </Button>
      </header>
      <div className={`${styles.thread} ${win.sharedThread}`}>
        {chat.messages.map((m) => (m.role === "user" ? <UserMessage key={m.id} message={m} /> : <AssistantMessage key={m.id} message={m} />))}
      </div>
    </div>
  );
}
