
import en from "./content/en";
import fr from "./content/fr";
import ar from "./content/ar";

export { LEGAL_DOCS, LEGAL_VERSION } from "./meta";

export { OWNER } from "./owner";

const CONTENT = { en, fr, ar };

export function legalContent(lang) {
  return CONTENT[lang] ?? CONTENT.en;
}
