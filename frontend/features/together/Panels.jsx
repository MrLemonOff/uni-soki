"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import MoreMenu from "../../components/MoreMenu";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { useSharedText } from "../../live/shared";
import styles from "./Together.module.css";

const Thread = dynamic(() => import("../messages/Thread"), { ssr: false });

export function ChatPanel({ convId, onGone }) {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    const res = await getJSON(`/api/messages/c/${convId}`);
    if (res.ok) setData(res);
    else setFailed(true);
  }, [convId]);
  useEffect(() => {
    load();
  }, [load]);
  if (failed)
    return (
      <div className={styles.empty}>
        <p>{t("together.chat.failed")}</p>
        <Button size="small" onClick={load}>
          {t("crash.retry")}
        </Button>
      </div>
    );
  if (!data) return <div className={styles.loading} aria-busy="true" />;
  return <Thread key={convId} initial={data} embedded onGone={onGone} />;
}

export function NotesPanel({ api }) {
  const { t } = useI18n();
  const { ch, room, say } = api;
  const [text, setText] = useState(room.notes.text);
  const area = useRef(null);
  const mine = useRef(false);
  const space = useMemo(() => ({ ch, view: "room" }), [ch]);
  const onRemote = (next, move) => {
    const el = area.current;
    const at = el && document.activeElement === el && move ? [move(el.selectionStart), move(el.selectionEnd)] : null;
    setText(next);
    if (at) requestAnimationFrame(() => el.setSelectionRange(...at));
  };
  const ready = useSharedText({ space, name: "notes", value: text, onRemote });
  useEffect(() => {
    if (!mine.current) return undefined;
    const id = setTimeout(() => {
      mine.current = false;
      say("notes", { text });
    }, 900);
    return () => clearTimeout(id);
  }, [text, say]);
  const save = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    link.download = `${room.name}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  return (
    <div className={styles.notes}>
      <textarea
        ref={area}
        dir="auto"
        value={text}
        maxLength={20000}
        readOnly={!ready}
        placeholder={t("together.notes.hint")}
        aria-label={t("together.tabs.notes")}
        onChange={(e) => {
          mine.current = true;
          setText(e.target.value);
        }}
      />
      <footer>
        <small>{t("together.notes.shared")}</small>
        <Button size="small" variant="text" icon="download" disabled={!text} onClick={save}>
          {t("together.notes.save")}
        </Button>
      </footer>
    </div>
  );
}

export function Progress({ value, color }) {
  if (!value?.total) return null;
  const pct = Math.round((value.done / value.total) * 100);
  return (
    <span className={styles.progress} style={{ "--c": color }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${pct}%` }} />
      <b dir="ltr">
        {value.done}/{value.total}
      </b>
    </span>
  );
}

export function PeoplePanel({ api, voice, own, follow, onFollow, onOpen, onKick, onInvite }) {
  const { t } = useI18n();
  const { members, room } = api;
  const here = members.filter((m) => m.here);
  const away = members.filter((m) => !m.here);
  const row = (m) => {
    const state = m.me ? own : m.state;
    const talking = m.tab && voice.talking.includes(m.tab);
    const title = state?.title;
    return (
      <li key={m.username} data-away={!m.here || undefined} style={{ "--c": m.color }}>
        <span className={styles.face} data-talking={talking || undefined}>
          <Avatar avatar={m.avatar} name={m.displayName} size={40} />
        </span>
        <div>
          <b dir="auto">
            {m.displayName}
            {m.me && <small>{t("together.people.you")}</small>}
            {m.owner && <Icon name="star" size={15} aria-label={t("together.people.owner")} />}
            {state?.hand && <Icon name="panTool" size={15} />}
          </b>
          <small>{m.here ? (state?.ws && state.ws !== "group" && state.ws !== m.username ? t("together.people.helping", { name: members.find((x) => x.username === state.ws)?.displayName ?? state.ws }) : title ? title : t(state?.ws === m.username ? "together.people.own" : "together.people.group")) : t("together.people.away")}</small>
          <Progress value={state?.mine} color={m.color} />
        </div>
        {state?.voice && <Icon name={state.muted ? "micOff" : "mic"} size={18} />}
        {!m.me && m.here && (
          <button type="button" data-on={follow === m.username || undefined} aria-pressed={follow === m.username} aria-label={t("together.people.follow", { name: m.displayName })} title={t("together.people.follow", { name: m.displayName })} onClick={() => onFollow(follow === m.username ? null : m.username)}>
            <Icon name="visibility" size={19} />
          </button>
        )}
        {!m.me && (
          <MoreMenu
            label={m.displayName}
            items={[
              { icon: "openNew", label: t("together.people.open"), onSelect: () => onOpen(m.username) },
              { icon: "person", label: t("messages.viewProfile"), onSelect: () => window.open(`/u/${m.username}`, "_blank") },
              room.owner && { icon: "personRemove", label: t("together.people.kick"), danger: true, onSelect: () => onKick(m) },
            ].filter(Boolean)}
          />
        )}
      </li>
    );
  };
  return (
    <div className={styles.panelBody}>
      <Button icon="personAdd" onClick={onInvite}>
        {t("together.invite.button")}
      </Button>
      <ul className={styles.people}>{here.map(row)}</ul>
      {away.length > 0 && (
        <>
          <small className={styles.sub}>{t("together.people.notHere")}</small>
          <ul className={styles.people}>{away.map(row)}</ul>
        </>
      )}
    </div>
  );
}
