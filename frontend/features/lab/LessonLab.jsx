"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import SegmentedButton from "../../components/SegmentedButton";
import { useI18n } from "../../i18n/I18nProvider";
import { snippetsOf } from "../tds/script";
import styles from "./Lab.module.css";

const Bench = dynamic(() => import("./bench/Bench"), { ssr: false, loading: () => <div className={styles.stage} /> });
const MiniIde = dynamic(() => import("./ide/MiniIde"), { ssr: false, loading: () => <div className={styles.stage} /> });

export const hasCode = (course, body) => course === "algorithmique-programmation" && snippetsOf(body).length > 0;

function Code({ body }) {
  const { t } = useI18n();
  const list = useMemo(() => snippetsOf(body), [body]);
  const [at, setAt] = useState("0");
  const [mine, setMine] = useState({});
  const shown = list[Number(at)];
  return (
    <div className={styles.tryCode}>
      <h3 className="title-medium">{t("courses.parts.codeTry")}</h3>
      {list.length > 1 && <SegmentedButton label={t("courses.parts.codeTry")} value={at} onChange={setAt} check={false} options={list.map((_, i) => ({ value: String(i), label: t("courses.parts.codeExample", { n: i + 1 }) }))} />}
      <MiniIde key={at} value={mine[at]} lang={shown.lang} starter={shown.code} onChange={(v) => setMine((m) => ({ ...m, [at]: v }))} />
    </div>
  );
}

export default function LessonLab({ experiments, body }) {
  const only = useMemo(() => experiments.map((e) => e.id), [experiments]);
  return <div data-part="lab">{experiments.length ? <Bench lab={experiments[0].lab} only={only} /> : <Code body={body} />}</div>;
}
