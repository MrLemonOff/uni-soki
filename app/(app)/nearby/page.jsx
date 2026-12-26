import Nearby from "@/frontend/features/nearby/Nearby.jsx";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.nearby");

export default function Page() {
  return <Nearby />;
}
