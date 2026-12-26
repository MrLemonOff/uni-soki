import { notFound } from "next/navigation";
import FinalPage from "@/frontend/features/finals/FinalPage";
import PaperPage from "@/frontend/features/finals/PaperPage";
import { findFinal } from "@/backend/courses/finals.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.finals");

export default async function FinalRoute({ params }) {
  const { exam } = await params;
  const found = findFinal(exam);
  if (!found) notFound();
  return found.paper ? <PaperPage key={found.id} exam={found} /> : <FinalPage key={found.id} exam={found} />;
}
