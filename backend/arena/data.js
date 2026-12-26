import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { plain } from "./plain.js";

const DIR = process.env.ARENA_DATA || path.join(process.cwd(), "data", "razzia");
const owner = (userId) => `soki-${userId}`;
const prefix = (userId) => `${createHash("sha256").update(owner(userId)).digest("hex").slice(0, 16)}-`;

async function readFolder(sub) {
  const dir = path.join(DIR, sub);
  let names = [];
  try {
    names = await fs.readdir(dir);
  } catch {
    return [];
  }
  const rows = [];
  for (const name of names) {
    if (!name.endsWith(".json")) continue;
    try {
      rows.push({ file: path.join(dir, name), data: JSON.parse(await fs.readFile(path.join(dir, name), "utf8")) });
    } catch {}
  }
  return rows;
}

async function mediaFiles(userId) {
  const dir = path.join(DIR, "media");
  try {
    return (await fs.readdir(dir)).filter((n) => n.startsWith(prefix(userId))).map((n) => path.join(dir, n));
  } catch {
    return [];
  }
}

const BANS = path.join(DIR, "bans.json");

async function readBans() {
  try {
    const data = JSON.parse(await fs.readFile(BANS, "utf8"));
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

const mine = (userId) => ({ data }) => data?.ownerId === owner(userId);

export async function deleteUserArena(userId) {
  const files = [
    ...(await readFolder("quizz")).filter(mine(userId)).map((r) => r.file),
    ...(await readFolder("results")).filter(mine(userId)).map((r) => r.file),
    ...(await mediaFiles(userId)),
  ];
  await Promise.all(files.map((f) => fs.unlink(f).catch(() => {})));
  const bans = await readBans();
  const self = owner(userId);
  let changed = false;
  if (bans[self]) {
    delete bans[self];
    changed = true;
  }
  for (const host of Object.keys(bans)) {
    const kept = bans[host].filter((b) => b.clientId !== self);
    if (kept.length !== bans[host].length) {
      changed = true;
      if (kept.length) bans[host] = kept;
      else delete bans[host];
    }
  }
  if (changed) await fs.writeFile(BANS, JSON.stringify(bans, null, 2)).catch(() => {});
}

export async function exportUserArena(userId) {
  const bans = await readBans();
  const strip = ({ data }) => {
    const { ownerId, ...rest } = data;
    return rest;
  };
  return {
    quizzes: (await readFolder("quizz")).filter(mine(userId)).map(strip),
    hostedGames: (await readFolder("results")).filter(mine(userId)).map(strip),
    uploadedFiles: (await mediaFiles(userId)).map((f) => path.basename(f)),
    bannedPlayers: (bans[owner(userId)] ?? []).map(({ name, at }) => ({ name, at })),
  };
}

const DISCOVER_ID = "d-";
const MAX_OWNED_QUIZZES = 30;

function toArenaQuestion(q) {
  let choices = q.choices.slice();
  let answer = q.answer;
  if (choices.length > 4) {
    const correct = choices[answer];
    const others = choices.filter((_, i) => i !== answer).slice(0, 3);
    answer = Math.min(answer, 3);
    others.splice(answer, 0, correct);
    choices = others;
  }
  const out = { type: "single", question: q.q, answers: choices, solutions: [answer], cooldown: 5, time: 20 };
  if (q.explain) out.note = q.explain;
  return out;
}

export async function syncDiscoverQuizzes(userId, wanted) {
  const dir = path.join(DIR, "quizz");
  await fs.mkdir(dir, { recursive: true });
  const stamp = `${prefix(userId)}${DISCOVER_ID}`;
  const want = new Map(wanted.map((w) => [`${stamp}${w.itemId}`, w]));
  const rows = await readFolder("quizz");
  const have = new Set();
  let owned = rows.filter(mine(userId)).length;
  for (const { file, data } of rows) {
    if (data?.ownerId !== owner(userId) || typeof data?.id !== "string" || !data.id.startsWith(stamp)) continue;
    if (want.has(data.id)) {
      have.add(data.id);
      const cover = want.get(data.id).cover ?? undefined;
      if (data.cover !== cover) await fs.writeFile(file, JSON.stringify({ ...data, cover }, null, 2));
    } else {
      await fs.unlink(file).catch(() => {});
      owned -= 1;
    }
  }
  for (const [id, w] of want) {
    if (have.has(id) || owned >= MAX_OWNED_QUIZZES) continue;
    const questions = w.questions.map(toArenaQuestion);
    if (!questions.length) continue;
    const body = { id, ownerId: owner(userId), gameMode: "quiz", subject: w.title, cover: w.cover ?? undefined, questions };
    await fs.writeFile(path.join(dir, `${id}.json`), JSON.stringify(body, null, 2));
    owned += 1;
  }
}

export async function addArenaQuiz(userId, itemId, title, list) {
  const questions = list
    .map((q) => ({ q: plain(q.q), choices: q.choices.map(plain), answer: q.answer, explain: plain(q.why ?? "") || undefined }))
    .filter((q) => q.q && q.choices.every(Boolean) && new Set(q.choices).size === q.choices.length)
    .map(toArenaQuestion);
  if (questions.length < 5) return 0;
  const dir = path.join(DIR, "quizz");
  await fs.mkdir(dir, { recursive: true });
  const id = `${prefix(userId)}q-${itemId}`;
  await fs.writeFile(path.join(dir, `${id}.json`), JSON.stringify({ id, ownerId: owner(userId), gameMode: "quiz", subject: title, questions }, null, 2));
  return questions.length;
}
