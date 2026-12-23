export const LABS = [
  { id: "mecanique", art: "mecanique", color: "#2e966c" },
  { id: "electrostatique", art: "electrostatique", color: "#b97f0e" },
  { id: "programmation", art: "programmation", color: "#5a5fc7" },
];

export const EXPERIMENTS = [];

export const findLab = (id) => LABS.find((l) => l.id === id) ?? null;

export const experimentsOfLab = (lab) => EXPERIMENTS.filter((e) => e.lab === lab);

export const experimentsOfLesson = (course, lesson) => EXPERIMENTS.filter((e) => e.lesson === `${course}/${lesson}`);
