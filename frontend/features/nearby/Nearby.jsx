"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import Switch from "../../components/Switch";
import useNear from "./useNear";
import { clearChat, openChat, sendMessage, setNearby } from "./session";
import NearbyQuiz from "./NearbyQuiz";
import styles from "./Nearby.module.css";

async function shrink(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.8, 0.6, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length < 1_200_000) return url;
  }
  return null;
}

function Chat({ uid, near, onBack }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const end = useRef(null);
  const chat = near.chats[uid];
  const peer = near.peers.find((p) => p.uid === uid);
  const person = peer ?? chat;
  const messages = chat?.messages ?? [];

  useEffect(() => {
    openChat(uid);
    return () => openChat(null);
  }, [uid]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  if (!person) return null;
  const submit = (e) => {
    e.preventDefault();
    sendMessage(uid, { text });
    setText("");
  };
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const image = file && (await shrink(file).catch(() => null));
    if (image) sendMessage(uid, { image });
  };

  return (
    <div className={styles.chat}>
      <div className={styles.bar}>
        <Button variant="text" icon="arrowBack" onClick={onBack}>
          {t("nearby.back")}
        </Button>
        <span className={styles.face} data-near={peer ? true : undefined}>
          <Avatar avatar={person.avatar} name={person.name} size={40} alt="" />
        </span>
        <span className={styles.who}>
          <span className="title-medium" dir="auto">
            {person.name}
          </span>
          <span className="body-small muted">{peer ? t("nearby.here") : t("nearby.away")}</span>
        </span>
      </div>
      <div className={styles.messages}>
        {messages.map((m) => (
          <div key={`${m.mine}${m.id}`} className={styles.bubble} data-mine={m.mine || undefined}>
            {m.image && <img src={m.image} alt="" />}
            {m.text && <span dir="auto">{m.text}</span>}
            {m.mine && !m.sent && <span className="body-small">{t("nearby.waiting")}</span>}
          </div>
        ))}
        <span ref={end} />
      </div>
      <form className={styles.composer} onSubmit={submit}>
        <label className={styles.attach} aria-label={t("nearby.photo")}>
          <Icon name="image" />
          <input type="file" accept="image/*" onChange={pick} />
        </label>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("nearby.write")} aria-label={t("nearby.write")} maxLength={4000} dir="auto" />
        <Button type="submit" icon="send" disabled={!text.trim()}>
          {t("nearby.send")}
        </Button>
      </form>
      {messages.length > 0 && (
        <Button
          variant="text"
          icon="delete"
          onClick={() => {
            clearChat(uid);
            onBack();
          }}
        >
          {t("nearby.clear")}
        </Button>
      )}
    </div>
  );
}

export default function Nearby() {
  const { t } = useI18n();
  const near = useNear();
  const [uid, setUid] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const here = new Map(near.peers.map((p) => [p.uid, p]));
  const people = [...here.values(), ...Object.values(near.chats).filter((c) => !here.has(c.uid))];
  const links = near.net && [t(near.net.lan ? "nearby.lanOn" : "nearby.lanOff"), t(`nearby.bt.${near.net.bt}`)].join(" ");

  if (!mounted) return null;

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className="headline-medium">{t("nearby.title")}</h1>
        <p className="body-medium muted">{t("nearby.intro")}</p>
      </div>
      {!near.supported ? (
        <p className={styles.note}>
          <Icon name="devices" />
          <span>{t("nearby.appOnly")}</span>
        </p>
      ) : uid ? (
        <Chat uid={uid} near={near} onBack={() => setUid(null)} />
      ) : (
        <>
          <div className={styles.card}>
            <div className={styles.toggle}>
              <span className="title-medium">{t("nearby.enable")}</span>
              <Switch checked={near.enabled} onChange={setNearby} label={t("nearby.enable")} />
            </div>
            <p className="body-medium muted">{t("nearby.howto")}</p>
            {near.enabled && near.problem && <p className={styles.problem}>{t(`nearby.problem.${near.problem}`)}</p>}
            {near.enabled && links && <p className="body-small">{links}</p>}
          </div>
          {near.enabled && <NearbyQuiz near={near} />}
          <div className={styles.people}>
            {near.enabled && !people.length && <p className="body-medium muted">{t("nearby.nobody")}</p>}
            {people.map((p) => (
              <button key={p.uid} type="button" className={styles.person} onClick={() => setUid(p.uid)}>
                <span className={styles.face} data-near={here.has(p.uid) || undefined}>
                  <Avatar avatar={p.avatar} name={p.name} size={44} alt="" />
                </span>
                <span className={styles.who}>
                  <span className="title-small" dir="auto">
                    {p.name}
                  </span>
                  <span className="body-small muted">{here.has(p.uid) ? t("nearby.here") : t("nearby.away")}</span>
                </span>
                {near.unread[p.uid] > 0 && <span className={styles.unread}>{near.unread[p.uid]}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
