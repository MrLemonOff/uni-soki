import bases from "./lessons/algo-bases.js";
import controle from "./lessons/algo-controle.js";
import fonctions from "./lessons/algo-fonctions.js";
import complexite from "./lessons/algo-complexite.js";
import cIntro from "./lessons/c-introduction.js";
import cControle from "./lessons/c-controle.js";
import cFonctions from "./lessons/c-fonctions.js";
import python from "./lessons/python-bases.js";

export default {
  chapters: [
    {
      id: "algorithmique",
      title: "Algorithmique",
      lessons: [
        { id: "algo-bases", title: "Structure d'un algorithme, types et instructions", minutes: 35 },
        { id: "algo-controle", title: "Conditions et boucles", minutes: 40 },
        { id: "algo-fonctions", title: "Fonctions, procédures et récursivité", minutes: 45 },
        { id: "algo-complexite", title: "Complexité des algorithmes", minutes: 45 },
      ],
    },
    {
      id: "c",
      title: "Programmation en C",
      lessons: [
        { id: "c-introduction", title: "Premier programme, types et opérateurs", minutes: 40 },
        { id: "c-controle", title: "Instructions de contrôle et tableaux", minutes: 45 },
        { id: "c-fonctions", title: "Fonctions et pointeurs", minutes: 45 },
      ],
    },
    { id: "python", title: "Python", lessons: [{ id: "python-bases", title: "Les bases de Python", minutes: 45 }] },
  ],
  content: {
    "algo-bases": bases,
    "algo-controle": controle,
    "algo-fonctions": fonctions,
    "algo-complexite": complexite,
    "c-introduction": cIntro,
    "c-controle": cControle,
    "c-fonctions": cFonctions,
    "python-bases": python,
  },
};
