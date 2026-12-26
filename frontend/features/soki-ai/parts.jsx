"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import MoreMenu from "../../components/MoreMenu";
import Markdown, { Inline } from "./Markdown";
import { splitQuote } from "./aiWindow";
import win from "./AiWindow.module.css";
import { dayGroup } from "./aiUtils";
import styles from "./SokiAi.module.css";

const GROUPS = ["today", "yesterday", "earlier"];

export function ConversationList({ convs, activeId, onSelect, onNew, onRename, onDelete, busyId, newDisabled }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const groups = useMemo(() => {
    const now = new Date();
    const map = { today: [], yesterday: [], earlier: [] };
    const q = query.trim().toLowerCase();
    for (const c of convs) {
      if (q && !(c.title || "").toLowerCase().includes(q)) continue;
      map[dayGroup(c.updatedAt, now)].push(c);
    }
    return GROUPS.map((key) => ({ key, items: map[key] })).filter((g) => g.items.length);
  }, [convs, query]);

  return (
    <div className={styles.listInner}>
      <button type="button" className={styles.newChat} onClick={onNew} data-active={activeId === null || undefined} disabled={newDisabled}>
        <Icon name="editNote" size={20} />
        <span>{t("sokiAi.newChat")}</span>
      </button>
      {convs.length > 3 && (
        <label className={styles.search}>
          <Icon name="search" size={18} />
          <input className={styles.searchInput} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("sokiAi.search")} aria-label={t("sokiAi.search")} dir="auto" />
        </label>
      )}
      {convs.length === 0 ? (
        <p className={styles.listEmpty}>{t("sokiAi.historyEmpty")}</p>
      ) : groups.length === 0 ? (
        <p className={styles.listEmpty}>{t("sokiAi.noMatch")}</p>
      ) : (
        groups.map((g) => (
          <section key={g.key} className={styles.group} aria-label={t(`sokiAi.groups.${g.key}`)}>
            <h3 className={styles.groupTitle}>{t(`sokiAi.groups.${g.key}`)}</h3>
            <ul className={styles.convList}>
              <AnimatePresence initial={false}>
                {g.items.map((c) => (
                  <motion.li key={c.id} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios} className={styles.convItem}>
                    <div className={styles.convRow} data-active={c.id === activeId || undefined}>
                      <button type="button" className={styles.convMain} onClick={() => onSelect(c.id)} aria-current={c.id === activeId ? "page" : undefined}>
                        {c.lesson ? <Icon name="book" size={16} className={styles.convIcon} /> : null}
                        <span className={styles.convTitle} dir="auto">
                          {c.title || t("sokiAi.untitled")}
                        </span>
                        {busyId === c.id && <span className={styles.convBusy} aria-label={t("sokiAi.thinking")} />}
                      </button>
                      <MoreMenu
                        className={styles.convMore}
                        label={t("sokiAi.chatOptions")}
                        items={[
                          { icon: "edit", label: t("sokiAi.rename"), onSelect: () => onRename(c) },
                          { icon: "delete", label: t("sokiAi.delete"), onSelect: () => onDelete(c), danger: true },
                        ]}
                      />
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

export function TypingDots() {
  const { t } = useI18n();
  return (
    <span className={styles.typing} role="status" aria-label={t("sokiAi.thinking")}>
      <span />
      <span />
      <span />
    </span>
  );
}

function CopyButton({ text }) {
  const { t } = useI18n();
  const toast = useToast();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      toast(t("sokiAi.copied"), { icon: "copy" });
      setTimeout(() => setDone(false), 1600);
    } catch {
      toast(t("sokiAi.copyFailed"), { icon: "error" });
    }
  };
  return (
    <button type="button" className={styles.actionBtn} onClick={copy} aria-label={t("sokiAi.copy")} title={t("sokiAi.copy")}>
      <Icon name={done ? "check" : "copy"} size={18} />
    </button>
  );
}

export function useCodeLabels() {
  const { t } = useI18n();
  return useMemo(() => ({ copy: t("courses.blocks.copy"), copied: t("courses.blocks.copied"), openCode: t("courses.blocks.openCode"), langs: t("courses.blocks.langs") }), [t]);
}

export function UserMessage({ message, animate }) {
  const { t } = useI18n();
  return (
    <motion.div className={styles.userRow} initial={animate ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      {message.images?.length > 0 && (
        <div className={styles.userImages}>
          {message.images.map((img) => (
            <a key={img.id} href={img.url} target="_blank" rel="noopener noreferrer" className={styles.userImage} aria-label={t("sokiAi.openImage")}>
              <img src={img.url} alt="" loading="lazy" />
            </a>
          ))}
        </div>
      )}
      {message.text && (
        <div className={styles.userBubble} dir="auto">
          {splitQuote(message.text).map((p, i) =>
            p.quote ? (
              <blockquote key={i} className={win.quote}>
                <Inline text={p.text} plain />
              </blockquote>
            ) : (
              <span key={i} className={win.said}>
                <Inline text={p.text} plain />
              </span>
            ),
          )}
        </div>
      )}
    </motion.div>
  );
}

export function AssistantMessage({ message, animate, isLast, canAct, onRegenerate, onContinue, streaming = false }) {
  const { t } = useI18n();
  const labels = useCodeLabels();
  const calloutTitles = t("sokiAi.callouts");
  const refusal = message.stop === "refusal";
  return (
    <motion.div className={styles.aiRow} initial={animate ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      <div className={styles.aiBody}>
        {refusal ? (
          <div className={styles.notice} data-kind="refusal">
            <Icon name="info" size={20} />
            <span>{t("sokiAi.refusal")}</span>
          </div>
        ) : streaming && !message.text ? (
          <TypingDots />
        ) : (
          <div className={styles.aiText} dir="auto">
            <Markdown text={message.text} streaming={streaming} labels={labels} calloutTitles={calloutTitles} />
          </div>
        )}
        {!streaming && message.stop === "max_tokens" && (
          <div className={styles.notice} data-kind="cut">
            <Icon name="info" size={18} />
            <span>{t("sokiAi.cutShort")}</span>
            {isLast && canAct && (
              <button type="button" className={styles.noticeBtn} onClick={onContinue}>
                {t("sokiAi.continue")}
              </button>
            )}
          </div>
        )}
        {!streaming && message.stop === "stopped" && <p className={styles.quietNote}>{t("sokiAi.stopped")}</p>}
        {!streaming && message.stop === "error" && <p className={styles.quietNote}>{t("sokiAi.brokeOff")}</p>}
        {!streaming && (
          <div className={styles.actions}>
            {!refusal && message.text && <CopyButton text={message.text} />}
            {isLast && canAct && (
              <button type="button" className={styles.actionBtn} onClick={onRegenerate} aria-label={t("sokiAi.regenerate")} title={t("sokiAi.regenerate")}>
                <Icon name="restart" size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export const FAIL_KEYS = { pending: "noAnswer", busy: "busy", not_configured: "notReady", failed: "failed", aborted: "stoppedEmpty", daily_limit: "dailyLimitShort", busy_user: "busyUser", network: "network", no_key: "noKey", bad_key: "badKey", no_credit: "noCredit", provider_down: "providerDown", timeout: "slow", model_unavailable: "modelGone", refusal: "refused", too_big: "tooBig" };

export function FailureRow({ code, onRetry, canRetry }) {
  const { t } = useI18n();
  return (
    <motion.div className={styles.aiRow} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      <div className={styles.aiBody}>
        <div className={styles.notice} data-kind={code === "aborted" || code === "pending" ? "cut" : "error"}>
          <Icon name={code === "aborted" || code === "pending" ? "info" : "error"} size={18} />
          <span>{t(`sokiAi.errors.${FAIL_KEYS[code] ?? "failed"}`)}</span>
          {canRetry && (
            <button type="button" className={styles.noticeBtn} onClick={onRetry}>
              {t(code === "aborted" ? "sokiAi.regenerate" : "sokiAi.retry")}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
