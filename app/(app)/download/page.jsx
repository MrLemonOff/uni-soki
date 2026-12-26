import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import DownloadScreen from "@/frontend/features/download/DownloadScreen";
import { pageTitle } from "@/frontend/site/title";
import { SITE_URL } from "@/frontend/site/routes";

export const generateMetadata = pageTitle("nav.download");

const FOLDER = path.join(process.cwd(), "public", "downloads");

function builtFor(name) {
  try {
    const address = JSON.parse(readFileSync(path.join(FOLDER, "apps.json"), "utf8"))[name];
    return Boolean(address) && (!process.env.SITE_URL || address === SITE_URL);
  } catch {
    return false;
  }
}

function installer(name) {
  if (!builtFor(name)) return null;
  try {
    const { size } = statSync(path.join(FOLDER, name));
    const small = size < 1048576;
    return { href: `/downloads/${name}`, size: small ? Math.round(size / 1024) : (size / 1048576).toFixed(1), unit: small ? "sizeKb" : "size" };
  } catch {
    return null;
  }
}

export default function DownloadPage() {
  return <DownloadScreen installers={{ windows: installer("Soki-Setup.exe"), android: installer("Soki.apk") }} />;
}
