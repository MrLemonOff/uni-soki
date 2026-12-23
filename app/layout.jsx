import { Rubik } from "next/font/google";
import Providers from "@/frontend/components/Providers";
import VisionFilters from "@/frontend/components/VisionFilters";
import { VISION_MODES } from "@/backend/config.js";
import { readPrefCookies } from "@/backend/auth/currentUser.js";
import { getLanguage } from "@/frontend/i18n/languages";
import { isPalette } from "@/frontend/theme/palettes";
import { DEFAULT_CUSTOM, customCss, parseCustom } from "@/frontend/theme/scheme";
import { SITE_URL } from "@/frontend/site/routes";
import "@/frontend/styles/globals.css";

const rubik = Rubik({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-rubik",
  display: "swap",
});

const DESCRIPTION = "Soki, your university study companion: lessons, TDs, labs, a weekly planner, challenges and friends, in Arabic, French and English.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Soki",
  description: DESCRIPTION,
  applicationName: "Soki",
  openGraph: { type: "website", siteName: "Soki", locale: "ar_MA", alternateLocale: ["fr_MA", "en_US"] },
  twitter: { card: "summary_large_image" },
};

export async function generateViewport() {
  const { theme } = await readPrefCookies();
  return { width: "device-width", initialScale: 1, themeColor: theme === "light" ? "#fbf9f9" : "#111416" };
}

export default async function RootLayout({ children }) {
  const prefs = await readPrefCookies();
  const lang = getLanguage(prefs.language);
  const theme = prefs.theme === "light" ? "light" : prefs.theme === "system" ? undefined : "dark";
  const palette = isPalette(prefs.palette) ? prefs.palette : "graphite";
  const custom = parseCustom(prefs.custom) ?? DEFAULT_CUSTOM;
  const vision = VISION_MODES.includes(prefs.vision) ? prefs.vision : "none";

  return (
    <html
      lang={lang.code}
      dir={lang.dir}
      data-theme={theme}
      data-palette={palette === "soki" ? undefined : palette}
      data-reduce-motion={prefs.reduceMotion ? "" : undefined}
      data-vision={vision === "none" ? undefined : vision}
      className={rubik.variable}
      suppressHydrationWarning
    >
      <body>
        <VisionFilters />
        {palette === "custom" && <style id="soki-custom-theme" dangerouslySetInnerHTML={{ __html: customCss(custom) }} />}
        <Providers prefs={{ language: lang.code, theme: prefs.theme ?? "dark", palette, custom, reduceMotion: prefs.reduceMotion, vision }}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
