import reels from "./lessons/nombres-reels.js";
import suites from "./lessons/suites-numeriques.js";
import cauchy from "./lessons/suites-recurrentes-cauchy.js";
import limites from "./lessons/limites-continuite.js";
import derivees from "./lessons/derivabilite.js";
import dl from "./lessons/developpements-limites.js";

export default {
  chapters: [
    { id: "reels", title: "Nombres réels", lessons: [{ id: "nombres-reels", title: "Les nombres réels : sup, inf, Archimède", minutes: 40 }] },
    {
      id: "suites",
      title: "Suites numériques",
      lessons: [
        { id: "suites-numeriques", title: "Convergence, suites monotones et adjacentes", minutes: 45 },
        { id: "suites-recurrentes-cauchy", title: "Suites extraites, Cauchy et suites récurrentes", minutes: 45 },
      ],
    },
    {
      id: "fonctions",
      title: "Fonctions d'une variable réelle",
      lessons: [
        { id: "limites-continuite", title: "Limites et continuité", minutes: 50 },
        { id: "derivabilite", title: "Dérivabilité, Rolle et accroissements finis", minutes: 45 },
        { id: "developpements-limites", title: "Développements limités", minutes: 50 },
      ],
    },
  ],
  content: {
    "nombres-reels": reels,
    "suites-numeriques": suites,
    "suites-recurrentes-cauchy": cauchy,
    "limites-continuite": limites,
    derivabilite: derivees,
    "developpements-limites": dl,
  },
};
