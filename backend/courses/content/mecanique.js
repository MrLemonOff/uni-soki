import cinematique from "./lessons/meca-outils-cinematique.js";
import dynamique from "./lessons/meca-dynamique.js";
import energie from "./lessons/meca-energie.js";
import chocs from "./lessons/meca-chocs.js";
import gaz from "./lessons/thermo-gaz-travail.js";
import principe from "./lessons/thermo-premier-principe.js";

export default {
  chapters: [
    {
      id: "mecanique",
      title: "Mécanique du point",
      lessons: [
        { id: "meca-outils-cinematique", title: "Vecteurs et cinématique", minutes: 50 },
        { id: "meca-dynamique", title: "Dynamique du point matériel", minutes: 50 },
        { id: "meca-energie", title: "Travail, énergie et puissance", minutes: 40 },
        { id: "meca-chocs", title: "Quantité de mouvement et chocs", minutes: 35 },
      ],
    },
    {
      id: "thermodynamique",
      title: "Thermodynamique",
      lessons: [
        { id: "thermo-gaz-travail", title: "Systèmes, gaz parfait et travail", minutes: 45 },
        { id: "thermo-premier-principe", title: "Chaleur et premier principe", minutes: 50 },
      ],
    },
  ],
  content: {
    "meca-outils-cinematique": cinematique,
    "meca-dynamique": dynamique,
    "meca-energie": energie,
    "meca-chocs": chocs,
    "thermo-gaz-travail": gaz,
    "thermo-premier-principe": principe,
  },
};
