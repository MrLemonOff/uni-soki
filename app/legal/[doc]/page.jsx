import { notFound } from "next/navigation";
import { LEGAL_DOCS, legalContent } from "@/frontend/legal/docs";
import LegalScreen from "@/frontend/features/legal/LegalScreen";
import { getSite } from "@/backend/admin/site.js";

export async function generateMetadata({ params }) {
  const { doc } = await params;
  const title = legalContent("en").docs[doc]?.title;
  return { title: title ? `Soki · ${title}` : "Soki" };
}

export default async function LegalPage({ params }) {
  const { doc } = await params;
  if (!LEGAL_DOCS.includes(doc)) notFound();
  const site = await getSite();
  return <LegalScreen doc={doc} owner={site.legal} version={site.legalVersion} siteName={site.identity.siteName} links={site.identity.links} />;
}
