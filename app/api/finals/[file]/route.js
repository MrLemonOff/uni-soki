import { readFile } from "node:fs/promises";
import path from "node:path";
import { getAuth } from "@/backend/auth/currentUser.js";
import { finalFile } from "@/backend/courses/finals.js";

const DIR = path.join(process.cwd(), "backend", "courses", "finals");

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { file } = await params;
  const found = finalFile(file);
  if (!found) return Response.json({ error: "not_found" }, { status: 404 });
  try {
    const body = await readFile(path.join(DIR, found.file));
    const headers = { "content-type": found.type, "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff" };
    if (found.type === "application/pdf") headers["content-disposition"] = `attachment; filename="Soki-${found.file}"`;
    return new Response(body, { headers });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
