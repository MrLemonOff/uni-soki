"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import { postJSON } from "../../lib/api";
import Button from "../../components/Button";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./Boards.module.css";

export default function JoinScreen({ code, info }) {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(info.state);
  const ok = state === "ok";

  const join = async () => {
    setBusy(true);
    const res = await postJSON("/api/boards/join", { code });
    if (res.ok) return router.replace(`/whiteboard/${res.boardId}`);
    setBusy(false);
    setState(res.errors?.invite ?? "invalid");
  };

  return (
    <div className={styles.page}>
      <section className={styles.empty}>
        <SokiMascot variant="full" className={styles.emptyMascot} />
        <p className="title-large" style={{ margin: 0 }}>
          {ok ? t("whiteboard.invite.joinTitle", { name: info.name }) : t(`whiteboard.invite.state.${state}`)}
        </p>
        {ok && (
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("whiteboard.invite.joinBody", { owner: info.owner })}
          </p>
        )}
        {ok ? (
          <Button icon="groups" onClick={join} loading={busy}>
            {t("whiteboard.invite.join")}
          </Button>
        ) : (
          <Link href="/whiteboard">
            <Button variant="tonal" icon="whiteboard">
              {t("whiteboard.back")}
            </Button>
          </Link>
        )}
      </section>
    </div>
  );
}
