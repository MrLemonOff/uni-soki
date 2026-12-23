"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import IconButton from "../../components/IconButton";
import { deleteJSON, getJSON, postJSON } from "../../lib/api";
import { Card, Field } from "./parts";
import styles from "./Admin.module.css";

export default function Keys() {
  const { t } = useI18n();
  const toast = useToast();
  const [keys, setKeys] = useState(null);
  const [count, setCount] = useState("5");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getJSON("/api/admin/keys").then((res) => res.ok && setKeys(res.keys));
  }, []);

  const apply = (res) => {
    setBusy(false);
    if (!res.ok) return toast(t("admin.keys.failed"), { icon: "error" });
    setKeys(res.keys);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(t("admin.keys.copied"), { icon: "check" });
    } catch {
      toast(t("admin.keys.failed"), { icon: "error" });
    }
  };

  const unused = (keys ?? []).filter((k) => !k.usedAt);

  return (
    <>
      <Card title={t("admin.keys.new")} help={t("admin.keys.newHelp")}>
        <Field label={t("admin.keys.count")} type="number" min="1" max="50" dir="ltr" value={count} onChange={(e) => setCount(e.target.value)} />
        <Button
          size="small"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            apply(await postJSON("/api/admin/keys", { count: Number(count) }));
          }}
        >
          {t("admin.keys.generate")}
        </Button>
      </Card>
      <Card title={t("admin.keys.list", { n: unused.length })}>
        {unused.length > 1 && (
          <Button size="small" variant="tonal" onClick={() => copy(unused.map((k) => k.key).join("\n"))}>
            {t("admin.keys.copyAll")}
          </Button>
        )}
        {keys && !keys.length && <p className="muted">{t("admin.empty")}</p>}
        <ul className={styles.log}>
          {(keys ?? []).map((k) => (
            <li key={k.id}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <bdi dir="ltr" style={{ fontFamily: "monospace", textDecoration: k.usedAt ? "line-through" : undefined }}>
                  {k.key}
                </bdi>
                {!k.usedAt && (
                  <span style={{ display: "flex" }}>
                    <IconButton icon="copy" label={t("admin.keys.copy")} onClick={() => copy(k.key)} />
                    <IconButton icon="delete" label={t("admin.keys.delete")} onClick={async () => apply(await deleteJSON("/api/admin/keys", { id: k.id }))} />
                  </span>
                )}
              </span>
              <span className="body-small muted">{k.usedAt ? t("admin.keys.usedBy", { name: k.usedBy ?? "" }) : t("admin.keys.unused")}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
