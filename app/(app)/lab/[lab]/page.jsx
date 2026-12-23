import { notFound } from "next/navigation";
import { LabRoom } from "@/frontend/features/lab/LabScreens";
import { findLab } from "@/frontend/features/lab/experiments.js";

export const metadata = { title: "Soki · Lab" };

export default async function LabRoomPage({ params }) {
  const { lab } = await params;
  if (!findLab(lab)) notFound();
  return <LabRoom lab={lab} />;
}
