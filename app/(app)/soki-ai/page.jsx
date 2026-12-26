import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getTrackChoice } from "@/backend/courses/progress.js";
import { filiereTrack } from "@/backend/auth/filieres.js";
import { aiStatus } from "@/backend/ai/access.js";
import { cleanLessonRef, lessonInfo } from "@/backend/ai/lessons.js";
import { getConversation, listConversations } from "@/backend/ai/store.js";
import SokiAiScreen from "@/frontend/features/soki-ai/SokiAiScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.sokiAi");

export default async function SokiAiPage({ searchParams }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const sp = await searchParams;
  const user = auth.user;
  const lessonRef = typeof sp?.lesson === "string" ? cleanLessonRef(sp.lesson) : null;
  const lesson = lessonRef ? lessonInfo(lessonRef) : null;
  const convId = !lesson && typeof sp?.c === "string" ? sp.c : null;
  const [conversations, status, track, active] = await Promise.all([
    listConversations(user.id),
    aiStatus(user.id),
    getTrackChoice(user),
    convId ? getConversation(user.id, convId) : Promise.resolve(null),
  ]);
  const initial = {
    conversations,
    status,
    active,
    lesson,
    trackId: track.trackId,
    study: { bacYear: user.bacYear, stream: user.stream, free: user.free, other: user.other, filiere: user.filiere },
    hasTrack: track.chosen || !user.filiere || Boolean(filiereTrack(user)),
  };
  return <SokiAiScreen key={lesson ? `lesson:${lesson.ref}` : "chat"} initial={initial} />;
}
