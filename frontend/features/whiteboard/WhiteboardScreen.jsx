"use client";

import dynamic from "next/dynamic";
import { useI18n } from "../../i18n/I18nProvider";
import styles from "./Whiteboard.module.css";

const Board = dynamic(() => import("./Board"), {
  ssr: false,
  loading: () => <BoardLoading />,
});

function BoardLoading() {
  const { t } = useI18n();
  return (
    <div className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className="body-medium">{t("whiteboard.loading")}</span>
    </div>
  );
}

export default function WhiteboardScreen({ board, scene }) {
  return (
    <section className={styles.page} aria-label={board.name}>
      <div className={styles.board} data-theme={board.theme}>
        <Board board={board} scene={scene} />
      </div>
    </section>
  );
}
