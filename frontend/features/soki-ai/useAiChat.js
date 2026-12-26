"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON, postJSON } from "../../lib/api";
import { readNdjson } from "./aiUtils";

export function useAiChat({ model, at, onOpen }) {
  const { t } = useI18n();
  const toast = useToast();
  const [status, setStatus] = useState(null);
  const [conv, setConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [stream, setStream] = useState(null);
  const [failure, setFailure] = useState(null);
  const abort = useRef(null);
  const place = useRef(at);
  place.current = at;
  const open = useRef(onOpen);
  open.current = onOpen;

  const refresh = useCallback(async () => {
    const res = await getJSON("/api/ai/status");
    if (res.ok) setStatus(res);
    return res.ok ? res : null;
  }, []);

  useEffect(() => () => abort.current?.abort(), []);

  const run = async (id, path, body, temp) => {
    const ctrl = new AbortController();
    abort.current = ctrl;
    let text = "";
    let ended = false;
    let frame = 0;
    setFailure(null);
    setStream({ text: "" });
    const add = (m) => m && setMessages((list) => [...list, m]);
    const partial = (stop) => (text.trim() ? add({ id: `local-${Date.now()}`, role: "assistant", text, stop }) : setFailure(stop === "stopped" ? "aborted" : "network"));
    try {
      const res = await fetch(`/api/ai/conversations/${id}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, model, at: place.current }), signal: ctrl.signal });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        return data.message ?? "failed";
      }
      await readNdjson(res, (ev) => {
        if (ev.conversation) setConv(ev.conversation);
        if (ev.t === "start" && ev.message && temp) setMessages((list) => list.map((m) => (m.id === temp ? ev.message : m)));
        else if (ev.t === "delta") {
          text += ev.text;
          frame ||= requestAnimationFrame(() => {
            frame = 0;
            setStream((s) => (s ? { text } : s));
          });
        } else if (ev.t === "done") {
          ended = true;
          add(ev.message);
          const m = /\[\[open:courses:([a-z0-9-]+):([a-z0-9-]+)/.exec(ev.message?.text ?? "");
          if (m) open.current?.(`/courses/${m[1]}/${m[2]}`);
        } else if (ev.t === "error") {
          ended = true;
          if (ev.message) add(ev.message);
          else setFailure(ev.code);
        }
      });
      if (!ended) partial(ctrl.signal.aborted ? "stopped" : "error");
    } catch {
      partial(ctrl.signal.aborted ? "stopped" : "error");
    } finally {
      cancelAnimationFrame(frame);
      abort.current = null;
      setStream(null);
      refresh();
    }
    return null;
  };

  const complain = (code) => {
    const known = { no_key: "sokiAi.errors.noKey", busy_user: "sokiAi.errors.busyUser", daily_limit: "sokiAi.errors.dailyLimitShort", too_many: "sokiAi.toasts.tooMany" };
    toast(t(known[code] ?? "sokiAi.toasts.failed"), { icon: "error" });
  };

  const send = async (text) => {
    if (stream) return false;
    let id = conv?.id;
    if (!id) {
      const res = await postJSON("/api/ai/conversations", place.current ? { lessonRef: place.current } : {});
      if (!res.ok) {
        complain(res.message);
        return false;
      }
      setConv(res.conversation);
      id = res.conversation.id;
    }
    const temp = `tmp-${Date.now()}`;
    setMessages((list) => [...list, { id: temp, role: "user", text }]);
    const code = await run(id, "messages", { text }, temp);
    if (!code) return true;
    setMessages((list) => list.filter((m) => m.id !== temp));
    complain(code);
    return false;
  };

  const again = async () => {
    if (stream || !conv) return;
    const last = messages.at(-1);
    const removed = last?.role === "assistant" ? last : null;
    if (removed) setMessages((list) => list.slice(0, -1));
    const code = await run(conv.id, "regenerate", {});
    if (!code) return;
    if (removed) setMessages((list) => [...list, removed]);
    complain(code);
  };

  const reset = () => {
    abort.current?.abort();
    setConv(null);
    setMessages([]);
    setFailure(null);
  };

  const load = async (id) => {
    const res = await getJSON(`/api/ai/conversations/${id}`);
    if (!res.ok) return;
    setConv(res.conversation);
    setMessages(res.messages);
  };

  return { status, refresh, conv, messages, stream, failure, send, again, reset, load, stop: () => abort.current?.abort() };
}
