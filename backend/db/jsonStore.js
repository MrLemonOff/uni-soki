import { promises as fs } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

const locks = new Map();

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

async function readRaw(name) {
  try {
    const text = await fs.readFile(filePath(name), "utf8");
    const parsed = JSON.parse(text || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function writeRaw(name, rows) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = filePath(name);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(rows, null, 2), "utf8");
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await fs.rename(tmp, target);
    } catch (err) {
      if (attempt >= 8 || !["EPERM", "EACCES", "EBUSY"].includes(err.code)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)));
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
