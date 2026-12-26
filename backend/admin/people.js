import { readAll } from "../db/jsonStore.js";
import { allCourses, courseSummary, findLesson } from "../courses/catalog.js";
import { findQuiz } from "../courses/quizzes.js";
import { getStreak } from "../activity/studyDays.js";
import { getScreenDetail } from "../activity/screenTime.js";
import { isLive, placeOf } from "../live/hub.js";
import { publicPlace } from "../live/places.js";
import { friendIdsOf } from "../social/friends.js";
import { duelWins } from "../challenges/duels.js";

const DAY = 86_400_000;
const latest = (list) => list.filter(Boolean).sort().at(-1) ?? null;
const sum = (list) => list.reduce((n, v) => n + v, 0);
const by = (rows, id) => rows.filter((r) => r.userId === id);
const one = (rows, id) => rows.find((r) => r.userId === id) ?? null;

export const where = (id) => ({ online: isLive(id), place: publicPlace(placeOf(id)?.place) });

const doneOf = (progress) => Object.entries(progress?.lessons ?? {}).filter(([key, e]) => e.completedAt && findLesson(...key.split("/"))).length;
const lastSeen = (id, { sessions, studyDays, progress }) =>
  latest([one(studyDays, id)?.updatedAt, progress?.last?.at, progress?.updatedAt, ...by(sessions, id).map((s) => s.createdAt)]);

const load = async (names) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, await readAll(n)])));

export async function glance(ids) {
  const data = await load(["sessions", "studyDays", "courseProgress"]);
  const total = sum(allCourses().map((c) => c.lessons.length));
  const streaks = await Promise.all(ids.map((id) => getStreak(id)));
  return new Map(
    ids.map((id, i) => {
      const progress = one(data.courseProgress, id);
      return [id, { ...where(id), done: doneOf(progress), total, streak: streaks[i].current, seenAt: lastSeen(id, { ...data, progress }) }];
    }),
  );
}

export async function portrait(id) {
  const data = await load(["sessions", "studyDays", "courseProgress", "boards", "aiUsage", "quizScores", "together", "signupKeys", "users"]);
  const progress = one(data.courseProgress, id);
  const lessons = progress?.lessons ?? {};
  const [streak, screen, friends, duels] = await Promise.all([getStreak(id), getScreenDetail(id), friendIdsOf(id), duelWins(id)]);
  const now = Date.now();
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(now - (13 - i) * DAY).toISOString().slice(0, 10);
    return { date, seconds: screen.days[date] ?? 0 };
  });
  const from = new Date(now - 30 * DAY).toISOString().slice(0, 10);
  const parts = {};
  for (const [date, map] of Object.entries(screen.parts)) if (date >= from) for (const [k, v] of Object.entries(map)) parts[k] = (parts[k] ?? 0) + v;
  const ai = Object.entries(one(data.aiUsage, id)?.days ?? {});
  const scores = Object.entries(one(data.quizScores, id)?.scores ?? {})
    .map(([key, s]) => ({ quiz: findQuiz(key), ...s }))
    .filter((s) => s.quiz)
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const user = data.users.find((u) => u.id === id);
  const key = data.signupKeys.find((k) => k.userId === id || (k.usedBy && k.usedBy === user?.username));
  return {
    ...where(id),
    seenAt: lastSeen(id, { ...data, progress }),
    streak: { current: streak.current, best: streak.best, week: streak.week },
    done: doneOf(progress),
    total: sum(allCourses().map((c) => c.lessons.length)),
    subjects: allCourses().map((c) => ({
      subject: c.subject,
      color: courseSummary(c).color,
      done: c.lessons.filter((l) => lessons[`${c.slug}/${l.id}`]?.completedAt).length,
      total: c.lessons.length,
    })),
    recent: Object.entries(lessons)
      .map(([path, e]) => ({ found: findLesson(...path.split("/")), at: latest([e.seenAt, e.completedAt, e.openedAt]), done: Boolean(e.completedAt), best: e.best ?? null }))
      .filter((r) => r.found && r.at)
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 6)
      .map(({ found, at, done, best }) => ({ title: found.lesson.title, subject: found.course.subject, href: `/courses/${found.course.slug}/${found.lesson.id}`, at, done, best })),
    screen: { days, total: sum(Object.values(screen.days)), parts: Object.entries(parts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, seconds]) => ({ name, seconds })) },
    ai: { total: sum(ai.map(([, d]) => d.messages ?? 0)), month: sum(ai.filter(([d]) => d >= from).map(([, d]) => d.messages ?? 0)) },
    quizzes: {
      count: scores.length,
      average: scores.length ? Math.round(sum(scores.map((s) => (s.best / s.quiz.questions.length) * 20)) / scores.length * 10) / 10 : null,
      last: scores.slice(0, 5).map((s) => ({ title: s.quiz.lesson.title, part: s.quiz.of > 1 ? s.quiz.part : null, best: s.best, total: s.quiz.questions.length, tries: s.tries, at: s.at })),
    },
    friends: friends.length ?? friends.size ?? 0,
    duels,
    boards: by(data.boards, id).length,
    rooms: data.together.filter((r) => r.members?.some((m) => m.id === id)).length,
    devices: by(data.sessions, id)
      .filter((s) => Date.parse(s.expiresAt) > now)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8)
      .map((s) => ({ agent: s.userAgent ?? "", at: s.createdAt })),
    key: key?.key ?? null,
  };
}
