export function logLabel(t, action) {
  const key = `admin.actions_log.${String(action).replace(/[ .]/g, "_")}`;
  const text = t(key);
  return text === key ? action : text;
}

const NAMES = {
  "features.": (t, k) => t(`admin.features.names.${k}`),
  "providers.": (t, k) => t(`admin.providers.${k}.name`),
  "identity.links.": (t, k) => t(`admin.identity.links.${k}`),
  "legal.": (t, k) => t(`admin.legalForm.fields.${k.split(".")[0]}`),
};
const FIELDS = {
  signupsOpen: "admin.accounts.signups",
  aiOn: "admin.ai.master",
  "announcement.on": "admin.note.show",
  "announcement.ar": "admin.note.lang.ar",
  "announcement.fr": "admin.note.lang.fr",
  "announcement.en": "admin.note.lang.en",
  "identity.siteName": "admin.identity.siteName",
  "maintenance.on": "admin.maintenance.on",
  "maintenance.until": "admin.maintenance.until",
  "maintenance.ar": "admin.note.lang.ar",
  "maintenance.fr": "admin.note.lang.fr",
  "maintenance.en": "admin.note.lang.en",
  "limits.maxLogins": "admin.accounts.maxLogins",
  "limits.lockMinutes": "admin.accounts.lockMinutes",
  "limits.aiDaily": "admin.ai.daily",
};

export function logDetail(t, detail) {
  return String(detail)
    .replace(" (legal version bumped)", `, ${t("admin.logs.version")}`)
    .split(", ")
    .map((part) => {
      if (FIELDS[part]) return t(FIELDS[part]);
      for (const [prefix, name] of Object.entries(NAMES)) if (part.startsWith(prefix)) return name(t, part.slice(prefix.length));
      return part;
    })
    .filter((v, i, all) => all.indexOf(v) === i)
    .join(", ");
}
