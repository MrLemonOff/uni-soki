"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, getJSON, patchJSON, postJSON, putJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import { ctx } from "../../components/ContextMenu";
import MoreMenu from "../../components/MoreMenu";
import TextField from "../../components/TextField";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./Boards.module.css";

const OLD_KEY = "soki_whiteboard";

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => resolve(null);
    r.readAsDataURL(blob);
  });
}

async function makeCover(board) {
  const res = await getJSON(`/api/boards/${board.id}`);
  if (!res.ok) return null;
  const live = (res.scene?.elements ?? []).filter((el) => !el.isDeleted);
  if (!live.length) return null;
  const used = new Set(live.map((el) => el.fileId).filter(Boolean));
  const files = Object.fromEntries(Object.entries(res.scene.files ?? {}).filter(([id]) => used.has(id)));
  window.EXCALIDRAW_ASSET_PATH = "/excalidraw/";
  const { exportToBlob } = await import("@excalidraw/excalidraw");
  const dark = board.theme === "dark";
  const blob = await exportToBlob({
    elements: live,
    files,
    appState: { exportBackground: true, viewBackgroundColor: res.scene.background ?? "#ffffff", exportWithDarkMode: dark },
    maxWidthOrHeight: 480,
    mimeType: "image/png",
  });
  return blobToDataUrl(blob);
}

export default function BoardsScreen({ boards: initialBoards, shared = [] }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [boards, setBoards] = useState(initialBoards);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    let raw = null;
    try {
      raw = localStorage.getItem(OLD_KEY);
      localStorage.removeItem(OLD_KEY);
    } catch {}
    let saved = null;
    try {
      saved = JSON.parse(raw || "null");
    } catch {}
    if (!saved?.elements?.length) return;
    postJSON("/api/boards", { name: t("whiteboard.importedName"), theme: "light", elements: saved.elements, files: saved.files ?? {} }).then((res) => {
      if (res.ok) return setBoards((list) => [res.board, ...list]);
      try {
        localStorage.setItem(OLD_KEY, raw);
      } catch {}
    });
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      for (const board of initialBoards.filter((b) => !b.hasPreview)) {
        if (!live) return;
        let preview = null;
        try {
          preview = await makeCover(board);
        } catch {}
        if (!preview || !live) continue;
        const res = await putJSON(`/api/boards/${board.id}/preview`, { preview });
        if (res.ok && live) setBoards((list) => list.map((b) => (b.id === board.id ? { ...b, hasPreview: true } : b)));
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const edited = (iso) => t("whiteboard.edited", { date: formatDate(iso, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) });

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header className={styles.head} variants={riseItem}>
        <div>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("nav.whiteboard")}
          </h1>
          <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
            {t("whiteboard.subtitle")}
          </p>
        </div>
        {boards.length > 0 && (
          <Button icon="add" onClick={() => setCreating(true)}>
            {t("whiteboard.new")}
          </Button>
        )}
      </motion.header>

      {shared.length > 0 && (
        <motion.section variants={riseItem}>
          <h2 className="title-medium" style={{ margin: "0 0 10px" }}>
            {t("whiteboard.invite.sharedWithYou")}
          </h2>
          <ul className={styles.grid}>
            {shared.map((b) => (
              <li key={b.id} className={styles.item}>
                <article className={styles.card}>
                  <button type="button" className={styles.open} onClick={() => router.push(`/whiteboard/${b.id}`)} aria-label={t("whiteboard.openBoard", { name: b.name })}>
                    <span className={styles.thumb} data-theme={b.theme}>
                      {b.hasPreview ? <img src={`/api/boards/${b.id}/preview?v=${encodeURIComponent(b.updatedAt)}`} alt="" /> : <Icon name="whiteboard" size={36} />}
                    </span>
                  </button>
                  <div className={styles.info}>
                    <div className={styles.text}>
                      <span className={`title-small ${styles.name}`}>{b.name}</span>
                      <span className="body-small muted">{t("whiteboard.invite.by", { name: b.ownerName })}</span>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      {boards.length === 0 ? (
        <motion.section className={styles.empty} variants={riseItem}>
          <SokiMascot variant="full" className={styles.emptyMascot} />
          <p className="title-large" style={{ margin: 0 }}>
            {t("whiteboard.emptyTitle")}
          </p>
          <p className="body-medium muted" style={{ margin: 0, maxWidth: 380 }}>
            {t("whiteboard.emptyBody")}
          </p>
          <Button icon="add" onClick={() => setCreating(true)} style={{ marginTop: 8 }}>
            {t("whiteboard.new")}
          </Button>
        </motion.section>
      ) : (
        <motion.ul className={styles.grid} variants={riseItem}>
          <AnimatePresence initial={false}>
            {boards.map((b) => (
              <motion.li
                key={b.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={spring.ios}
                className={styles.item}
              >
                <article
                  className={styles.card}
                  {...ctx([
                    { icon: "openNew", label: t("ctx.open"), onSelect: () => router.push(`/whiteboard/${b.id}`) },
                    { icon: "edit", label: t("whiteboard.rename"), onSelect: () => setRenaming(b) },
                    "-",
                    { icon: "delete", label: t("whiteboard.delete"), danger: true, onSelect: () => setDeleting(b) },
                  ])}
                >
                  <button type="button" className={styles.open} onClick={() => router.push(`/whiteboard/${b.id}`)} aria-label={t("whiteboard.openBoard", { name: b.name })}>
                    <span className={styles.thumb} data-theme={b.theme}>
                      {b.hasPreview ? (
                        <img src={`/api/boards/${b.id}/preview?v=${encodeURIComponent(b.updatedAt)}`} alt="" />
                      ) : (
                        <Icon name="whiteboard" size={36} />
                      )}
                    </span>
                  </button>
                  <div className={styles.info}>
                    <div className={styles.text}>
                      <span className={`title-small ${styles.name}`}>{b.name}</span>
                      <span className="body-small muted" suppressHydrationWarning>{edited(b.updatedAt)}</span>
                    </div>
                    <MoreMenu
                      label={t("whiteboard.options")}
                      items={[
                        { icon: "edit", label: t("whiteboard.rename"), onSelect: () => setRenaming(b) },
                        { icon: "delete", label: t("whiteboard.delete"), danger: true, onSelect: () => setDeleting(b) },
                      ]}
                    />
                  </div>
                </article>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <NewBoardDialog
        open={creating}
        count={boards.length}
        onClose={() => setCreating(false)}
        onCreated={(board) => router.push(`/whiteboard/${board.id}`)}
      />

      <RenameDialog
        board={renaming}
        onClose={() => setRenaming(null)}
        onSaved={(board) => {
          setBoards((list) => list.map((x) => (x.id === board.id ? board : x)));
          setRenaming(null);
        }}
      />

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        icon="delete"
        title={t("whiteboard.deleteTitle")}
        actions={
          <>
            <Button type="button" variant="text" onClick={() => setDeleting(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              size="small"
              variant="danger"
              onClick={async () => {
                const b = deleting;
                const res = await deleteJSON(`/api/boards/${b.id}`);
                setDeleting(null);
                if (res.ok) {
                  setBoards((list) => list.filter((x) => x.id !== b.id));
                  toast(t("whiteboard.deleted"));
                }
              }}
            >
              {t("whiteboard.delete")}
            </Button>
          </>
        }
      >
        <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
          {t("whiteboard.deleteBody", { name: deleting?.name ?? "" })}
        </p>
      </Dialog>
    </motion.div>
  );
}

function NewBoardDialog({ open, count, onClose, onCreated }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("light");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [lastOpen, setLastOpen] = useState(false);

  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setName(t("whiteboard.defaultName", { n: count + 1 }));
      setTheme("light");
      setError(null);
      setBusy(false);
    }
  }

  async function create(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await postJSON("/api/boards", { name: name.trim() || t("whiteboard.defaultName", { n: count + 1 }), theme });
    if (!res.ok) {
      setBusy(false);
      return setError(res.errors?.board === "limit" ? t("whiteboard.limit") : t("errors.unknown"));
    }
    onCreated(res.board);
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon="whiteboard"
      title={t("whiteboard.newTitle")}
      wide
      actions={
        <>
          <Button type="button" variant="text" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="new-board" size="small" loading={busy}>
            {t("whiteboard.create")}
          </Button>
        </>
      }
    >
      <form id="new-board" className={styles.form} onSubmit={create} noValidate>
        <TextField label={t("whiteboard.nameLabel")} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
        <div className={styles.field}>
          <span className="label-large">{t("whiteboard.mode")}</span>
          <div className={styles.modes} role="radiogroup" aria-label={t("whiteboard.mode")}>
            {["light", "dark"].map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={theme === m}
                className={styles.mode}
                data-selected={theme === m || undefined}
                onClick={() => setTheme(m)}
              >
                <span className={styles.modePreview} data-theme={m} aria-hidden="true">
                  <svg viewBox="0 0 120 70">
                    <path d="M14 46 C 26 22, 38 22, 48 40 S 70 58, 82 30" />
                    <rect x="74" y="12" width="30" height="20" rx="4" />
                    <circle cx="28" cy="18" r="7" />
                  </svg>
                </span>
                <span className={styles.modeLabel}>
                  <span className={styles.radio} aria-hidden="true" />
                  {m === "dark" ? t("whiteboard.modeDark") : t("whiteboard.modeLight")}
                </span>
              </button>
            ))}
          </div>
        </div>
        {error && <p className={styles.error}>{error}</p>}
      </form>
    </Dialog>
  );
}

function RenameDialog({ board, onClose, onSaved }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastId, setLastId] = useState(null);

  if ((board?.id ?? null) !== lastId) {
    setLastId(board?.id ?? null);
    if (board) setName(board.name);
  }

  async function save(e) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const res = await patchJSON(`/api/boards/${board.id}`, { name });
    setBusy(false);
    if (res.ok) onSaved(res.board);
  }

  return (
    <Dialog
      open={Boolean(board)}
      onClose={onClose}
      icon="edit"
      title={t("whiteboard.rename")}
      actions={
        <>
          <Button type="button" variant="text" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="rename-board" size="small" loading={busy} disabled={!name.trim()}>
            {t("common.save")}
          </Button>
        </>
      }
    >
      <form id="rename-board" onSubmit={save} noValidate>
        <TextField label={t("whiteboard.nameLabel")} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
      </form>
    </Dialog>
  );
}
