import { LabHome } from "@/frontend/features/lab/LabScreens";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.lab");

export default function LabPage() {
  return <LabHome />;
}
