"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import useOnline from "./useOnline";
import { useManifest } from "./Library";
import { download, formatSize, remove, supported } from "./store";

export default function OfflineButton({ ids, bytes }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const online = useOnline();
  const manifest = useManifest();
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [known, setKnown] = useState(bytes ?? null);

  useEffect(() => setReady(supported()), []);
  const single = ids.length === 1 ? ids[0] : null;
  useEffect(() => {
    if (bytes != null || !single || !online) return;
    let alive = true;
    fetch(`/api/offline?item=${encodeURIComponent(single)}`)
      .then((r) => r.json())
      .then((res) => alive && res.ok && setKnown(new Blob([JSON.stringify(res.item.data)]).size + res.item.files.reduce((n, f) => n + (f.bytes ?? 0), 0)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [single, bytes, online]);

  if (!ready || !manifest || !ids.length) return null;
  const missing = ids.filter((id) => !manifest.items[id]);

  if (!missing.length)
    return (
      <Button variant="text" size="small" icon="cloudDone" onClick={() => remove(ids)}>
        {t("offline.removeSaved")}
      </Button>
    );
  if (!online) return null;

  const save = async () => {
    setBusy(true);
    try {
      await download(missing);
      toast(t("offline.saved"), { icon: "cloudDone" });
    } catch {
      toast(t("offline.failed"), { icon: "error" });
    }
    setBusy(false);
  };

  const size = known ? formatSize(known, locale) : null;
  const label = single ? "offline.saveThis" : "offline.saveAll";

  return (
    <Button variant="tonal" size="small" icon="download" loading={busy} onClick={save}>
      {size ? t(label, { size }) : t("offline.save")}
    </Button>
  );
}
