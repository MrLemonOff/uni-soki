import { notFound } from "next/navigation";
import { CodeRoom, FunctionsRoom, LabRoom } from "@/frontend/features/lab/LabScreens";
import { findLab } from "@/frontend/features/lab/experiments.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.lab");

export default async function LabRoomPage({ params, searchParams }) {
  const { lab } = await params;
  const { exp, ex } = await searchParams;
  const room = findLab(lab);
  if (!room) notFound();
  if (lab === "programmation") return <CodeRoom exercise={typeof ex === "string" ? ex : undefined} />;
  return room.tool ? <FunctionsRoom /> : <LabRoom lab={lab} start={exp} />;
}
