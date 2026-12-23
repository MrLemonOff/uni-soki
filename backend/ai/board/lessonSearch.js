import { allCourses, getTrack } from "../../courses/catalog.js";
import { compactLesson } from "../lessons.js";

const STOP = new Set(["of", "to", "is", "in", "on", "an", "at", "by", "it", "or", "be", "as", "do", "if", "me", "my", "we", "he", "no", "so", "up", "la", "le", "un", "de", "du", "en", "et", "ou", "au", "ce", "se", "sa", "ne", "ma", "ta", "il", "je", "tu", "في", "من", "ما", "لي", "عن", "على", "هل", "كيف", "اشرح", "the", "and", "for", "how", "what", "why", "does", "this", "that", "with", "from", "explain", "show", "give", "tell", "about", "work", "works", "please", "can", "you", "are", "est", "les", "des", "une", "dans", "pour", "que", "qui", "quoi", "comment", "explique", "moi", "sur", "avec", "par", "pas", "plus", "est", "sont", "mon", "ton", "son", "cours", "lesson", "exercise", "exercice", "function", "functions", "find", "study", "solve", "calculate", "write", "draw", "need", "want", "make", "use", "using", "example", "question", "who", "whom", "whose", "which", "where", "when", "there", "here", "they", "them", "their", "your", "name", "made", "created", "built", "hey", "hello", "hi", "soo", "thanks", "thank", "yes", "okay", "ok", "cool", "nice", "good", "great", "have", "has", "had", "was", "were", "will", "would", "could", "should", "just", "some", "any", "think", "know", "say", "said", "like", "more", "than", "then", "also", "very", "really"]);

const CHAT = /(who|what)\s+(are|is|r)\s+(you|u|ur|your)|who\s+(made|created|built|trained|developed|designed|owns?)\s+(you|u)|your\s+(name|creator|maker|model)|are\s+you\s+(an?\s+)?(ai|bot|human|real|chatgpt|gpt|claude|gemini)|tell\s+me\s+about\s+(you|yourself)|how\s+are\s+you|^\s*(hi|hey|hello|salut|bonjour|bonsoir|salam|slm|labas|thanks|thank you|merci|cool|ok|okay)\W*$|qui\s+es[\s-]*tu|tu\s+es\s+qui|comment\s+tu\s+t.?appelles|qui\s+t.?a\s+(cree|fait|developpe)|chkoun\s+nta|chkoun\s+nti|shkoun\s+nta|smitek|smiytek|chkoun\s+(saweb|sawb|3mel)ek|شكون\s+(نتا|نتي|انت|أنت|صاوبك|صنعك|دارك)|من\s+(انت|أنت|صنعك|صممك|طورك)|ما\s+(اسمك|هو\s+اسمك)|مرحبا|السلام\s+عليكم|اهلا|أهلا|سلام|لاباس|كيف\s+حالك/i;

export const isChat = (text) => CHAT.test(fold(text).replace(/['’]/g, " ")) || CHAT.test(String(text ?? ""));

const fold = (text) => String(text ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function tokens(text) {
  return fold(text)
    .split(/[^a-z0-9؀-ۿ]+/)
    .filter((w) => w.length >= 2 && !STOP.has(w));
}

let index = null;

function build() {
  const docs = [];
  const df = new Map();
  for (const course of allCourses()) {
    for (const lesson of course.lessons) {
      const entry = course.content?.[lesson.id];
      const body = typeof entry?.body === "string" ? entry.body : "";
      const chapter = course.chapters?.find((c) => c.id === lesson.chapter);
      const head = new Set(tokens(`${lesson.title} ${lesson.id.replace(/-/g, " ")} ${chapter?.title ?? ""}`));
      const counts = new Map();
      for (const w of tokens(body)) counts.set(w, (counts.get(w) ?? 0) + 1);
      for (const w of new Set([...head, ...counts.keys()])) df.set(w, (df.get(w) ?? 0) + 1);
      docs.push({ course: course.slug, lessonId: lesson.id, title: lesson.title, head, counts, body });
    }
  }
  return { docs, df };
}

const AR_FR = { "النهاي": "limites continuité", "الاستمرار": "continuité limites", "الاشتقاق": "dérivabilité fonction", "المشتق": "dérivée fonction", "المتتالي": "suites numériques", "التكامل": "intégrale intégration", "الأصلي": "primitives", "العقدي": "nombres complexes", "المصفوف": "matrices applications linéaires", "الفضاء المتجهي": "espaces vectoriels", "الحدودي": "polynômes", "الشحنة": "charge coulomb", "المجال الكهربائي": "champ électrique gauss", "المكثف": "condensateur capacité", "نيوتن": "lois newton dynamique", "الحركة": "cinématique mouvement", "الطاقة": "travail énergie", "البوابات": "portes logiques boole", "المعالج": "processeur architecture", "الخوارزم": "algorithme", "المؤشر": "pointeurs" };
const expand = (q) => q + " " + Object.entries(AR_FR).filter(([k]) => q.includes(k)).map(([, v]) => v).join(" ");

export function findLessons(question, trackId, { max = 2, strict = false } = {}) {
  if (isChat(question)) return [];
  const query = [...new Set(tokens(expand(String(question ?? ""))))];
  if (!query.length) return [];
  index ??= build();
  const { docs, df } = index;
  const inTrack = new Set();
  try {
    for (const slug of getTrack(trackId)?.courses ?? []) inTrack.add(typeof slug === "string" ? slug : slug?.slug);
  } catch {}
  const scored = [];
  for (const doc of docs) {
    let score = 0;
    let headIdf = 0;
    let bodyIdf = 0;
    for (const w of query) {
      const idf = Math.log((docs.length + 1) / ((df.get(w) ?? 0) + 1));
      if (doc.head.has(w)) {
        score += 3 * idf;
        headIdf += idf;
      }
      const seen = doc.counts.get(w) ?? 0;
      if (seen >= 3) bodyIdf += idf;
      score += (Math.min(seen, 6) / 6) * idf;
    }
    if (inTrack.has(doc.course)) score *= 1.3;
    if (headIdf >= 2 || bodyIdf >= 3) scored.push({ doc, score, head: headIdf >= 2 });
  }
  scored.sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  const need = scored[0].head ? (strict ? 9 : 4) : strict ? 6 : 2.2;
  if (scored[0].score < need) return [];
  const seen = new Set();
  const picked = [];
  for (const s of scored) {
    if (picked.length >= max || s.score < scored[0].score * 0.8 || seen.has(s.doc.lessonId)) continue;
    seen.add(s.doc.lessonId);
    picked.push(s.doc);
  }
  return picked;
}

export function lessonBlock(docs, chars = 7000) {
  if (!docs.length) return null;
  const each = Math.floor(chars / docs.length);
  const parts = docs.map((d) => `<lesson title="${d.title.replace(/"/g, "'")}" id="${d.course}/${d.lessonId}">\n${compactLesson(d.body, each)}\n</lesson>`);
  return {
    titles: docs.map((d) => d.title),
    text: [
      "Soki's own lesson(s) on this topic, found before you answer. This is how the student is taught, so it is the reference for this answer:",
      ...parts,
      "Teach the way these lessons do: same definitions, same notation and symbols, same order of ideas, same method and the same final formulas. Reuse their examples and warnings. When your habits differ from the lesson, follow the lesson. If the question goes beyond the lesson, answer it in the lesson's style. Mention the lesson title once, in the first step.",
    ].join("\n\n"),
  };
}
