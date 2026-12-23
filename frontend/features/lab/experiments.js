export const LABS = [
  { id: "fonctions", color: "#2d70b3", tool: true },
  { id: "mecanique", color: "#e8710a" },
  { id: "electrostatique", color: "#8a5cf5" },
  { id: "programmation", color: "#1f9a78" },
];

export const EXPERIMENTS = [];

export const findLab = (id) => LABS.find((l) => l.id === id) ?? null;

export const experimentsOfLab = (lab) => EXPERIMENTS.filter((e) => e.lab === lab);

export const experimentsOfLesson = (course, lesson) => EXPERIMENTS.filter((e) => e.lesson === `${course}/${lesson}`);
