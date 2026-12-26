import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { noteAddress, siteAddress } from "../tools/app-address.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const home = os.homedir();
const sdk = process.env.ANDROID_HOME || path.join(home, "android-sdk");
const jdk = process.env.SOKI_JDK || path.join(home, "android-jdk");
const work = path.join(os.tmpdir(), "soki-android-build");
const out = path.resolve(here, "../public/downloads");
const url = siteAddress();
const windows = process.platform === "win32";

function newest(dir) {
  if (!existsSync(dir)) return null;
  const names = readdirSync(dir).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return names.length ? path.join(dir, names[names.length - 1]) : null;
}

const tools = newest(path.join(sdk, "build-tools"));
const platform = newest(path.join(sdk, "platforms"));
const java = path.join(jdk, "bin", windows ? "java.exe" : "java");
if (!tools || !platform || !existsSync(java)) {
  console.error(`Android build tools not found.\nSDK: ${sdk} (needs build-tools and platforms)\nJDK: ${jdk} (JDK 17 or newer)`);
  process.exit(1);
}

const androidJar = path.join(platform, "android.jar");
const jdkTool = (name) => path.join(jdk, "bin", windows ? `${name}.exe` : name);
const sdkTool = (name) => path.join(tools, windows ? `${name}.exe` : name);
const run = (file, args) => execFileSync(file, args, { cwd: work, stdio: "inherit" });

function files(dir, ext) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? files(full, ext) : full.endsWith(ext) ? [full] : [];
  });
}

rmSync(work, { recursive: true, force: true });
for (const dir of ["gen", "classes", "dex"]) mkdirSync(path.join(work, dir), { recursive: true });
cpSync(path.join(here, "res"), path.join(work, "res"), { recursive: true });
cpSync(path.join(here, "src"), path.join(work, "src"), { recursive: true });
cpSync(path.join(here, "AndroidManifest.xml"), path.join(work, "AndroidManifest.xml"));
const escaped = url.replace(/&/g, "&amp;").replace(/</g, "&lt;");
writeFileSync(path.join(work, "res/values/server.xml"), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="server_url" translatable="false">${escaped}</string>\n</resources>\n`);

run(sdkTool("aapt2"), ["compile", "--dir", "res", "-o", "res.zip"]);
run(sdkTool("aapt2"), ["link", "-o", "unaligned.apk", "-I", androidJar, "--manifest", "AndroidManifest.xml", "--rename-manifest-package", "ma.soki.uni", "--java", "gen", "res.zip"]);
const sources = [...files(path.join(work, "src"), ".java"), ...files(path.join(work, "gen"), ".java")];
run(jdkTool("javac"), ["-encoding", "utf8", "-nowarn", "-source", "8", "-target", "8", "-classpath", androidJar, "-d", "classes", ...sources]);
run(java, ["-cp", path.join(tools, "lib", "d8.jar"), "com.android.tools.r8.D8", "--release", "--min-api", "21", "--lib", androidJar, "--output", "dex", ...files(path.join(work, "classes"), ".class")]);
run(jdkTool("jar"), ["-uf", "unaligned.apk", "-C", "dex", "classes.dex"]);
run(sdkTool("zipalign"), ["-f", "4", "unaligned.apk", "aligned.apk"]);

const keystore = process.env.SOKI_KEYSTORE || path.join(home, ".soki-android.keystore");
const pass = process.env.SOKI_KEYSTORE_PASS || "soki-android";
if (!existsSync(keystore)) {
  run(jdkTool("keytool"), ["-genkeypair", "-keystore", keystore, "-storepass", pass, "-keypass", pass, "-alias", "soki", "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=Soki"]);
}

mkdirSync(out, { recursive: true });
const apk = path.join(out, "Soki.apk");
run(java, ["-jar", path.join(tools, "lib", "apksigner.jar"), "sign", "--ks", keystore, "--ks-pass", `pass:${pass}`, "--v4-signing-enabled", "false", "--out", apk, "aligned.apk"]);
rmSync(work, { recursive: true, force: true });
noteAddress(out, "Soki.apk", url);
console.log(`public/downloads/Soki.apk (${Math.round(statSync(apk).size / 1024)} KB), server ${url}`);
