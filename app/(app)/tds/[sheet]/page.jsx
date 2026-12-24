import { notFound } from "next/navigation";
import TdSheetScreen from "@/frontend/features/lab/TdSheetScreen";
import { findSheet } from "@/backend/courses/tds.js";

export const metadata = { title: "Soki · TDs" };

export default async function TdSheetPage({ params }) {
  const { sheet } = await params;
  const found = findSheet(sheet);
  if (!found) notFound();
  return <TdSheetScreen sheet={found} />;
}
