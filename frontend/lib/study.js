import { filiereTrack } from "../../backend/auth/filieres.js";

export const filiereLabel = (t, study) => t(`semesters.${filiereTrack(study) ?? "s1"}`);

export const studyText = filiereLabel;
