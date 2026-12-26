import { notFound } from "next/navigation";
import SheetPage from "@/frontend/features/tds/SheetPage";
import { findSheet } from "@/backend/courses/tds.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.tds");

export default async function TdSheetRoute({ params }) {
  const { sheet } = await params;
  const found = findSheet(sheet);
  if (!found) notFound();
  return <SheetPage key={found.id} sheet={found} />;
}
