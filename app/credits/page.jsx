import CreditsScreen from "@/frontend/features/credits/CreditsScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("credits.title", { robots: { index: false, follow: false } });

export default function CreditsPage() {
  return <CreditsScreen />;
}
