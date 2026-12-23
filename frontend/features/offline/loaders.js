import { DECKS } from "../courses/decks/index";

export const VIEWS = {
  lesson: () => import("../courses/CourseLesson"),
  quiz: () => import("./SoloQuiz"),
  messages: () => import("./LocalMessages"),
  nearby: () => import("../nearby/Nearby"),
};

const loadDeck = (id) => (id === "auto" ? import("../courses/decks/auto") : DECKS[id]?.());

export async function loadFor(kind, extra) {
  if (kind === "shell") await Promise.all([VIEWS.messages(), VIEWS.nearby()]);
  if (kind === "lesson") {
    await VIEWS.lesson();
    await Promise.all(extra.map(loadDeck));
  }
}
