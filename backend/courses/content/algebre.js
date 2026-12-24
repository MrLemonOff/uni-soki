import logique from "./lessons/logique-propositions.js";
import raisonnement from "./lessons/types-raisonnement.js";
import ensembles from "./lessons/ensembles-relations.js";
import applications from "./lessons/applications.js";
import divisibilite from "./lessons/divisibilite-pgcd.js";
import bezout from "./lessons/bezout-gauss-diophantiennes.js";
import premiers from "./lessons/premiers-congruences.js";

export default {
  chapters: [
    {
      id: "logique",
      title: "Logique et raisonnement",
      lessons: [
        { id: "logique-propositions", title: "Propositions, connecteurs et quantificateurs", minutes: 40 },
        { id: "types-raisonnement", title: "Les types de raisonnement", minutes: 45 },
      ],
    },
    {
      id: "ensembles",
      title: "Ensembles, relations et applications",
      lessons: [
        { id: "ensembles-relations", title: "Ensembles et relations", minutes: 45 },
        { id: "applications", title: "Applications : injection, surjection, bijection", minutes: 45 },
      ],
    },
    {
      id: "arithmetique",
      title: "Arithmétique",
      lessons: [
        { id: "divisibilite-pgcd", title: "Divisibilité, numération et PGCD", minutes: 45 },
        { id: "bezout-gauss-diophantiennes", title: "Bézout, Gauss et équations diophantiennes", minutes: 45 },
        { id: "premiers-congruences", title: "Nombres premiers et congruences", minutes: 55 },
      ],
    },
  ],
  content: {
    "logique-propositions": logique,
    "types-raisonnement": raisonnement,
    "ensembles-relations": ensembles,
    applications,
    "divisibilite-pgcd": divisibilite,
    "bezout-gauss-diophantiennes": bezout,
    "premiers-congruences": premiers,
  },
};
