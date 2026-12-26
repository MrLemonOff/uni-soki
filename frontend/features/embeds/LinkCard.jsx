"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { placeText } from "../../live/where";
import { linksOf } from "./links";
import styles from "./Embeds.module.css";

const cards = new Map();
const FRESH_MS = 20_000;
const MOVING = new Set(["room", "code", "boardInvite"]);

function load(url) {
  const hit = cards.get(url);
  if (hit && (!MOVING.has(hit.kind) || Date.now() - hit.at < FRESH_MS)) return hit.promise;
  const entry = { at: Date.now(), kind: null, promise: null };
  entry.promise = getJSON(`/api/embed?url=${encodeURIComponent(url)}`).then((r) => {
    if (!r.ok) cards.delete(url);
    entry.kind = r.card?.kind ?? null;
    return r.card ?? null;
  });
  cards.set(url, entry);
  if (cards.size > 300) cards.delete(cards.keys().next().value);
  return entry.promise;
}

const ICONS = { boardInvite: "whiteboard", room: "groups", person: "person", chat: "sparkle", countdown: "hourglass", code: "code", lesson: "school", subject: "school", easy: "lightbulb", sheet: "exam", final: "history", lab: "science", editor: "code", arena: "target", game: "swords", quiz: "target", tds: "exam", finals: "history", courses: "school", challenges: "trophy", whiteboard: "whiteboard", planner: "checklist", together: "groups" };
const COLORS = { boardInvite: "#d9730d", room: "#2f6fd6", chat: "#c026d3", countdown: "#e5484d", code: "#1f9a78", arena: "#7c5cd6", game: "#e5484d", quiz: "#7c5cd6", person: "#0ea5b7" };
const ACTIONS = { boardInvite: "joinBoard", room: "joinRoom", person: "seeProfile", chat: "readChat", countdown: "addCountdown", code: "openCode", quiz: "playQuiz", game: "joinGame" };

function left(target) {
  const ms = Date.parse(target) - Date.now();
  if (ms <= 0) return null;
  return { d: Math.floor(ms / 86_400_000), h: Math.floor(ms / 3_600_000) % 24 };
}

function SokiCard({ card, small }) {
  const { t, locale } = useI18n();
  const gone = card.state && card.state !== "ok" && card.state !== "member";
  const time = card.kind === "countdown" ? left(card.target) : null;
  const known = ACTIONS[card.kind];
  const label = t(`embed.kind.${known ? card.kind : "page"}`);
  const title = card.kind === "person" ? card.title : card.title || (known ? t("embed.gone") : placeText(t, card));
  let sub = "";
  if (gone) sub = t("embed.goneBody");
  else if (card.kind === "room") sub = card.count ? t("embed.inside", { n: card.count }) : t("embed.emptyRoom");
  else if (card.kind === "countdown") sub = `${new Date(card.target).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}${time ? ` · ${t("embed.left", time)}` : ""}`;
  else if (card.kind === "person") sub = `@${card.person.username}`;
  else if (card.text) sub = card.text;
  else if (card.by) sub = t("embed.by", { name: card.by });
  else if (!known) sub = card.subject && card.title ? t(`courses.subjects.${card.subject}`) : "";
  const color = card.color && card.color.startsWith("#") ? card.color : COLORS[card.kind] ?? "var(--md-sys-color-primary)";
  return (
    <span className={styles.card} data-gone={gone || undefined} data-small={small || undefined} style={{ "--c": color }}>
      <span className={styles.kind}>{label}</span>
      <span className={styles.row}>
        {card.kind === "person" ? (
          <Avatar avatar={card.person.avatar} name={card.title} size={46} />
        ) : (
          <span className={styles.icon} aria-hidden="true">
            <Icon name={ICONS[card.kind] ?? "link"} size={24} />
          </span>
        )}
        <span className={styles.words}>
          <b dir="auto">{title}</b>
          {sub && <small dir="auto">{sub}</small>}
        </span>
        {card.faces?.length > 0 && (
          <span className={styles.faces}>
            {card.faces.slice(0, 4).map((p) => (
              <Avatar key={p.username} avatar={p.avatar} name={p.displayName} size={26} />
            ))}
          </span>
        )}
      </span>
      {!gone && (
        <Link href={card.href} className={styles.go}>
          {t(`embed.go.${ACTIONS[card.kind] ?? "open"}`)}
        </Link>
      )}
    </span>
  );
}

function WebCard({ card }) {
  const { t } = useI18n();
  const [play, setPlay] = useState(false);
  if (card.type === "image")
    return (
      <a href={card.href} target="_blank" rel="noopener noreferrer nofollow" className={styles.picture}>
        <img src={card.image} alt="" loading="lazy" />
      </a>
    );
  return (
    <span className={styles.web}>
      <span className={styles.site}>{card.site}</span>
      <a href={card.href} target="_blank" rel="noopener noreferrer nofollow" dir="auto" className={styles.webTitle}>
        {card.title}
      </a>
      {card.text && (
        <span className={styles.webText} dir="auto">
          {card.text}
        </span>
      )}
      {card.type === "video" ? (
        <span className={styles.video}>
          {play ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${card.id}?autoplay=1`} title={card.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          ) : (
            <button type="button" onClick={() => setPlay(true)} aria-label={t("embed.play")}>
              <img src={card.image} alt="" loading="lazy" />
              <i>
                <Icon name="play" size={30} />
              </i>
            </button>
          )}
        </span>
      ) : (
        card.image && <img src={card.image} alt="" loading="lazy" className={styles.webImage} onError={(e) => e.currentTarget.remove()} />
      )}
    </span>
  );
}

export function LinkCard({ url, small }) {
  const [card, setCard] = useState(null);
  useEffect(() => {
    let alive = true;
    load(url).then((c) => alive && setCard(c));
    return () => {
      alive = false;
    };
  }, [url]);
  if (!card) return null;
  return card.type === "soki" ? <SokiCard card={card} small={small} /> : <WebCard card={card} />;
}

export default function LinkCards({ text }) {
  const links = linksOf(text);
  if (!links.length) return null;
  return (
    <span className={styles.cards}>
      {links.map((url) => (
        <LinkCard key={url} url={url} />
      ))}
    </span>
  );
}
