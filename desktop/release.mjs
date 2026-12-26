import { execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noteAddress, siteAddress } from "../tools/app-address.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const target = process.env.CARGO_TARGET_DIR || path.resolve(here, "../../soki-desktop-target");
const out = path.resolve(here, "../public/downloads");

const env = { CARGO_BUILD_JOBS: "4", ...process.env, CARGO_TARGET_DIR: target };
const key = Object.keys(env).find((name) => name.toUpperCase() === "PATH") || "PATH";
const extra = [path.join(os.homedir(), "winlibs", "mingw64", "bin"), path.join(os.homedir(), ".cargo", "bin")].filter(existsSync);
env[key] = [...extra, env[key]].join(path.delimiter);

const url = siteAddress();
env.SOKI_SITE_URL = url;

execSync("npx tauri build", { cwd: here, stdio: "inherit", env });

const bundle = path.join(target, "release/bundle/nsis");
const installer = readdirSync(bundle)
  .filter((name) => name.endsWith(".exe"))
  .map((name) => path.join(bundle, name))
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];

mkdirSync(out, { recursive: true });
copyFileSync(installer, path.join(out, "Soki-Setup.exe"));
noteAddress(out, "Soki-Setup.exe", url);
console.log(`public/downloads/Soki-Setup.exe (${(statSync(installer).size / 1048576).toFixed(1)} MB)`);
