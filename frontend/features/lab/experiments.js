export const LABS = [
  { id: "fonctions", color: "#2d70b3", icon: "chart", tool: true },
  { id: "analyse", color: "#2f6fd6", icon: "functions" },
  { id: "algebre", color: "#825ccd", icon: "calculate" },
  { id: "electrostatique", color: "#8a5cf5", icon: "bolt" },
  { id: "mecanique", color: "#e8710a", icon: "science" },
  { id: "architecture", color: "#35627a", icon: "apps" },
  { id: "programmation", color: "#1f9a78", icon: "code" },
];

export const EXPERIMENTS = [
  { id: "sequence", lab: "analyse", lesson: "analyse/suites-recurrentes-cauchy", also: ["analyse/suites-numeriques"] },
  { id: "limit", lab: "analyse", lesson: "analyse/limites-continuite" },
  { id: "derivative", lab: "analyse", lesson: "analyse/derivabilite" },
  { id: "taylor", lab: "analyse", lesson: "analyse/developpements-limites" },
  { id: "truth", lab: "algebre", lesson: "algebre/logique-propositions", also: ["algebre/types-raisonnement"] },
  { id: "venn", lab: "algebre", lesson: "algebre/ensembles-relations" },
  { id: "modulo", lab: "algebre", lesson: "algebre/premiers-congruences" },
  { id: "euclid", lab: "algebre", lesson: "algebre/divisibilite-pgcd", also: ["algebre/bezout-gauss-diophantiennes"] },
  { id: "mapping", lab: "algebre", lesson: "algebre/applications" },
  { id: "charges", lab: "electrostatique", lesson: "electrostatique/elec-coulomb-champ" },
  { id: "gauss", lab: "electrostatique", lesson: "electrostatique/elec-potentiel-gauss" },
  { id: "capacitor", lab: "electrostatique", lesson: "electrostatique/elec-conducteurs" },
  { id: "refraction", lab: "electrostatique", lesson: "electrostatique/optique-principes" },
  { id: "lens", lab: "electrostatique", lesson: "electrostatique/optique-miroirs-lentilles" },
  { id: "mirror", lab: "electrostatique", lesson: "electrostatique/optique-miroirs-lentilles" },
  { id: "gas", lab: "mecanique", lesson: "mecanique-du-point/thermo-gaz-travail" },
  { id: "process", lab: "mecanique", lesson: "mecanique-du-point/thermo-premier-principe" },
  { id: "mixing", lab: "mecanique", lesson: "mecanique-du-point/thermo-premier-principe" },
  { id: "cpu", lab: "architecture", lesson: "architecture-des-ordinateurs/archi-ordinateur" },
  { id: "bits", lab: "architecture", lesson: "architecture-des-ordinateurs/mesure-numeration" },
  { id: "gates", lab: "architecture", lesson: "architecture-des-ordinateurs/algebre-boole" },
  { id: "karnaugh", lab: "architecture", lesson: "architecture-des-ordinateurs/karnaugh" },
];

export const findLab = (id) => LABS.find((l) => l.id === id) ?? null;

export const experimentsOfLab = (lab) => EXPERIMENTS.filter((e) => e.lab === lab);

export const experimentsOfLesson = (course, lesson) => EXPERIMENTS.filter((e) => [e.lesson, ...(e.also ?? [])].includes(`${course}/${lesson}`));
