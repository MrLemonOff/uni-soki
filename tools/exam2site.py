import json
import sys
from pathlib import Path

import pymupdf

root = Path(__file__).resolve().parent.parent
config = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
source = (root / config["source"]).resolve()
catalog = root / "backend/exams/catalog.js"


def find(folder, pattern):
    hits = sorted((source / folder).glob(pattern))
    if len(hits) != 1:
        raise SystemExit(f"{folder}/{pattern}: {len(hits)} files match, need exactly 1")
    return hits[0]


def page_numbers(spec, count):
    if not spec:
        return range(1, count + 1)
    first, dash, last = spec.partition("-")
    end = int(last) if last else (count if dash else int(first))
    return range(int(first), end + 1)


def render(spec, folder, out, prefix, trim, label):
    pattern, _, pages = spec.partition(":")
    doc = pymupdf.open(find(folder, pattern))
    top, bottom = trim
    blocks = []
    for index, number in enumerate(page_numbers(pages, len(doc)), 1):
        page = doc[number - 1]
        box = page.rect
        clip = pymupdf.Rect(box.x0, box.y0 + box.height * top, box.x1, box.y1 - box.height * bottom)
        zoom = 1100 / box.width
        name = f"{prefix}{index}.jpg"
        picture = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip)
        (out / name).write_bytes(picture.tobytes("jpg", jpg_quality=70))
        blocks.append({"fig": name, "alt": f"{label} {index}", "w": 760})
    return blocks


def register(entries):
    raw = catalog.read_bytes()
    eol = "\r\n" if b"\r\n" in raw else "\n"
    text = raw.decode("utf-8").replace("\r\n", "\n")
    added = 0
    for name, exam_id in entries:
        line = f'import {name} from "./content/{exam_id}.js";'
        if line in text:
            continue
        imports, mark, rest = text.partition("\n\nconst EXAMS = [")
        items, close, tail = rest.partition("\n];")
        text = f"{imports}\n{line}{mark}{items}\n  {name},{close}{tail}"
        added += 1
    catalog.write_bytes(text.replace("\n", eol).encode("utf-8"))
    return added


entries = []
size = 0
for exam in config["exams"]:
    group = config["subjects"][exam["s"]]
    exam_id = f"2bac-{config['filiere']}-{group['slug']}-{exam['year']}-{exam['session']}"
    target = root / "backend/exams/content" / f"{exam_id}.js"
    if target.exists() and '"scan": true' not in target.read_text(encoding="utf-8"):
        print("kept hand-written", exam_id)
        continue
    out = root / "public/exams" / exam_id
    out.mkdir(parents=True, exist_ok=True)
    folder = group["folder"]
    sheet = render(exam["sujet"], folder, out, "s", exam.get("trim", [0, 0]), group["sheetLabel"])
    answer = []
    if exam.get("correction"):
        answer = render(exam["correction"], folder, out, "c", exam.get("correctionTrim", exam.get("trim", [0, 0])), group["answerLabel"])
    data = {
        "id": exam_id,
        "level": "2",
        "filieres": [config["filiere"]],
        "subject": group["subject"],
        "year": exam["year"],
        "session": exam["session"],
        "lang": group["lang"],
        "duration": group["duration"],
        "coefficient": group["coefficient"],
        "title": group["title"],
        "stream": group["stream"],
        "scan": True,
        "exercises": [
            {
                "title": group["part"],
                "points": 20,
                "intro": sheet,
                "items": [{"n": "1", "pts": 20, "q": [group["ask"]], "a": answer or [group["none"]]}],
            }
        ],
    }
    target.write_text("export default " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
    entries.append((f"{group['slug']}{exam['year']}{exam['session'].capitalize()}", exam_id))
    size += sum(f.stat().st_size for f in out.glob("*.jpg"))
    print(exam_id, len(sheet), "pages", len(answer), "correction")

print("exams:", len(entries), "new in catalog:", register(entries), "images MB:", round(size / 1e6, 1))
