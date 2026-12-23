import { statSync } from "node:fs";
import path from "node:path";
import DownloadScreen from "@/frontend/features/download/DownloadScreen";

export const metadata = { title: "Soki · Download" };

function installer(name) {
  try {
    const { size } = statSync(path.join(process.cwd(), "public", "downloads", name));
    const small = size < 1048576;
    return { href: `/downloads/${name}`, size: small ? Math.round(size / 1024) : (size / 1048576).toFixed(1), unit: small ? "sizeKb" : "size" };
  } catch {
    return null;
  }
}

export default function DownloadPage() {
  return <DownloadScreen installers={{ windows: installer("Soki-Setup.exe"), android: installer("Soki.apk") }} />;
}
