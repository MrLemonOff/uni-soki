import { achievements, dailyState, leaderboard } from "./challenges.js";
import { duelWins, listDuels } from "./duels.js";
import { trackSources } from "./bank.js";
import { getTrackChoice } from "../courses/progress.js";
import { TRACKS, getCourse } from "../courses/catalog.js";

export async function challengesHome(user) {
  const daily = await dailyState(user);
  const [duels, board, wins] = await Promise.all([listDuels(user), leaderboard(user, "track", 5), duelWins(user.id)]);
  const { chosen } = user.other ? await getTrackChoice(user) : { chosen: true };
  return {
    other: Boolean(user.other),
    trackChosen: chosen,
    tracks: user.other ? TRACKS.map((t) => ({ id: t.id, year: t.year, stream: t.stream, subjects: t.courses.map((slug) => getCourse(slug)?.subject).filter(Boolean) })) : [],
    daily,
    duels,
    board,
    badges: await achievements(user, wins),
    subjects: trackSources(daily.track).map(({ chapters, ...s }) => s),
  };
}
