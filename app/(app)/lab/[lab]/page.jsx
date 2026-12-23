import { notFound } from "next/navigation";
import { FunctionsRoom, LabRoom } from "@/frontend/features/lab/LabScreens";
import { findLab } from "@/frontend/features/lab/experiments.js";

export const metadata = { title: "Soki · Lab" };

export default async function LabRoomPage({ params }) {
  const { lab } = await params;
  const room = findLab(lab);
  if (!room) notFound();
  return room.tool ? <FunctionsRoom /> : <LabRoom lab={lab} />;
}
