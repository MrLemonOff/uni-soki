"use client";

import { useCallback, useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON } from "../../lib/api";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import useOnline from "./useOnline";
import { worksOffline } from "./paths";
import { CHANGED, download, formatSize, itemPath, readManifest, remove, sharedBytes, supported, totalBytes } from "./store";
import * as local from "../messages/local";
import styles from "./Offline.module.css";

const TOOL_IDS = ["quiz"];
const SECTION_OF = { challenges: "tools", courses: "lessons" };
const KIND_SECTION = { lesson: "lessons", tool: "tools" };
const ICONS = { lessons: "school", tools: "calculate" };

export function useManifest() {
  const [manifest, setManifest] = useState(null);
  const load = useCallback(() => readManifest().then(setManifest, () => {}), []);
  useEffect(() => {
    load();
    window.addEventListener(CHANGED, load);
    return () => window.removeEventListener(CHANGED, load);
  }, [load]);
  return manifest;
}

function Chats({ size }) {
  const { t } = useI18n();
  const [used, setUsed] = useState(null);
  const [sure, setSure] = useState(false);
  const load = useCallback(() => local.usage().then(setUsed, () => {}), []);

  useEffect(() => {
    load();
    window.addEventListener(local.LOCAL_EVENT, load);
    return () => window.removeEventListener(local.LOCAL_EVENT, load);
  }, [load]);

  if (!used?.count) return null;
  return (
    <section className={styles.section}>
      <h2>
        <Icon name="chat" size={22} />
        {t("offline.chats")}
      </h2>
      <p className="muted">{t("offline.chatsHint")}</p>
      <div className={styles.usage}>
        <a href="/messages">{t("offline.chatsUsed", { n: used.count, size: size(used.bytes) })}</a>
        <Button variant="outlined" size="small" icon="delete" onClick={() => (sure ? local.wipe().then(() => setSure(false)) : setSure(true))}>
          {sure ? t("offline.deleteChatsSure") : t("offline.deleteChats")}
        </Button>
      </div>
    </section>
  );
}

function savedGroups(manifest, section) {
  const groups = new Map();
  for (const [id, item] of Object.entries(manifest.items)) {
    if (KIND_SECTION[id.split("/")[0]] !== section) continue;
    if (!groups.has(item.group)) groups.set(item.group, { id: item.group, items: [] });
    groups.get(item.group).items.push({ id, title: item.title, bytes: item.dataBytes });
  }
  return [...groups.values()];
}

export default function Library({ path, missing }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const online = useOnline();
  const manifest = useManifest();
  const [catalog, setCatalog] = useState(null);
  const [busy, setBusy] = useState(null);
  const focus = SECTION_OF[path.split("/")[1]] ?? null;

  useEffect(() => {
    if (!online) return;
    getJSON("/api/offline").then((res) => res.ok && setCatalog(res));
  }, [online]);

  if (!manifest) return null;
  if (!supported()) return <p className={styles.note}>{t("offline.unsupported")}</p>;

  const size = (bytes) => formatSize(bytes, locale);
  const list = online && catalog;

  const groupTitle = (section, group) => {
    if (section === "lessons") return t(`courses.subjects.${group.subject ?? group.id}`);
    return t("offline.tools");
  };

  const itemTitle = (item) => {
    const [kind, a] = item.id.split("/");
    if (kind === "tool") return t("offline.solo");
    return item.title;
  };

  const groupsFor = (section) => {
    if (section === "tools") {
      const ids = list ? TOOL_IDS.map((a) => `tool/${a}`) : Object.keys(manifest.items).filter((id) => id.startsWith("tool/"));
      return ids.length ? [{ id: "tools", items: ids.map((id) => ({ id, title: id, bytes: list?.tools?.[id.split("/")[1]] })) }] : [];
    }
    return list ? catalog[section] : savedGroups(manifest, section);
  };

  const save = async (ids) => {
    setBusy(ids[0]);
    try {
      await download(ids, (done, total) => total > 1 && toast(t("offline.progress", { done, total }), { icon: "download" }));
      toast(t("offline.saved"), { icon: "cloudDone" });
    } catch {
      toast(t("offline.failed"), { icon: "error" });
    }
    setBusy(null);
  };

  const row = (item) => {
    const saved = manifest.items[item.id];
    return (
      <li key={item.id} className={styles.row}>
        {saved ? (
          <a className={styles.name} href={itemPath(item.id)} dir="auto">
            <Icon name="cloudDone" size={18} />
            <span>{itemTitle(item)}</span>
          </a>
        ) : (
          <span className={styles.name} dir="auto">
            <span>{itemTitle(item)}</span>
          </span>
        )}
        <span className={styles.size}>{saved ? size(saved.dataBytes) : item.bytes ? size(item.bytes) : ""}</span>
        {saved ? (
          <Button variant="text" size="small" onClick={() => remove([item.id])} aria-label={`${t("offline.remove")} ${itemTitle(item)}`}>
            {t("offline.remove")}
          </Button>
        ) : (
          <Button variant="tonal" size="small" loading={busy === item.id} disabled={Boolean(busy)} onClick={() => save([item.id])} aria-label={`${t("offline.save")} ${itemTitle(item)}`}>
            {t("offline.save")}
          </Button>
        )}
      </li>
    );
  };

  const sections = ["lessons", "tools"].sort((a, b) => (a === focus ? -1 : b === focus ? 1 : 0));
  const savedCount = Object.keys(manifest.items).length;
  const blocked = !online && !worksOffline(path);

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>{t("offline.title")}</h1>
        <p className="muted">{online ? t("offline.hintOnline") : t("offline.hintOffline")}</p>
      </header>

      {blocked && (
        <p className={styles.note} role="status">
          <Icon name="cloudOff" size={22} />
          {t("offline.needsInternet")}
        </p>
      )}
      {missing && (
        <p className={styles.note} role="status">
          <Icon name="download" size={22} />
          {online ? t("offline.notSavedOnline") : t("offline.notSaved")}
        </p>
      )}

      <div className={styles.usage}>
        <span>
          {t("offline.used", { size: size(totalBytes(manifest)) })}
          <small className={styles.size}>{t("offline.shared", { size: size(sharedBytes(manifest)) })}</small>
        </span>
        {savedCount > 0 && (
          <Button variant="outlined" size="small" icon="delete" onClick={() => remove(Object.keys(manifest.items))}>
            {t("offline.removeAll")}
          </Button>
        )}
      </div>

      {online && savedCount === 0 && <p className="muted">{t("offline.firstTime")}</p>}
      {!online && savedCount === 0 && <p className="muted">{t("offline.empty")}</p>}

      {sections.map((section) => {
        const groups = groupsFor(section).filter((g) => g.items.length);
        if (!groups.length) return null;
        return (
          <section key={section} className={styles.section}>
            <h2>
              <Icon name={ICONS[section]} size={22} />
              {t(`offline.${section}`)}
            </h2>
            {groups.map((group) => {
              const missingIds = group.items.filter((i) => !manifest.items[i.id]);
              const count = group.items.length - missingIds.length;
              if (section === "tools") return <ul key={group.id} className={styles.list}>{group.items.map(row)}</ul>;
              return (
                <details key={group.id} className={styles.group} open={!list || (section === focus && groups.length === 1)}>
                  <summary>
                    <span className={styles.groupName}>{groupTitle(section, group)}</span>
                    <span className={styles.size}>{list ? `${count}/${group.items.length}` : count}</span>
                  </summary>
                  {list && missingIds.length > 0 && (
                    <Button variant="tonal" size="small" icon="download" loading={busy === missingIds[0].id} disabled={Boolean(busy)} onClick={() => save(missingIds.map((i) => i.id))}>
                      {t("offline.saveAll", { size: size(missingIds.reduce((n, i) => n + (i.bytes ?? 0), 0)) })}
                    </Button>
                  )}
                  <ul className={styles.list}>{group.items.map(row)}</ul>
                </details>
              );
            })}
          </section>
        );
      })}
      <Chats size={size} />
    </div>
  );
}
