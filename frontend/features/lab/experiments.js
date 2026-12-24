export const LABS = [
  { id: "fonctions", color: "#2d70b3", tool: true },
  { id: "mecanique", color: "#e8710a" },
  { id: "electrostatique", color: "#8a5cf5" },
  { id: "programmation", color: "#1f9a78" },
];

export const EXPERIMENTS = [
  { id: "projectile", lab: "mecanique", lesson: "mecanique-du-point/meca-outils-cinematique" },
  { id: "collision", lab: "mecanique", lesson: "mecanique-du-point/meca-chocs" },
  { id: "cooling", lab: "mecanique", lesson: "mecanique-du-point/thermo-premier-principe" },
  { id: "field", lab: "electrostatique", lesson: "electrostatique/elec-coulomb-champ" },
  { id: "refraction", lab: "electrostatique", lesson: "electrostatique/optique-principes" },
  { id: "lens", lab: "electrostatique", lesson: "electrostatique/optique-miroirs-lentilles" },
  { id: "tracer", lab: "programmation", lesson: "algorithmique-programmation/algo-controle" },
  { id: "bits", lab: "programmation", lesson: "architecture-des-ordinateurs/mesure-numeration" },
];

export const findLab = (id) => LABS.find((l) => l.id === id) ?? null;

export const experimentsOfLab = (lab) => EXPERIMENTS.filter((e) => e.lab === lab);

export const experimentsOfLesson = (course, lesson) => EXPERIMENTS.filter((e) => e.lesson === `${course}/${lesson}`);
