"use client";

import { useEffect, useState } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import Switch from "../../components/Switch";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { deleteJSON, patchJSON, postJSON } from "../../lib/api";
import SendTo from "../embeds/SendTo";
import styles from "./Together.module.css";

export const roomError = (t, res) => {
  const key = res.errors?.room;
  const text = key && t(`together.errors.${key}`);
  return !text || text === `together.errors.${key}` ? t("together.errors.network") : text;
};

export function InviteDialog({ open, onClose, room }) {
  const { t } = useI18n();
  const toast = useToast();
  const invite = async (username) => {
    const res = await postJSON(`/api/together/${room.id}/invite`, { username });
    if (!res.ok) toast(roomError(t, res), { icon: "error" });
    return res.ok;
  };
  return <SendTo open={open} onClose={onClose} url={`/together/join/${room.code}`} title={t("together.invite.title", { code: room.code })} onSend={invite} preview={false} />;
}

export function SettingsDialog({ open, onClose, room, onEnded }) {
  const { t } = useI18n();
  const toast = useToast();
  const [name, setName] = useState(room.name);
  useEffect(() => {
    if (open) setName(room.name);
  }, [open, room.name]);
  const save = async (body) => {
    const res = await patchJSON(`/api/together/${room.id}`, body);
    if (!res.ok) toast(roomError(t, res), { icon: "error" });
    return res.ok;
  };
  const end = async () => {
    const res = await deleteJSON(`/api/together/${room.id}`, { end: true });
    if (res.ok) onEnded();
    else toast(roomError(t, res), { icon: "error" });
  };
  const rows = [
    { key: "open", on: room.open, body: (v) => ({ open: v }) },
    { key: "lead", on: room.lead === "all", body: (v) => ({ lead: v ? "all" : "owner" }) },
    { key: "ptt", on: room.talk === "ptt", body: (v) => ({ talk: v ? "ptt" : "open" }) },
  ];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon="tune"
      title={t("together.settings.title")}
      actions={
        <>
          <Button variant="danger" onClick={end}>
            {t("together.settings.end")}
          </Button>
          <Button onClick={onClose}>{t("common.close")}</Button>
        </>
      }
    >
      <form
        className={styles.rename}
        onSubmit={(e) => {
          e.preventDefault();
          save({ name });
        }}
      >
        <input dir="auto" value={name} maxLength={40} aria-label={t("together.create.name")} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" size="small" disabled={!name.trim() || name === room.name}>
          {t("together.settings.save")}
        </Button>
      </form>
      <ul className={styles.switches}>
        {rows.map((r) => (
          <li key={r.key}>
            <div>
              <b>{t(`together.settings.${r.key}`)}</b>
              <small>{t(`together.settings.${r.key}Sub`)}</small>
            </div>
            <Switch checked={r.on} onChange={(v) => save(r.body(v))} label={t(`together.settings.${r.key}`)} />
          </li>
        ))}
      </ul>
      <Button variant="tonal" size="small" icon="restart" onClick={() => save({ newCode: true })}>
        {t("together.settings.newCode")}
      </Button>
    </Dialog>
  );
}

export function TimerDialog({ open, onClose, api }) {
  const { t } = useI18n();
  const { room, say } = api;
  const run = (kind, minutes) => {
    say("timer", { op: "start", kind, minutes });
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} icon="timer" title={t("together.timer.title")} actions={<Button onClick={onClose}>{t("common.close")}</Button>}>
      <p className={styles.hint}>{t("together.timer.lead")}</p>
      {["focus", "break"].map((kind) => (
        <div key={kind} className={styles.minutes}>
          <b>{t(`together.timer.${kind}`)}</b>
          {(kind === "focus" ? [25, 45, 60, 90] : [5, 10, 15]).map((n) => (
            <button key={n} type="button" data-kind={kind} onClick={() => run(kind, n)}>
              {t("exams.minutes", { n })}
            </button>
          ))}
        </div>
      ))}
      {room.timer && (
        <Button variant="tonal" icon="stop" onClick={() => { say("timer", { op: "stop" }); onClose(); }}>
          {t("together.timer.stop")}
        </Button>
      )}
    </Dialog>
  );
}

export function RoomTimer({ api, onOpen }) {
  const { t } = useI18n();
  const toast = useToast();
  const { room, now, say } = api;
  const timer = room.timer;
  const [, tick] = useState(0);
  const left = !timer ? 0 : timer.endsAt ? Math.max(0, timer.endsAt - now()) : timer.left;
  const over = timer && timer.endsAt && left <= 0;
  useEffect(() => {
    if (!timer?.endsAt || over) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(id);
  }, [timer?.endsAt, over]);
  useEffect(() => {
    if (over && now() - timer.endsAt < 4000) toast(t(`together.timer.${timer.kind}Over`), { icon: "notifications" });
  }, [over]);
  if (!timer || over)
    return (
      <button type="button" className={styles.headBtn} onClick={onOpen} aria-label={t("together.timer.title")} title={t("together.timer.title")}>
        <Icon name="timer" size={21} />
      </button>
    );
  const secs = Math.ceil(left / 1000);
  return (
    <span className={styles.timer} data-kind={timer.kind} style={{ "--p": left / timer.total }}>
      <button type="button" onClick={onOpen} title={t(`together.timer.${timer.kind}`)} dir="ltr">
        {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
      </button>
      <button type="button" onClick={() => say("timer", { op: timer.endsAt ? "pause" : "resume" })} aria-label={t(timer.endsAt ? "exams.page.pause" : "exams.page.start")}>
        <Icon name={timer.endsAt ? "pause" : "play"} size={18} />
      </button>
    </span>
  );
}
