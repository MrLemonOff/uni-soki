import { NextResponse } from "next/server";
import { unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { publicUser } from "@/backend/auth/users.js";
import { listSessions } from "@/backend/auth/sessions.js";
import { getScreenDetail } from "@/backend/activity/screenTime.js";
import { exportBoards } from "@/backend/boards/boards.js";
import { getPlanner } from "@/backend/planner/planner.js";
import { exportNotifications } from "@/backend/notifications/notifications.js";
import { exportCourseProgress } from "@/backend/courses/progress.js";
import { exportStudyHistory } from "@/backend/auth/studyHistory.js";
import { exportStudyDays } from "@/backend/activity/studyDays.js";
import { exportUserMessages } from "@/backend/messages/messages.js";
import { exportUserFriends } from "@/backend/social/friends.js";
import { exportPrivacyData } from "@/backend/messages/privacy.js";
import { exportChallenges } from "@/backend/challenges/challenges.js";
import { exportDuels } from "@/backend/challenges/duels.js";
import { exportAiData } from "@/backend/ai/store.js";
import { listKeys } from "@/backend/ai/keys.js";
import { exportBoardChats } from "@/backend/ai/boardChat.js";
import { exportUserArena } from "@/backend/arena/data.js";
import { exportUserRooms } from "@/backend/together/rooms.js";
import { exportUserShares } from "@/backend/ai/shares.js";
import { scoresOf } from "@/backend/arena/quizScores.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const sessions = await listSessions(auth.user.id, auth.token);
  const data = {
    exportedAt: new Date().toISOString(),
    account: publicUser(auth.user),
    consent: { termsAcceptedAt: auth.user.termsAcceptedAt ?? null, termsVersion: auth.user.termsVersion ?? null },
    sessions: sessions.map(({ id, createdAt, userAgent }) => ({ id, createdAt, userAgent })),
    screenTimeSeconds: await getScreenDetail(auth.user.id),
    whiteboards: await exportBoards(auth.user.id),
    planner: await getPlanner(auth.user.id),
    messages: await exportUserMessages(auth.user.id),
    friends: await exportUserFriends(auth.user.id),
    privacyAndBlocks: await exportPrivacyData(auth.user.id),
    notifications: await exportNotifications(auth.user.id),
    courseProgress: await exportCourseProgress(auth.user.id),
    frozenStudies: await exportStudyHistory(auth.user.id),
    studyDays: await exportStudyDays(auth.user.id),
    challenges: { ...(await exportChallenges(auth.user.id)), duels: await exportDuels(auth.user.id) },
    sokiAi: await exportAiData(auth.user.id),
    aiKeys: await listKeys(auth.user.id),
    boardTutorChats: await exportBoardChats(auth.user.id),
    arena: await exportUserArena(auth.user.id),
    quizScores: await scoresOf(auth.user.id),
    togetherRooms: await exportUserRooms(auth.user.id),
    sharedAiChats: await exportUserShares(auth.user.id),
  };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="soki-${auth.user.username}.json"`,
    },
  });
}
