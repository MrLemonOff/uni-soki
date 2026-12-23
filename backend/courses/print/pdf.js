import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

export const chromePath = () => CANDIDATES.find((p) => fs.existsSync(p)) ?? null;

export const publicBase = () => pathToFileURL(path.join(process.env.SOKI_ROOT || process.cwd(), "public")).href;

const LIMIT = 2;
let running = 0;
const waiting = [];

function acquire() {
  if (running < LIMIT) {
    running += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => waiting.push(resolve));
}

function release() {
  const next = waiting.shift();
  if (next) next();
  else running -= 1;
}

export async function htmlToPdf(html) {
  const chrome = chromePath();
  if (!chrome) throw new Error("chrome_missing");
  await acquire();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "soki-pdf-"));
  try {
    const page = path.join(dir, "page.html");
    const out = path.join(dir, "out.pdf");
    fs.writeFileSync(page, html);
    await new Promise((resolve, reject) => {
      const child = spawn(
        chrome,
        ["--headless=new", "--disable-gpu", "--no-sandbox", "--allow-file-access-from-files", "--no-pdf-header-footer", `--user-data-dir=${path.join(dir, "profile")}`, `--print-to-pdf=${out}`, "--virtual-time-budget=20000", pathToFileURL(page).href],
        { stdio: "ignore", windowsHide: true },
      );
      const timer = setTimeout(() => child.kill(), 60000);
      child.on("error", (e) => (clearTimeout(timer), reject(e)));
      child.on("close", () => (clearTimeout(timer), resolve()));
    });
    if (!fs.existsSync(out)) throw new Error("pdf_failed");
    return fs.readFileSync(out);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    release();
  }
}
