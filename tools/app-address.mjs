import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fromFile(name) {
  const file = path.join(root, name);
  if (!existsSync(file)) return {};
  const found = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const [, key, value] = /^\s*(SOKI_SITE_URL|SITE_URL)\s*=\s*["']?([^"'#\s]*)/.exec(line) ?? [];
    if (value) found[key] = value;
  }
  return found;
}

export function siteAddress() {
  const env = { ...fromFile(".env"), ...fromFile(".env.local") };
  for (const key of ["SOKI_SITE_URL", "SITE_URL"]) if (process.env[key]) env[key] = process.env[key];
  const text = env.SOKI_SITE_URL || env.SITE_URL;
  if (!text) throw new Error("Write the address of the website in .env.local first, for example: SOKI_SITE_URL=https://soki.example.com");
  const url = new URL(text.includes("://") ? text : `https://${text}`);
  return url.origin;
}

export function noteAddress(folder, name, url) {
  const file = path.join(folder, "apps.json");
  let apps = {};
  try {
    apps = JSON.parse(readFileSync(file, "utf8"));
  } catch {}
  apps[name] = url.replace(/\/+$/, "");
  writeFileSync(file, `${JSON.stringify(apps, null, 2)}\n`);
}
