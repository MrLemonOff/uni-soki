"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import styles from "./Finals.module.css";

const ZOOMS = [1, 1.35, 1.8, 2.4];

function Sheets({ file, zoom, label, t }) {
  return (
    <div className={styles.sheets} dir="ltr" tabIndex={0} role="region" aria-label={label}>
      {Array.from({ length: file.pages }, (_, i) => (
        <img key={i} src={`/api/finals/${file.name}-p${i + 1}.webp`} alt={t("finals.pageAlt", { n: i + 1, total: file.pages })} loading="lazy" decoding="async" style={{ width: `${zoom * 100}%` }} />
      ))}
    </div>
  );
}

export default function PaperViewer({ files }) {
  const { t } = useI18n();
  const both = files.subject && files.correction;
  const [view, setView] = useState(files.subject ? "subject" : "correction");
  const [zoom, setZoom] = useState(0);
  const shown = view === "both" ? [files.subject, files.correction] : [files[view]];
  return (
    <section className={styles.viewer}>
      <div className={styles.viewerBar}>
        {both && (
          <div className={styles.viewerTabs}>
            <SegmentedButton
              label={t("finals.paper")}
              value={view}
              onChange={setView}
              options={[
                { value: "subject", label: t("finals.subject") },
                { value: "correction", label: t("finals.correction") },
                { value: "both", label: t("finals.sideBySide") },
              ]}
            />
          </div>
        )}
        <div className={styles.viewerTools}>
          <button type="button" onClick={() => setZoom((z) => Math.max(0, z - 1))} disabled={zoom === 0} aria-label={t("finals.zoomOut")} title={t("finals.zoomOut")}>
            <Icon name="remove" size={20} />
          </button>
          <span dir="ltr">{Math.round(ZOOMS[zoom] * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))} disabled={zoom === ZOOMS.length - 1} aria-label={t("finals.zoomIn")} title={t("finals.zoomIn")}>
            <Icon name="add" size={20} />
          </button>
          {shown.filter((f) => f.pdf).map((f) => (
            <a key={f.name} href={`/api/finals/${f.name}.pdf`} download data-needs-net="">
              <Icon name="download" size={18} />
              {t(f === files.subject ? "finals.pdfSubject" : "finals.pdfCorrection")}
            </a>
          ))}
        </div>
      </div>
      <div className={styles.viewerBody} data-both={view === "both" || undefined}>
        {shown.map((f) => (
          <Sheets key={f.name} file={f} zoom={ZOOMS[zoom]} label={t(f === files.subject ? "finals.subject" : "finals.correction")} t={t} />
        ))}
      </div>
    </section>
  );
}
