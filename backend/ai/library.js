import { allCourses, findLesson } from "../courses/catalog.js";
import { compactLesson } from "./lessons.js";

const STOP = new Set("le la les un une des de du d l et ou a au aux en dans sur par pour que qui quoi est sont ce cette ces se sa son ses mon ma mes ton ta tes je tu il elle on nous vous ils pas plus ne si avec sans comme mais donc car leur leurs y the of to is are and or in on for with what how why me my you your it this that be can do does i explique expliquer moi comment pourquoi donne exercice exercices lecon lecons cours question reponse stp svp fait faire quel quelle quels quelles soit alors tout tous toute etre avoir".split(" "));
const PART = 1300;
const BUDGET = 8500;

export const fold = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const stem = (w) => (w.length > 5 ? w.replace(/(ements|ement|ations|ation|ibles|ible|ables|able|ives|ive|ifs|if|es|s|e)$/, "") : w.replace(/s$/, ""));

export const words = (s) => (fold(s).match(/[a-z0-9]+|[\u0600-\u06ff]+/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

function split(text) {
  const out = [];
  let head = "";
  let buf = [];
  let size = 0;
  const flush = () => {
    if (size > 40) out.push({ head, text: buf.join("\n").trim() });
    buf = [];
    size = 0;
  };
  for (const line of text.split("\n")) {
    if (/^#{1,4} /.test(line)) {
      flush();
      head = line.replace(/^#+ /, "");
    }
    buf.push(line);
    size += line.length + 1;
    if (size > PART) flush();
  }
  flush();
  return out;
}

let index = null;

function build() {
  const lessons = [];
  const parts = [];
  for (const course of allCourses()) {
    for (const chapter of course.chapters) {
      for (const item of chapter.lessons) {
        const found = findLesson(course.slug, item.id);
        if (!found) continue;
        const ref = `courses:${course.slug}:${item.id}`;
        const lesson = { ref, title: item.title, chapter: chapter.title, subject: course.subject, keys: new Set(words(`${item.title} ${chapter.title}`)) };
        lessons.push(lesson);
        for (const p of split(compactLesson(found.lesson.body, 200_000))) {
          const tf = new Map();
          for (const w of words(`${p.head} ${p.head} ${p.text}`)) tf.set(w, (tf.get(w) ?? 0) + 1);
          parts.push({ ...p, lesson, tf, len: p.text.length });
        }
      }
    }
  }
  const df = new Map();
  for (const p of parts) for (const w of p.tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  return { lessons, parts, df };
}

const GLOSSARY = {
  capacitor: "condensateur capacite", charge: "charge", field: "champ", potential: "potentiel", lens: "lentille", lenses: "lentille", mirror: "miroir", light: "lumiere", refraction: "refraction", sequence: "suite", sequences: "suite", limit: "limite", continuity: "continuite", derivative: "derivee derivabilite", function: "fonction", set: "ensemble", sets: "ensemble", map: "application", relation: "relation", group: "groupe", ring: "anneau", number: "nombre", integers: "entier", heat: "chaleur", work: "travail", gas: "gaz", engine: "machine", cycle: "cycle", entropy: "entropie", gate: "porte", gates: "porte", binary: "binaire", loop: "boucle", loops: "boucle", array: "tableau", string: "chaine", pointer: "pointeur", recursion: "recursivite", proof: "raisonnement demonstration", logic: "logique", divisibility: "divisibilite", congruence: "congruence",
  "مكثف": "condensateur", "المكثف": "condensateur", "المكثفات": "condensateur", "شحنة": "charge", "الشحنة": "charge", "المجال": "champ", "الكمون": "potentiel", "الجهد": "potentiel", "عدسة": "lentille", "العدسات": "lentille", "مرآة": "miroir", "المرايا": "miroir", "الضوء": "lumiere", "المتتاليات": "suite", "متتالية": "suite", "المتتالية": "suite", "النهايات": "limite", "نهاية": "limite", "الاتصال": "continuite", "الاشتقاق": "derivabilite derivee", "الدوال": "fonction", "دالة": "fonction", "المجموعات": "ensemble", "مجموعة": "ensemble", "التطبيقات": "application", "علاقة": "relation", "العلاقات": "relation", "الزمر": "groupe", "زمرة": "groupe", "حلقة": "anneau boucle", "الحلقات": "boucle", "الحرارة": "chaleur", "الشغل": "travail", "الغاز": "gaz", "الانتروبيا": "entropie", "المنطق": "logique", "البوابات": "porte logique", "الثنائي": "binaire", "المصفوفات": "tableau", "المؤشرات": "pointeur", "البرهان": "raisonnement", "القسمة": "divisibilite", "الدينامية": "thermodynamique", "الحرارية": "thermodynamique",
};
const TRANSLATE = new Map(Object.entries(GLOSSARY).map(([k, v]) => [stem(fold(k)), v.split(" ").map(stem)]));
const terms = (query) => [...new Set(words(query).flatMap((w) => [w, ...(TRANSLATE.get(w) ?? [])]))].slice(0, 70);

const get = () => (index ??= build());

export function searchLessons(query, { max = BUDGET, prefer = null, skip = null } = {}) {
  const { parts, df } = get();
  const asked = terms(query);
  if (!asked.length) return [];
  const scored = [];
  for (const p of parts) {
    if (p.lesson.ref === skip) continue;
    let score = 0;
    for (const w of asked) {
      const n = p.tf.get(w);
      const idf = Math.log(1 + parts.length / (1 + (df.get(w) ?? 0)));
      if (n) score += idf * ((n * 2.2) / (n + 1.2));
      if (p.lesson.keys.has(w)) score += idf * 0.8;
    }
    if (prefer && p.lesson.subject === prefer) score *= 1.3;
    if (score > 2.5) scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score);
  const out = [];
  let used = 0;
  const floor = (scored[0]?.score ?? 0) * 0.35;
  for (const { p, score } of scored) {
    if (score < floor || used + p.len > max || out.length >= 8) break;
    used += p.len;
    out.push({ ref: p.lesson.ref, title: p.lesson.title, head: p.head, text: p.text });
  }
  return out;
}

export function bestLesson(query) {
  const { lessons, df, parts } = get();
  const asked = new Set(terms(query));
  let best = null;
  for (const l of lessons) {
    let score = 0;
    for (const w of l.keys) if (asked.has(w)) score += Math.log(1 + parts.length / (1 + (df.get(w) ?? 0)));
    if (score > (best?.score ?? 0)) best = { ref: l.ref, title: l.title, score };
  }
  return best && best.score > 1 ? best : (searchLessons(query, { max: 3000 })[0] ?? null);
}

const OPEN = /\b(ouvre|ouvrir|ouvrez|ouvrer|montre|affiche|afficher|open|show|7el|hel|warini|werini|go to|va a|aller a)\b/;
const OPEN_AR = /(افتح|حل |وريني|أرني|ارني|اعرض)/;
const LESSON = /\b(lecon|lecons|cours|lesson|lessons|chapitre|chapter|dars|page)\b|درس|الدرس|دروس/;

export function wantsLesson(text) {
  const raw = fold(text);
  if (/^\s*>/m.test(String(text)) || raw.length > 220 || !(OPEN.test(raw) || OPEN_AR.test(String(text))) || !LESSON.test(raw)) return null;
  return bestLesson(raw.replace(OPEN, " ").replace(LESSON, " "));
}

export const isRef = (ref) => get().lessons.some((l) => l.ref === ref);

export function lessonList() {
  const by = new Map();
  for (const l of get().lessons) {
    if (!by.has(l.subject)) by.set(l.subject, []);
    by.get(l.subject).push(`${l.title} [${l.ref}]`);
  }
  return [...by].map(([subject, list]) => `- ${subject}: ${list.join("; ")}`).join("\n");
}

