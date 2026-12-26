import gaz from "./lessons/thermo-gaz-travail.js";
import principe from "./lessons/thermo-premier-principe.js";

export default {
  chapters: [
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
    "thermo-gaz-travail": gaz,
    "thermo-premier-principe": principe,
  },
};
