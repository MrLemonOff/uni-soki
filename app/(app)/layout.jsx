import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { findUserById } from "@/backend/auth/users.js";
import { isAdminName } from "@/backend/admin/admins.js";
import { getSite, offFeatures, offProviders } from "@/backend/admin/site.js";
import { touchOnline } from "@/backend/social/presence.js";
import AppShell from "@/frontend/components/shell/AppShell";

export default async function AppLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  touchOnline(user.id);
  const embedded = (await headers()).get("sec-fetch-dest") === "iframe";
  const site = await getSite();
  const isAdmin = isAdminName(user.username);
  const legalUpdate = Boolean(site.legalChangedAt) && ((await findUserById(user.id))?.termsVersion ?? "") < site.legalChangedAt;
  return (
    <AppShell
      user={{ ...user, isAdmin }}
      embedded={embedded}
      announcement={site.announcement}
      site={{ off: offFeatures(site), providersOff: offProviders(site), siteName: site.identity.siteName }}
      notices={{ legalUpdate, maintenance: isAdmin && site.maintenanceActive }}
    >
      {children}
    </AppShell>
  );
}
