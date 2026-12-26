import { useI18n } from "../i18n/I18nProvider";

export function placeText(t, place) {
  if (!place) return null;
  const subject = place.subject ? t(`courses.subjects.${place.subject}`) : "";
  const name = place.title || subject;
  const key = `live.at.${place.kind}`;
  if (place.kind === "sheet" && place.mock) return t("live.at.mock", { name: subject });
  if (place.kind === "final") return place.mix ? t("live.at.mix", { name: subject }) : t("live.at.final", { name: [subject, place.year].filter(Boolean).join(" ") });
  if (["lesson", "sheet", "subject", "easy", "lab", "quiz"].includes(place.kind)) return name ? t(key, { name }) : t("live.at.site");
  const text = t(key);
  return text === key ? t("live.at.site") : text;
}

export const usePlaceText = () => {
  const { t } = useI18n();
  return (place) => placeText(t, place);
};
