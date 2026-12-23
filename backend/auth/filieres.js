export const SEMESTERS = ["s1", "s2", "s3", "s4", "s5", "s6"];

export const LEVELS = ["1"];

export const FILIERE_GROUPS = { 1: [{ key: "semesters", ids: SEMESTERS }] };

export const TRACK_OF = { 1: Object.fromEntries(SEMESTERS.map((s) => [s, s])) };

export const levelKey = () => "1";

export const filiereIds = () => SEMESTERS;

export const isOpenFiliere = (level, filiere) => filiere === "s1";

export const isOpenLevel = () => true;

export function validStudy({ filiere }) {
  return SEMESTERS.includes(filiere) ? { level: "1" } : { error: "filiere_required" };
}

export const streamOf = () => "science";

export const filiereTrack = (study) => (SEMESTERS.includes(study?.filiere) ? study.filiere : null);

export const studyKey = (study) => `1:${filiereTrack(study) ?? "s1"}`;

export const semesterNumber = (study) => Number((filiereTrack(study) ?? "s1").slice(1));

export const studyLabelEn = (study) => `University, semester ${semesterNumber(study)} (mathematics, physics and computer science)`;
