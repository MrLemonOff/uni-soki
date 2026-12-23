import { readAll } from "../db/jsonStore.js";
import { getStreak } from "../activity/studyDays.js";
import { countCompletedLessons } from "../courses/progress.js";
import { duelWins } from "../challenges/duels.js";

export const EARLY_MEMBERS = 100;
const SPRINT_GOAL = 16;
const DAY_MS = 86_400_000;

export const BADGES = [
  { id: "streak", icon: "flame", group: "study", needs: "streak", goals: [7, 30, 100] },
  { id: "lessons", icon: "book", group: "study", goals: [10, 50, 150] },
  { id: "practice", icon: "target", group: "study", goals: [100, 500, 2000] },
  { id: "daily", icon: "bolt", group: "challenges", goals: [5, 20, 60] },
  { id: "perfect", icon: "star", group: "challenges", goals: [1, 5, 15] },
  { id: "sprint", icon: "timer", group: "challenges", goals: [SPRINT_GOAL] },
  { id: "duels", icon: "swords", group: "challenges", goals: [1, 5, 20] },
  { id: "early", icon: "sparkle", group: "soki", goals: [1], note: EARLY_MEMBERS },
  { id: "veteran", icon: "history", group: "soki", goals: [30, 180, 365] },
];

async function measure(target) {
  const [streak, courseLessons, wins, attempts, stats, users] = await Promise.all([
    getStreak(target.id),
    countCompletedLessons(target.id),
    duelWins(target.id),
    readAll("challengeAttempts"),
    readAll("challengeStats"),
    readAll("users"),
  ]);
  const mine = attempts.filter((a) => a.userId === target.id);
  const dailies = mine.filter((a) => a.mode === "daily" && a.finishedAt);
  const bestSprint = Math.max(0, ...mine.filter((a) => a.mode === "sprint" && a.status !== "open" && a.total >= 20).map((a) => a.score ?? 0));
  const practice = stats.find((r) => r.userId === target.id)?.practice ?? {};
  const answered = Object.values(practice).reduce((n, p) => n + (p?.answered ?? 0), 0);
  const order = [...users].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))).findIndex((u) => u.id === target.id);
  const days = Math.max(0, Math.floor((Date.now() - new Date(target.createdAt).getTime()) / DAY_MS));
  return {
    streak: streak.best,
    lessons: courseLessons,
    practice: answered,
    daily: dailies.length,
    perfect: dailies.filter((a) => a.total > 0 && a.score === a.total).length,
    sprint: bestSprint,
    duels: wins,
    early: order >= 0 && order < EARLY_MEMBERS ? 1 : 0,
    veteran: days,
  };
}

export async function badgesOf(target, { includeLocked = false, hide = [] } = {}) {
  const value = await measure(target);
  const out = [];
  for (const b of BADGES) {
    if (b.needs && hide.includes(b.needs)) continue;
    const have = value[b.id] ?? 0;
    const tier = b.goals.filter((g) => have >= g).length;
    if (!tier && !includeLocked) continue;
    out.push({
      id: b.id,
      icon: b.icon,
      group: b.group,
      tier,
      tiers: b.goals.length,
      goal: b.goals[Math.max(0, tier - 1)],
      n: b.note ?? b.goals[Math.max(0, tier - 1)],
      earned: tier > 0,
      ...(includeLocked ? { next: tier < b.goals.length ? b.goals[tier] : null, value: Math.min(have, b.goals[b.goals.length - 1]) } : {}),
    });
  }
  return { badges: out, total: BADGES.filter((b) => !b.needs || !hide.includes(b.needs)).length };
}
