import ordinateur from "./lessons/archi-ordinateur.js";
import numeration from "./lessons/mesure-numeration.js";
import boole from "./lessons/algebre-boole.js";
import karnaugh from "./lessons/karnaugh.js";

export default {
  chapters: [
    { id: "fondements", title: "Fondements et architecture", lessons: [{ id: "archi-ordinateur", title: "L'ordinateur et son architecture", minutes: 35 }] },
    { id: "information", title: "Représentation de l'information", lessons: [{ id: "mesure-numeration", title: "Unités de mesure et systèmes de numération", minutes: 45 }] },
    {
      id: "boole",
      title: "Algèbre de Boole",
      lessons: [
        { id: "algebre-boole", title: "Variables, portes logiques et théorèmes", minutes: 45 },
        { id: "karnaugh", title: "Formes canoniques et tableaux de Karnaugh", minutes: 45 },
      ],
    },
  ],
  content: {
    "archi-ordinateur": ordinateur,
    "mesure-numeration": numeration,
    "algebre-boole": boole,
    karnaugh,
  },
};
