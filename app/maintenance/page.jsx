import { redirect } from "next/navigation";
import { getSite } from "@/backend/admin/site.js";
import MaintenanceScreen from "@/frontend/features/status/MaintenanceScreen";

export const metadata = { title: "Soki", robots: { index: false } };

export default async function MaintenancePage() {
  const site = await getSite();
  if (!site.maintenanceActive) redirect("/");
  const { ar, fr, en, until } = site.maintenance;
  return <MaintenanceScreen note={{ ar, fr, en }} until={until} siteName={site.identity.siteName} links={site.identity.links} />;
}
