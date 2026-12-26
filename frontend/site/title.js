import { readPrefCookies } from "@/backend/auth/currentUser.js";
import { getLanguage } from "../i18n/languages";
import ar from "../i18n/dictionaries/ar";
import fr from "../i18n/dictionaries/fr";
import en from "../i18n/dictionaries/en";

const DICTS = { ar, fr, en };

const read = (dict, key) => key.split(".").reduce((node, part) => node?.[part], dict);

export const titled = (text) => (text ? `${text} · Soki` : "Soki");

export const siteLang = async () => getLanguage((await readPrefCookies()).language).code;

export const pageTitle = (key, extra = {}) =>
  async function generateMetadata() {
    return { title: titled(read(DICTS[await siteLang()], key) ?? read(en, key)), ...extra };
  };
