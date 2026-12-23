"use client";

import { useEffect, useState } from "react";
import MessagesLayout from "../messages/MessagesLayout";
import MessagesHome from "../messages/MessagesHome";
import Thread from "../messages/Thread";
import * as local from "../messages/local";
import styles from "./Offline.module.css";

export default function LocalMessages({ id }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      const list = await local.fillPreviews(await local.readList());
      const saved = id ? await local.readThread(id) : null;
      if (!saved?.conversation) return { list, thread: null };
      const page = await local.listMessages(id);
      return { list, thread: { conversation: saved.conversation, people: saved.people, messages: page.messages, more: page.more, rev: saved.cursor } };
    };
    load().then(setData, () => setData({ list: [], thread: null }));
  }, [id]);

  if (!data) return null;
  return (
    <div className={styles.tool}>
      <MessagesLayout initial={data.list} active={data.thread ? id : null}>
        {data.thread ? <Thread key={id} initial={data.thread} /> : <MessagesHome />}
      </MessagesLayout>
    </div>
  );
}
