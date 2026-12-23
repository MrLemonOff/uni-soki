import { filiereTrack } from "../../backend/auth/filieres.js";

export const levelLabel = (t) => t("semesters.level");

export const filiereLabel = (t, study) => t(`semesters.${filiereTrack(study) ?? "s1"}`);

export const studyText = filiereLabel;
