import TdsScreen from "@/frontend/features/lab/TdsScreen";
import { tdList } from "@/backend/courses/tds.js";

export const metadata = { title: "Soki · TDs" };

export default function TdsPage() {
  return <TdsScreen groups={tdList()} />;
}
