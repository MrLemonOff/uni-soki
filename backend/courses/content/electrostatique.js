import champ from "./lessons/elec-coulomb-champ.js";
import gauss from "./lessons/elec-potentiel-gauss.js";
import conducteurs from "./lessons/elec-conducteurs.js";
import cinetique from "./lessons/electrocinetique.js";
import principes from "./lessons/optique-principes.js";
import lentilles from "./lessons/optique-miroirs-lentilles.js";

export default {
  chapters: [
    {
      id: "electrostatique",
      title: "Électrostatique",
      lessons: [
        { id: "elec-coulomb-champ", title: "Charges, loi de Coulomb et champ électrique", minutes: 45 },
        { id: "elec-potentiel-gauss", title: "Potentiel, dipôle et théorème de Gauss", minutes: 50 },
        { id: "elec-conducteurs", title: "Conducteurs et condensateurs", minutes: 40 },
      ],
    },
    { id: "electrocinetique", title: "Électrocinétique", lessons: [{ id: "electrocinetique", title: "Lois et théorèmes des réseaux électriques", minutes: 45 }] },
    {
      id: "optique",
      title: "Optique géométrique",
      lessons: [
        { id: "optique-principes", title: "Principes, réfraction et approximation de Gauss", minutes: 40 },
        { id: "optique-miroirs-lentilles", title: "Miroirs, dioptres, lentilles et prisme", minutes: 55 },
      ],
    },
  ],
  content: {
    "elec-coulomb-champ": champ,
    "elec-potentiel-gauss": gauss,
    "elec-conducteurs": conducteurs,
    electrocinetique: cinetique,
    "optique-principes": principes,
    "optique-miroirs-lentilles": lentilles,
  },
};
