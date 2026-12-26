import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const DATA_DIR = path.join(process.cwd(), "data");

const locks = (globalThis.__sokiLocks ??= new Map());
const BUSY = ["EPERM", "EACCES", "EBUSY"];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

async function readRaw(name) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const text = await fs.readFile(filePath(name), "utf8");
      const parsed = JSON.parse(text || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      if (err.code === "ENOENT") return [];
      if (attempt >= 10 || !BUSY.includes(err.code)) throw err;
      await wait(10 * (attempt + 1));
    }
  }
}

async function writeRaw(name, rows) {
  const target = filePath(name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  const tmp = `${target}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(rows, null, 2), "utf8");
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await fs.rename(tmp, target);
    } catch (err) {
      if (attempt >= 14 || !BUSY.includes(err.code)) {
        await fs.rm(tmp, { force: true }).catch(() => {});
        throw err;
      }
      await wait(20 * (attempt + 1));
    }
  }
}

export async function readAll(name) {
  await (locks.get(name) ?? Promise.resolve());
  return readRaw(name);
}

export function mutate(name, fn) {
  const prev = locks.get(name) ?? Promise.resolve();
  const next = prev.then(async () => {
    const rows = await readRaw(name);
    const { rows: updated, result } = await fn(rows);
    if (updated) await writeRaw(name, updated);
    return result;
  });
  locks.set(name, next.catch(() => {}));
  return next;
}
