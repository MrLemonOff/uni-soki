"use client";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import styles from "./NotFound.module.css";

export default function NotFoundScreen() {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <main className={styles.page}>
      <motion.div className={styles.card} initial="initial" animate="animate" variants={stagger(0.08, 0.05)}>
        <motion.div className={styles.art} variants={riseItem}>
          <img className={styles.scene} src="/brand/not-found.webp" alt="" width="735" height="627" draggable={false} />
        </motion.div>
        <motion.p className={styles.code} variants={riseItem} aria-hidden="true" dir="ltr">
          404
        </motion.p>
        <motion.h1 className="headline-medium" style={{ margin: 0 }} variants={riseItem}>
          {t("notFound.title")}
        </motion.h1>
        <motion.p className="body-large muted" style={{ margin: 0, maxWidth: 420 }} variants={riseItem}>
          {t("notFound.subtitle")}
        </motion.p>
        <motion.div className={styles.actions} variants={riseItem} transition={spring.ios}>
          <Button variant="text" onClick={() => router.back()}>
            {t("notFound.back")}
          </Button>
          <Button icon="home" onClick={() => router.push("/")}>
            {t("notFound.home")}
          </Button>
        </motion.div>
      </motion.div>
    </main>
  );
}
