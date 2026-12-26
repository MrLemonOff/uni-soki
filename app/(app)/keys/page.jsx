import KeysPage from "@/frontend/features/keys/KeysPage";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.keys");

export default function Page() {
  return <KeysPage />;
}
