import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(project, "..");
const storage = path.join(root, "storage");
const output = path.join(root, "lessons-work", "md");
const PACKAGE = "pymupdf4llm==2.1";
const PYTHON = [
  "import sys, pymupdf4llm",
  "text = pymupdf4llm.to_markdown(sys.argv[1], show_progress=False)",
  "open(sys.argv[2], 'w', encoding='utf-8').write(text)",
].join("\n");
const MIN_TEXT = 200;

const usage = `Usage:
  node tools/pdf2md.mjs <subject folder>                      list the chapters, converts nothing
  node tools/pdf2md.mjs <subject folder> <chapter[,chapter]>  convert the lessons of those chapters
  node tools/pdf2md.mjs <file.pdf>                            convert one file

Options:
  --exercises  also convert the exercise PDFs of the chapter
  --force      convert again even if the Markdown is up to date

Paths are relative to the storage folder.
Example: node tools/pdf2md.mjs bac2/sciences-physiques/mathematics 01`;

function stop(message, code = 1) {
  console.log(message);
  process.exit(code);
}

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [target, chapters] = args.filter((a) => !a.startsWith("--"));

if (!target) stop(usage);

const source = path.resolve(storage, target);
const inside = path.relative(storage, source);
if (inside.startsWith("..") || path.isAbsolute(inside)) stop(`Only files inside ${storage}`);
if (!fs.existsSync(source)) stop(`Not found: ${source}`);

const isPdf = (name) => name.toLowerCase().endsWith(".pdf");

function pdfsIn(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(isPdf).sort().map((name) => path.join(dir, name));
}

function pickFiles() {
  if (fs.statSync(source).isFile()) return isPdf(source) ? [source] : stop("Not a PDF.");
  const lessons = pdfsIn(path.join(source, "lessons"));
  if (!chapters) {
    if (!lessons.length) stop(`No lessons folder here.\n\n${usage}`);
    stop(`Pick a chapter number:\n${lessons.map((f) => `  ${path.basename(f)}`).join("\n")}`, 0);
  }
  const wanted = chapters.split(",").map((c) => `${c.trim().padStart(2, "0")} `);
  const all = flags.has("--exercises") ? [...lessons, ...pdfsIn(path.join(source, "exercises-qcm"))] : lessons;
  const found = all.filter((f) => wanted.some((w) => path.basename(f).startsWith(w)));
  return found.length ? found : stop(`No PDF for chapter ${chapters} in ${source}`);
}

function clean(text) {
  return text
    .replace(/^.*==> picture .*<==.*$/gm, "")
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function convert(file) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "pdf2md-"));
  const result = path.join(temp, "out.md");
  try {
    const run = spawnSync("uv", ["run", "--no-project", "--with", PACKAGE, "python", "-I", "-c", PYTHON, file, result], {
      cwd: temp,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      timeout: 300_000,
    });
    if (run.error?.code === "ENOENT") return { error: "uv is not installed: https://docs.astral.sh/uv/" };
    if (run.error || run.status !== 0) return { error: run.error?.message ?? run.stderr.trim().split("\n").pop() };
    return { text: clean(fs.readFileSync(result, "utf8")) };
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

const relative = (file) => path.relative(root, file).split(path.sep).join("/");
let failed = 0;

for (const file of pickFiles()) {
  const name = path.basename(file);
  const out = path.join(output, path.relative(storage, file).replace(/\.pdf$/i, ".md"));
  if (!flags.has("--force") && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) {
    console.log(`kept     ${relative(out)}`);
    continue;
  }
  const { text, error } = convert(file);
  if (error) {
    failed += 1;
    console.log(`failed   ${name}: ${error}`);
    continue;
  }
  if (text.replace(/\s/g, "").length < MIN_TEXT) {
    failed += 1;
    console.log(`scanned  ${name}: no text layer, its pages have to be read as images`);
    continue;
  }
  const markdown = `# ${name.replace(/\.pdf$/i, "")}\n\n${text}\n`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, markdown);
  console.log(`done     ${relative(out)}  (${markdown.split("\n").length} lines, ${Math.ceil(markdown.length / 1000)}k characters)`);
}

process.exitCode = failed ? 1 : 0;
