import { NextResponse } from "next/server";
import { readUploadFile } from "@/backend/auth/avatars.js";

const TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

export async function GET(_request, { params }) {
  const { file } = await params;
  const buf = await readUploadFile(file);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(buf, {
    headers: {
      "Content-Type": TYPES[file.split(".").pop()],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
