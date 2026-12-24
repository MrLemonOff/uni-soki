"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import { LABS, experimentsOfLab, findLab } from "./experiments";
import LabArt from "./LabArt";
import { Bits, Tracer } from "./sims/code";
import { Collision, Cooling, Projectile } from "./sims/mechanics";
import { Field, Lens, Refraction } from "./sims/physics";
import sims from "./sims/Sims.module.css";
import styles from "./Lab.module.css";

const SIMS = { projectile: Projectile, collision: Collision, cooling: Cooling, field: Field, refraction: Refraction, lens: Lens, tracer: Tracer, bits: Bits };

export function LabHome() {
  const { t } = useI18n();
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header variants={riseItem}>
        <h1 className="headline-medium" style={{ margin: 0 }}>
          {t("lab.title")}
        </h1>
        <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
          {t("lab.lead")}
        </p>
      </motion.header>
      <div className={styles.grid}>
        {LABS.map((lab) => (
          <motion.div key={lab.id} variants={riseItem}>
            <Link href={`/lab/${lab.id}`} className={styles.card} style={{ "--c": lab.color }}>
              <span className={styles.art}>
                <LabArt id={lab.id} className={styles.artSvg} />
              </span>
              <span className={styles.text}>
                <span className={styles.name}>{t(`lab.labs.${lab.id}.name`)}</span>
                <span className={styles.desc}>{t(`lab.labs.${lab.id}.body`)}</span>
                <span className={styles.open}>
                  <Icon name="play" size={18} />
                  {t("lab.open")}
                </span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

const Graph = dynamic(() => import("./graph/Graph"), { ssr: false, loading: () => <div className={styles.stage} /> });

export function FunctionsRoom() {
  const { t } = useI18n();
  return (
    <div className={styles.workspace}>
      <header className={styles.bar}>
        <Link href="/lab" className={styles.round} aria-label={t("lab.title")}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <h1 className="title-medium">{t("lab.labs.fonctions.name")}</h1>
      </header>
      <div className={styles.stage}>
        <Graph />
      </div>
    </div>
  );
}

export function LabRoom({ lab }) {
  const { t } = useI18n();
  const list = experimentsOfLab(lab);
  const { color } = findLab(lab);
  return (
    <motion.div style={{ "--c": color }} className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header variants={riseItem}>
        <Link href="/lab" className={styles.back}>
          <Icon name="arrowBack" size={18} flipRtl />
          {t("lab.title")}
        </Link>
        <h1 className="headline-medium" style={{ margin: "6px 0 0" }}>
          {t(`lab.labs.${lab}.name`)}
        </h1>
      </motion.header>
      {list.length === 0 ? (
        <motion.section className={styles.empty} variants={riseItem}>
          <SokiMascot variant="full" className={styles.cat} />
          <p className="title-medium" style={{ margin: 0 }}>
            {t("lab.emptyTitle")}
          </p>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("lab.emptyBody")}
          </p>
        </motion.section>
      ) : (
        list.map((e) => {
          const Sim = SIMS[e.id];
          return (
            <motion.section key={e.id} id={e.id} className={sims.sim} variants={riseItem}>
              <header>
                <h2>{t(`sim.${e.id}.title`)}</h2>
                <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
                  {t(`sim.${e.id}.lead`)}
                </p>
              </header>
              <Sim />
            </motion.section>
          );
        })
      )}
    </motion.div>
  );
}
