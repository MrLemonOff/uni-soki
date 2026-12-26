import OfflineApp from "@/frontend/features/offline/OfflineApp";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.offline");

export default function OfflinePage() {
  return <OfflineApp />;
}
