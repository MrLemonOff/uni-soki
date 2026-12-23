import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const server = join(root, "packages", "socket", "dist", "index.cjs");
const web = join(root, "packages", "web", "dist");
const config = join(root, "..", "data", "razzia");

if (!existsSync(server) || !existsSync(join(web, "index.html"))) {
  console.error("[Arena] Not built yet. Run: npm run arena:build");
  process.exit(1);
}

mkdirSync(config, { recursive: true });

const child = spawn(process.execPath, [server], {
  stdio: "inherit",
  env: {
    ...process.env,
    CONFIG_PATH: config,
    WEB_DIST: web,
    OFFICIAL_DIR: join(root, "official"),
    SOCKET_PORT: process.env.SOCKET_PORT || "3301",
    SOKI_URL: process.env.SOKI_URL || "http://127.0.0.1:3300",
  },
});

child.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
